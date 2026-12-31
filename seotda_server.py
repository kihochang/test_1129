"""Server-authoritative two-card seotda; shares Matgo wallet, not ranks."""
import copy, random, secrets, time, threading
import ranks31
import matgo_server as mg
LOCK=mg.LOCK
ROOMS={}
ROOM_CONFIG=((100,3000),(500,15000),(1000,30000),(5000,150000))
NAMES=['별이','달이','콩이','곰이']
RANKS=['망통','1끗','2끗','3끗','4끗','5끗','6끗','7끗','8끗','갑오','세륙','장사','장삥','구삥','독사','알리']+[str(i)+'땡' for i in range(1,10)]+['장땡','광땡','38광땡']
SPECIAL={'암행어사','땡잡이','멍텅구리 구사','구사'}
def judge(hand):
    x,y=sorted(hand); m,n=x//2,y//2; k=(m,n); high=x%2==y%2==0
    if high and k==(3,8): return 27,'38광땡'
    if high and m==1 and n in (3,8): return 26,str(m)+str(n)+'광땡'
    r=15+m if m==n else {(1,2):15,(1,4):14,(1,9):13,(1,10):12,(4,10):11,(4,6):10}.get(k,(m+n)%10)
    name=RANKS[r]
    if k==(4,9): name='멍텅구리 구사' if high else '구사'
    elif high and k==(3,7): name='땡잡이'
    elif high and k==(4,7): name='암행어사'
    return r,name
def resolve(g):
    a=g['active']; p=g['players']
    if len(a)==1:return a,False,'기권승'
    scores={i:judge(p[i]['hand']) for i in a}; high=max(r for r,n in scores.values())
    names={n:i for i,(r,n) in scores.items()}
    for n,cap in [('멍텅구리 구사',24),('구사',15)]:
        if high<=cap and n in names:return a,True,n
    for n,lo,hi in [('암행어사',26,26),('땡잡이',16,24)]:
        if lo<=high<=hi and n in names:return [names[n]],False,n
    w=[i for i in a if scores[i][0]==high]
    return w,len(w)>1,'동률' if len(w)>1 else (RANKS[high] if scores[w[0]][1] in SPECIAL else scores[w[0]][1])
def active(key):
    return any(key in g['accounts'] and g['phase']!='closed' for g in ROOMS.values())
def available(g,i):
    p=g['players'][i];return max(0,min(p['money'],g['limit']-p['committed']))
def take(g,i,n):
    assert 0<=n<=available(g,i)
    p=g['players'][i];p['money']-=n;p['committed']+=n;p['street']+=n;g['pot']+=n
def options(g,i):
    p=g['players'][i];call=max(0,g['highBet']-p['street']);cap=available(g,i)
    coverage=min(g['players'][j]['street']+available(g,j) for j in g['active'] if j!=i)
    mx=max(0,min(cap,coverage-p['street'])); allowed=g['raises']<(5 if g['round']==2 else 2)
    a=[dict(name='콜' if call else '체크',amount=call,legal=cap>=call,cls='green',type='call' if call else 'check')]
    def add(name,amount,cls):a.append(dict(name=name,amount=amount,legal=allowed and call<amount<=mx,cls=cls,type='raise'))
    add('따당' if call else '삥',call+max(g['ante'],g['highBet']) if call else g['ante'],'green')
    add('쿼터',call+max(g['ante'],(g['pot']+call)//400*100),'green')
    add('하프',call+max(g['ante'],(g['pot']+call)//200*100),'gold')
    add('올인' if mx==p['money'] and mx else '맥스',mx,'purple')
    a.append(dict(name='다이',amount=0,legal=True,cls='red',type='fold'));return a
def nextseat(g,i,eligible):
    return next((j for d in range(1,len(g['players'])+1) if (j:=(i+d)%len(g['players'])) in eligible),-1)
def turn(g,i):
    g['actor']=i;g['due']=time.time()+(0.85 if g['accounts'][i] is None else 30);g['phase']='betting'
def begin(g):
    g['highBet']=g['raises']=0
    for p in g['players']:p['street']=0
    g['pending']=[i for i in g['active'] if available(g,i)>0]
    if len(g['active'])<2:return finish(g)
    if not g['pending']:return endround(g)
    turn(g,g['lead'] if g['lead'] in g['pending'] else nextseat(g,g['lead'],g['pending']))
def start(g,carry=False):
    if not carry:
        for i,key in enumerate(g['accounts']):
            if key is not None:g['players'][i]['money']=mg.wallet(key)['money']
        assert all(p['money']>=g['ante'] for p in g['players'] if g['accounts'][p['i']] is not None),'게임머니 부족'
        for i,p in enumerate(g['players']):
            if g['accounts'][i] is None and p['money']<g['ante']:p['money']=max(100000,g['limit']*2)
            p['committed']=0
        g['handNo']+=1;g['lead']=(g['handNo']-1)%len(g['players']);g['active']=list(range(len(g['players'])));g['pot']=0;g['replays']=0;g['hand_id']=secrets.token_hex(16)
    else:g['replays']+=1
    g['round']=1;g['report']=None;g['ready']=[];g['deck']=list(range(2,22));random.SystemRandom().shuffle(g['deck'])
    for i,p in enumerate(g['players']):
        p.update(hand=[],street=0,fold=i not in g['active'],action='대기' if i in g['active'] else '재경기 제외')
        if i in g['active']:
            if not carry:take(g,i,g['ante'])
            p['hand'].append(g['deck'].pop())
    begin(g)
def endround(g):
    if len(g['active'])<2 or g['round']==2:return finish(g)
    g['round']=2
    for i in g['active']:g['players'][i]['hand'].append(g['deck'].pop());g['players'][i]['action']='대기'
    begin(g)
def finish(g):
    w,replay,reason=resolve(g);p=g['players'];value=g['pot'];replay=replay and g['replays']<3
    shares=[0]*len(p)
    if not replay:
        for k,i in enumerate(w):shares[i]=value//len(w)+(k<value%len(w))
        # No client-supplied amounts. All wallet deltas and the idempotency key commit together.
        with ranks31.db() as c:
            inserted=ranks31.execute(c,'INSERT INTO matgo_results(id) VALUES (?) ON CONFLICT DO NOTHING',('seotda:'+g['hand_id'],)).rowcount
            if inserted:
                for i,key in enumerate(g['accounts']):
                    if key is None:continue
                    delta=shares[i]-p[i]['committed']
                    assert ranks31.execute(c,'UPDATE matgo_wallet SET money=money+? WHERE id=? AND money+?>=0',(delta,key,delta)).rowcount,'정산 잔액 오류'
        for i in range(len(p)):p[i]['money']+=shares[i]
    reveal=len(g['active'])>1
    g['report']=dict(reason=reason,pot=value,replay=replay,winners=[] if replay else w,eligible=w if replay else [],special=reason in SPECIAL,rows=[dict(i=i,name=x['name'],fold=x['fold'],hand=x['hand'] if reveal and i in g['active'] else [],rank=judge(x['hand'])[1] if reveal and i in g['active'] else None,committed=x['committed'],received=shares[i]) for i,x in enumerate(p)])
    g['actor']=-1;g['phase']='replay' if replay else 'ended';g['ready']=[];g['active']=w if replay else g['active'];g['pot']=value if replay else 0
def move(g,i,name):
    assert g['phase']=='betting' and i==g['actor'],'내 차례가 아닙니다'
    o=next((o for o in options(g,i) if o['name']==name and o['legal']),None);assert o,'허용되지 않은 베팅'
    p=g['players'][i];g['pending'].remove(i);p['action']=name
    if o['type']=='fold':p['fold']=True;g['active'].remove(i)
    else:
        take(g,i,o['amount'])
        if p['street']>g['highBet']:
            g['highBet']=p['street'];g['raises']+=1
            g['pending']=[j for j in g['active'] if j!=i and g['players'][j]['street']<g['highBet']]
    if len(g['active'])<=1:return finish(g)
    g['pending']=[j for j in g['pending'] if j in g['active']]
    if not g['pending']:return endround(g)
    turn(g,nextseat(g,i,g['pending']))
def bump(g):g['seq']+=1
def tick(g):
    if g['phase']!='betting' or time.time()<g['due']:return
    i=g['actor'];opts=options(g,i);o=opts[0]
    if g['accounts'][i] is None:
        rank=judge(g['players'][i]['hand'])[0] if g['round']==2 else None
        candidates=[x for x in opts[1:-2] if x['legal']]
        risk=.13+.055*g['difficulty']
        if o['amount'] and rank is not None and rank<5 and random.random()<.3:o=opts[-1]
        elif candidates and random.random()<risk+(.25 if rank is not None and rank>=16 else 0):o=random.choice(candidates)
        elif not o['legal']:o=opts[-1]
    elif o['amount'] or not o['legal']:o=opts[-1]
    move(g,i,o['name']);bump(g)
def view(g,i):
    p=copy.deepcopy(g['players']);report=copy.deepcopy(g['report'])
    for j,x in enumerate(p):
        if j!=i:x['hand']=report['rows'][j]['hand'] if report else [2]*len(x['hand'])
    return dict(me=i,seq=g['seq'],phase=g['phase'],players=p,report=report,actor=g['actor'],round=g['round'],handNo=g['handNo'],lead=g['lead'],pot=g['pot'],highBet=g['highBet'],raises=g['raises'],active=g['active'],ante=g['ante'],limit=g['limit'],difficulty=g['difficulty'],count=g['count'],ready=g['ready'],human=g['human'],due=g.get('due',0),serverTime=time.time(),options=options(g,i) if g['phase']=='betting' and g['actor']==i else [],emote=g.get('emote'))
def launch(g):
    assert g['phase']=='wait' and len(g['accounts'])==g['human'],'참가 인원이 부족합니다'
    assert all(mg.wallet(key)['money']>=g['ante'] for key in g['accounts']),'참가자의 게임머니 부족'
    for j in range(g['human'],g['count']):
        g['accounts'].append(None);g['tokens'].append(None);g['players'].append(dict(i=j,name=NAMES[j-g['human']],money=max(100000,g['limit']*2),hand=[],committed=0,street=0,fold=False,action='대기'))
    start(g)
def api(d):
    with LOCK:
        a=d.get('action');now=time.time()
        if a in ('profile','recharge','create','join','resume'):
            key=ranks31.account(d.get('account'));w=mg.wallet(key)
            if a=='profile':return w
            if a=='resume':
                for code,g in ROOMS.items():
                    if key in g['accounts'] and g['phase']!='closed':return dict(code=code,token=g['tokens'][g['accounts'].index(key)])
                return {}
            if a=='recharge':
                assert not mg.active(key) and w['money']<10000 and w['charges']<3,'충전 조건을 확인하세요'
                with ranks31.db() as c:ranks31.execute(c,'UPDATE matgo_wallet SET money=money+30000,charges=charges+1 WHERE id=? AND money<10000 AND charges<3',(key,))
                return mg.wallet(key)
            assert not mg.active(key),'이미 참가 중인 화투 방이 있습니다'
            token=secrets.token_hex(24)
            if a=='create':
                count=d.get('count');human=d.get('human');difficulty=d.get('difficulty');room=d.get('room')
                assert type(count)==type(human)==type(difficulty)==type(room)==int and 2<=count<=5 and 1<=human<=count and 0<=difficulty<5 and 0<=room<4
                ante,limit=ROOM_CONFIG[room];assert w['money']>=ante,'게임머니 부족'
                code=str(secrets.randbelow(900000)+100000)
                while code in ROOMS:code=str(secrets.randbelow(900000)+100000)
                g=dict(accounts=[],tokens=[],players=[],phase='wait',count=count,human=human,difficulty=difficulty,ante=ante,limit=limit,seq=0,actor=-1,round=1,handNo=0,lead=0,pot=0,highBet=0,raises=0,active=[],ready=[],report=None,seen=now)
            else:
                code=str(d.get('code'));g=ROOMS[code];assert g['phase']=='wait' and len(g['accounts'])<g['human'] and w['money']>=g['ante'],'입장할 수 없는 방'
            i=len(g['accounts']);g['accounts'].append(key);g['tokens'].append(token);g['players'].append(dict(i=i,name='플레이어 '+str(i+1),money=w['money'],hand=[],committed=0,street=0,fold=False,action='대기'))
            if g['human']==1: launch(g)
            g['seen']=now;bump(g);ROOMS[code]=g;return dict(code=code,token=token)
        g=ROOMS.get(str(d.get('code')));token=d.get('token')
        assert g and isinstance(token,str) and token in g['tokens'],'방 연결 만료'
        i=g['tokens'].index(token)
        g=copy.deepcopy(g)
        if a=='state':tick(g)
        elif a=='ready':
            assert g['phase']=='wait' and i!=0,'참가자만 준비할 수 있습니다'
            if i in g['ready']:g['ready'].remove(i)
            else:g['ready'].append(i)
            bump(g)
        elif a=='launch':
            assert i==0 and g['phase']=='wait' and len(g['ready'])==g['human']-1,'모든 참가자가 준비해야 합니다'
            launch(g);bump(g)
        elif a=='bet':
            assert d.get('seq')==g['seq'],'진행 상태가 변경됐습니다'
            move(g,i,d.get('name'));bump(g)
        elif a=='next':
            assert g['phase'] in ('ended','replay')
            if i not in g['ready']:g['ready'].append(i)
            if len(g['ready'])==g['human']:start(g,g['phase']=='replay')
            bump(g)
        elif a=='leave':
            assert g['phase'] in ('wait','ended','closed'),'정산 후 나갈 수 있습니다'
            if g['phase']=='wait' and i!=0:
                g['accounts'].pop(i);g['tokens'].pop(i);g['players'].pop(i)
                for j,p in enumerate(g['players']):p['i']=j;p['name']='플레이어 '+str(j+1)
                g['ready']=[];bump(g);ROOMS[str(d.get('code'))]=g
                return {'phase':'closed'}
            g['phase']='closed';bump(g)
        elif a=='emote':
            n=d.get('index');assert type(n)==int and 0<=n<11
            last=g.setdefault('emote_at',{});assert now-last.get(i,0)>=3
            last[i]=now;g['emote']=dict(i=i,index=n,id=secrets.token_hex(6));bump(g)
        else:raise ValueError('알 수 없는 요청')
        if a!='state':g['seen']=now
        ROOMS[str(d.get('code'))]=g
        return view(g,i)
def worker():
    while True:
        time.sleep(.5)
        with LOCK:
            for code,g in list(ROOMS.items()):
                try:
                    g=copy.deepcopy(g)
                    tick(g)
                    ROOMS[code]=g
                    if time.time()-g['seen']>=900:
                        if g['phase']=='replay':
                            g['replays']=3;finish(g)
                        if g['phase']!='betting':ROOMS.pop(code,None)
                except Exception:
                    import traceback;traceback.print_exc()
threading.Thread(target=worker,daemon=True,name='seotda-tick').start()
