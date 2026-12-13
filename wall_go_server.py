"""Small standalone Wall Go room server. Run: python wall_go_server.py. For private testing."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json, secrets, string, threading, os, time
from reactions374 import reaction
LOCK=threading.RLock(); ROOMS={}; ROOT=Path(__file__).resolve().parent
N=7
def neighbors(p):
    x,y=p%7,p//7
    return [ny*7+nx for nx,ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)) if 0<=nx<7 and 0<=ny<7]
def edge(a,b):return tuple(sorted((a,b)))
def free(p,w):return [q for q in neighbors(p) if edge(p,q) not in w]
def dest(p,ps,w):
    used=set(ps[0]+ps[1])-{p}; seen={p}; front={p}
    for _ in range(2):
        front={q for a in front for q in free(a,w) if q not in used and q not in seen}; seen|=front
    return {q for q in seen if free(q,w)}
def shared(ps,w):
    seen=set()
    for p in range(49):
        if p in seen:continue
        group={p}; todo=[p]; seen.add(p)
        for q in todo:
            for b in free(q,w):
                if b not in seen:seen.add(b);group.add(b);todo.append(b)
        if group.intersection(ps[0]) and group.intersection(ps[1]):return True
    return False
def valid_int(x,m):return type(x) is int and 0<=x<m
class Handler(BaseHTTPRequestHandler):
    def send(self,obj,status=200):
        body=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Access-Control-Allow-Origin','*');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def do_OPTIONS(self):
        self.send_response(204);self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Headers','Content-Type');self.send_header('Access-Control-Allow-Methods','GET,POST,OPTIONS');self.end_headers()
    def do_GET(self):
        u=urlsplit(self.path)
        if u.path in ('/','/wall-go.html','/wall-go-v9.html'):
            body=(ROOT/'wall-go.html').read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
        if u.path!='/wg/state':return self.send({'error':'없는 주소'},404)
        args={k:v[0] for k,v in parse_qs(u.query).items()}
        with LOCK:
            r=ROOMS.get(args.get('code'))
            if r and time.monotonic()-r['at']>=900:ROOMS.pop(args.get('code'),None);r=None
            if not r or args.get('token') not in r['tokens']:return self.send({'error':'방 연결이 만료되었거나 인증 정보가 유효하지 않아요.'},403)
            return self.send({'players':r['players'],'actions':r['actions'],'reactions':reaction(r,r['tokens'].index(args.get('token')),False,{})['events']})
    def do_POST(self):
        try:
            size=int(self.headers.get('Content-Length',0));assert 0<size<=4096
            d=json.loads(self.rfile.read(size));assert isinstance(d,dict)
        except Exception:return self.send({'error':'잘못된 요청'},400)
        path=urlsplit(self.path).path
        with LOCK:
            for c in list(ROOMS):
                if time.monotonic()-ROOMS[c]['at']>=900:del ROOMS[c]
            if path in ('/wg/create','/wg/join'):
                if not all(valid_int(d.get(k),8) for k in ('char','skin')):return self.send({'error':'잘못된 외형 정보'},400)
                player={k:d[k] for k in ('char','skin')};player['name']=str(d.get('name','플레이어')).strip()[:20] or '플레이어';token=secrets.token_urlsafe(24)
                if path.endswith('create'):
                    if len(ROOMS)>=1000:return self.send({'error':'서버 방 수 제한'},503)
                    while True:
                        code=''.join(secrets.choice(string.digits) for _ in range(6))
                        if code not in ROOMS:break
                    r={'players':[player],'tokens':[token],'actions':[],'ps':[[8,36],[12,40]],'w':set(),'turn':0,'end':False,'at':time.monotonic()};ROOMS[code]=r;side=0
                else:
                    code=str(d.get('code','')).upper();r=ROOMS.get(code)
                    if not r or len(r['players'])!=1:return self.send({'error':'방이 없거나 이미 가득 찼어요.'},404)
                    r['players'].append(player);r['tokens'].append(token);r['at']=time.monotonic();side=1
                return self.send({'code':code,'token':token,'side':side,'players':r['players']})
            if path=='/wg/reaction':
                r=ROOMS.get(d.get('code'));token=d.get('token')
                if not r or token not in r['tokens']:return self.send({'error':'유효하지 않은 방'},403)
                if len(r['players'])!=2 or r['end']:return self.send({'error':'대결 중에만 보낼 수 있어요.'},409)
                try:
                    result=reaction(r,r['tokens'].index(token),True,d)
                except AssertionError:return self.send({'error':'잘못된 감정 표현 또는 재사용 대기 중'},400)
                r['at']=time.monotonic();return self.send({'reactions':result['events']})
            if path!='/wg/action':return self.send({'error':'없는 주소'},404)
            r=ROOMS.get(d.get('code'));token=d.get('token')
            if not r or token not in r['tokens']:return self.send({'error':'유효하지 않은 방'},403)
            side=r['tokens'].index(token);ps,w=r['ps'],r['w']
            if len(r['players'])!=2 or r['end'] or side!=r['turn'] or d.get('seq')!=len(r['actions']):return self.send({'error':'아직 내 차례가 아니거나 동기화 중이에요.'},409)
            if len(r['actions'])<4:
                p=d.get('p')
                if d.get('kind')!='setup' or not valid_int(p,49) or p in ps[0]+ps[1]:return self.send({'error':'배치할 수 없는 칸이에요.'},400)
                ps[side].append(p);a={'kind':'setup','p':p,'side':side}
            else:
                f,t,b=[d.get(k) for k in ('from','to','wall')]
                if d.get('kind')!='move' or not all(valid_int(x,49) for x in (f,t,b)) or f not in ps[side] or t not in dest(f,ps,w) or b not in free(t,w):return self.send({'error':'유효하지 않은 이동 또는 벽이에요.'},400)
                ps[side][ps[side].index(f)]=t;w.add(edge(t,b));a={'kind':'move','from':f,'to':t,'wall':b,'side':side};r['end']=not shared(ps,w)
            r['actions'].append(a);r['turn']=1-side;r['at']=time.monotonic()
            if len(r['actions'])>=4 and not r['end']:
                if not any(dest(p,ps,w) for p in ps[r['turn']]):r['turn']=side
                if not any(dest(p,ps,w) for p in ps[r['turn']]):r['end']=True
            return self.send({'seq':len(r['actions'])})
if __name__=='__main__':
    port=int(os.environ.get('PORT',8765));print(f'Wall Go: http://localhost:{port}',flush=True);ThreadingHTTPServer(('0.0.0.0',port),Handler).serve_forever()
