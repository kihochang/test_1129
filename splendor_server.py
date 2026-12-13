"""Isolated two-player Splendor WebSocket relay for the existing HTTP server.
No database changes. The host simulates the game; this is a private-room relay.
"""
import base64
import hashlib
import json
import secrets
import socket
import struct
import threading
import time

ROOMS = {}
LOCK = threading.RLock()
MAX_MESSAGE = 64 * 1024
HOST_TYPES = {'begin', 'snapshot'}
GUEST_TYPES = {'action'}

class Peer:
    def __init__(self, handler):
        self.handler = handler
        self.socket = handler.connection
        self.lock = threading.Lock()
        self.code = None
        self.role = None
        self.closed = False

    def frame(self, opcode, data=b''):
        if self.closed:
            return
        size = len(data)
        header = bytes([128 | opcode])
        header += bytes([size]) if size < 126 else (b'\x7e' + struct.pack('!H', size) if size < 65536 else b'\x7f' + struct.pack('!Q', size))
        with self.lock:
            if not self.closed:
                self.socket.sendall(header + data)

    def send(self, data):
        try:
            self.frame(1, json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode())
        except (OSError, ValueError):
            self.closed = True
            try: self.socket.shutdown(socket.SHUT_RDWR)
            except OSError: pass

    def read(self, n):
        data = self.handler.rfile.read(n)
        if len(data) != n:
            raise EOFError
        return data

    def messages(self):
        pieces = bytearray()
        fragmented = False
        while not self.closed:
            b1, b2 = self.read(2)
            fin, op, n = bool(b1 & 128), b1 & 15, b2 & 127
            if b1 & 112 or not b2 & 128:
                raise ValueError('invalid frame')
            if n == 126: n = struct.unpack('!H', self.read(2))[0]
            elif n == 127: n = struct.unpack('!Q', self.read(8))[0]
            if n > MAX_MESSAGE or (op >= 8 and (n > 125 or not fin)):
                raise ValueError('frame size')
            mask = self.read(4)
            raw = self.read(n)
            data = bytes(v ^ mask[i & 3] for i, v in enumerate(raw))
            if op == 8:
                self.frame(8, data); return
            if op == 9: self.frame(10, data); continue
            if op == 10: continue
            if op == 1 and not fragmented:
                pieces = bytearray(data); fragmented = not fin
            elif op == 0 and fragmented:
                pieces.extend(data); fragmented = not fin
            else: raise ValueError('unsupported frame')
            if len(pieces) > MAX_MESSAGE: raise ValueError('message size')
            if fin:
                yield pieces.decode('utf-8')
                pieces.clear()


def route(peer, data):
    if not isinstance(data, dict): return
    kind = data.get('type')
    if not isinstance(kind, str): return
    deliveries = []
    with LOCK:
        if peer.role is None:
            if kind not in ('create', 'join'): return
            hero = data.get('hero', 0)
            raw = data.get('profile')
            raw = raw if isinstance(raw, dict) else {}
            tier = raw.get('tier', 0)
            tier = min(7, max(0, tier)) if type(tier) is int else 0
            effect = raw.get('effect', 0)
            effect = min(tier, max(0, effect)) if type(effect) is int else 0
            profile = {'name': str(raw.get('name') or '친구')[:20], 'tier': tier, 'effect': effect}
            if type(hero) is not int or not 0 <= hero < 8:
                deliveries.append((peer, {'type':'error','message':'캐릭터가 올바르지 않습니다.'}))
            elif kind == 'create':
                if len(ROOMS) >= 100:
                    deliveries.append((peer, {'type':'error','message':'서버 방이 가득 찼습니다.'}))
                else:
                    code = ''.join(secrets.choice('0123456789') for _ in range(6))
                    while code in ROOMS: code = ''.join(secrets.choice('0123456789') for _ in range(6))
                    ROOMS[code] = {'host':peer,'guest':None,'started':False,'seen':time.monotonic(),'view_seq':None}
                    peer.code, peer.role = code, 'host'
                    deliveries.append((peer, {'type':'room','code':code}))
            else:
                code = str(data.get('code','')).upper(); room = ROOMS.get(code)
                if not room or room['guest'] or room['started']:
                    deliveries.append((peer, {'type':'error','message':'입장 가능한 방이 없습니다.'}))
                else:
                    peer.code, peer.role = code, 'guest'; room['guest'] = peer; room['seen']=time.monotonic()
                    deliveries.extend([(peer, {'type':'paired','code':code}), (room['host'], {'type':'paired','code':code,'hero':hero,'profile':profile})])
        else:
            room = ROOMS.get(peer.code)
            if not room: return
            if kind == 'emote' and room['started'] and type(data.get('id')) is int and 0 <= data['id'] <= 10:
                other = room['guest'] if peer.role == 'host' else room['host']
                if other: room['seen']=time.monotonic();deliveries.append((other, {'type':'emote','id':data['id']}))
            elif peer.role == 'host' and kind in HOST_TYPES:
                if kind == 'begin':
                    if not room['guest'] or room['started']: return
                    if not isinstance(data.get('view'), dict): return
                    room['started'] = True; room['seen']=time.monotonic()
                if room['started'] and room['guest'] and isinstance(data.get('view'),dict):
                    seq=data['view'].get('seq')
                    if type(seq) is int and seq!=room['view_seq']:room['view_seq']=seq;room['seen']=time.monotonic()
                    deliveries.append((room['guest'], data))
            elif peer.role == 'guest' and kind in GUEST_TYPES and room['started']:
                if isinstance(data.get('action'),dict) and type(data.get('seq')) is int and data['seq']==room['view_seq']:
                    deliveries.append((room['host'], data))
    for target, message in deliveries: target.send(message)


def cleanup_idle_rooms():
    expired=[]
    with LOCK:
        now=time.monotonic()
        for code,room in list(ROOMS.items()):
            if now-room['seen']>=900:expired.append(ROOMS.pop(code))
    for room in expired:
        for peer in (room['host'],room['guest']):
            if not peer:continue
            peer.send({'type':'expired','message':'15분 동안 활동이 없어 방이 만료되었어요.'})
            peer.closed=True
            try:peer.socket.shutdown(socket.SHUT_RDWR)
            except OSError:pass


def websocket(handler):
    key = handler.headers.get('Sec-WebSocket-Key','')
    try: valid = len(base64.b64decode(key, validate=True)) == 16
    except Exception: valid = False
    if not valid or handler.headers.get('Upgrade','').lower() != 'websocket' or handler.headers.get('Sec-WebSocket-Version') != '13' or 'upgrade' not in handler.headers.get('Connection','').lower():
        handler.send_error(400, 'WebSocket upgrade required'); return
    # send_response_only uses HTTP/1.1 on this handler without changing legacy routes.
    handler.protocol_version = 'HTTP/1.1'
    handler.send_response(101)
    handler.send_header('Upgrade','websocket');handler.send_header('Connection','Upgrade')
    handler.send_header('Sec-WebSocket-Accept',base64.b64encode(hashlib.sha1((key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode())
    handler.end_headers();handler.wfile.flush();handler.close_connection = True
    peer = Peer(handler); peer.socket.settimeout(150)
    # Idle rooms have a bounded lifetime; browsers answer ping frames automatically.
    stop = threading.Event()
    def heartbeat():
        while not stop.wait(25):
            try: peer.frame(9, b'sp')
            except OSError: break
    threading.Thread(target=heartbeat, daemon=True).start()
    try:
        bucket, start = 0, time.monotonic()
        for raw in peer.messages():
            now = time.monotonic()
            if now-start >= 1: bucket, start = 0, now
            bucket += 1
            if bucket > 120: raise ValueError('message rate')
            try: data = json.loads(raw, parse_constant=lambda _: (_ for _ in ()).throw(ValueError('non-finite')))
            except (ValueError, RecursionError): continue
            route(peer, data)
    except (OSError, EOFError, UnicodeError, ValueError, RecursionError): pass
    finally:
        stop.set(); peer.closed = True
        with LOCK:
            room = ROOMS.get(peer.code)
            if room and peer in (room['host'],room['guest']):ROOMS.pop(peer.code,None)
            else:room=None
        if room:
            other = room['guest'] if peer.role == 'host' else room['host']
            if other: other.send({'type':'left'})
