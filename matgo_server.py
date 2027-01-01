"""Server-authoritative matgo. Shares the playground account identity, not its ranks."""
import random, secrets, time, threading, datetime, copy, os, hmac, re, hashlib, json
from zoneinfo import ZoneInfo
import ranks31

LOCK = threading.RLock()
ROOMS = {}
BOTS = [('쉬움',100000,100,10000),('보통',500000,500,50000),('어려움',2000000,2000,200000),('전문가',10000000,10000,1000000),('마스터',50000000,50000,5000000)]
KINDS = ('GRPP','ARPP','GRPP','ARPP','ARPP','ARPP','ARPP','GAPP','ARPP','ARPP','GPPP','GARP')
INITIAL = 100000
RECHARGE_AMOUNT = 30000

def day(): return datetime.datetime.now(ZoneInfo('Asia/Seoul')).date().isoformat()
def wallet(key, conn=None):
    if conn is None:
        with ranks31.db() as c: return wallet(key,c)
    ranks31.execute(conn,'INSERT INTO matgo_wallet(id,money,day) VALUES (?,?,?) ON CONFLICT DO NOTHING',(key,INITIAL,day()))
    ranks31.execute(conn,'UPDATE matgo_wallet SET day=?,charges=0 WHERE id=? AND day<>?', (day(),key,day()))
    r=ranks31.execute(conn,'SELECT money,charges,ai,versus,losses FROM matgo_wallet WHERE id=?',(key,)).fetchone()
    out=dict(zip(('money','charges','ai','versus','losses'),r))
    out['owned']={str(i):n for i,n in ranks31.execute(conn,'SELECT skin,qty FROM matgo_skins WHERE id=?',(key,)).fetchall()}
    equipped=ranks31.execute(conn,'SELECT skin FROM matgo_equipped WHERE id=?',(key,)).fetchone()
    out['equipped']=equipped[0] if equipped and str(equipped[0]) in out['owned'] else -1
    admin=os.getenv('MATGO_ADMIN_ACCOUNT','')
    out['admin']=bool(admin and hmac.compare_digest(hashlib.sha256(admin.encode()).hexdigest(),key))
    # IDs 0–9 remain the original effect gacha. 10–19 are permanent
    # entitlements derived from ownership of the matching zodiac skin.
    out['effects']=sorted({i for (i,) in ranks31.execute(conn,'SELECT effect FROM matgo_effects WHERE id=?',(key,)).fetchall() if 0<=i<10}
                          | {10+int(i)-36 for i,n in out['owned'].items() if 36<=int(i)<46 and n>0})
    bg=ranks31.execute(conn,'SELECT background FROM matgo_background_equipped WHERE id=?',(key,)).fetchone()
    out['background_equipped']=bg[0] if bg and (bg[0] in (-2,-1) or (36<=bg[0]<46 and str(bg[0]) in out['owned'])) else -2
    eq=ranks31.execute(conn,'SELECT effect FROM matgo_effect_equipped WHERE id=?',(key,)).fetchone()
    out['effect_equipped']=eq[0] if eq and eq[0] in out['effects'] else -1
    out['costumes']=[i for (i,) in ranks31.execute(conn,'SELECT costume FROM matgo_costumes WHERE id=? ORDER BY costume',(key,)).fetchall()]
    ce=ranks31.execute(conn,'SELECT costume FROM matgo_costume_equipped WHERE id=?',(key,)).fetchone()
    out['costume_equipped']=ce[0] if ce and ce[0] in out['costumes'] else -1
    stock=ranks31.execute(conn,'SELECT common,rare FROM matgo_wish_stock WHERE id=?',(key,)).fetchone()
    out['wish']={'common':stock[0] if stock else 0,'rare':stock[1] if stock else 0}
    return out
with ranks31.db() as c:
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_costumes (id TEXT NOT NULL,costume INTEGER NOT NULL,PRIMARY KEY(id,costume))')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_costume_equipped (id TEXT PRIMARY KEY,costume INTEGER NOT NULL)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_background_equipped (id TEXT PRIMARY KEY,background INTEGER NOT NULL)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_effects (id TEXT NOT NULL,effect INTEGER NOT NULL,PRIMARY KEY(id,effect))')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_effect_equipped (id TEXT PRIMARY KEY,effect INTEGER NOT NULL)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_effect_draws (id TEXT NOT NULL,request TEXT NOT NULL,effect INTEGER NOT NULL,duplicate INTEGER NOT NULL,PRIMARY KEY(id,request))')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_wallet (id TEXT PRIMARY KEY,money BIGINT NOT NULL,day TEXT NOT NULL,charges INTEGER NOT NULL DEFAULT 0,ai INTEGER NOT NULL DEFAULT 0,versus INTEGER NOT NULL DEFAULT 0,losses INTEGER NOT NULL DEFAULT 0)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_results (id TEXT PRIMARY KEY)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_skins (id TEXT NOT NULL,skin INTEGER NOT NULL,qty INTEGER NOT NULL DEFAULT 1,PRIMARY KEY(id,skin))')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_equipped (id TEXT PRIMARY KEY,skin INTEGER NOT NULL)')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_packs (id TEXT NOT NULL,request TEXT NOT NULL,skin INTEGER NOT NULL,PRIMARY KEY(id,request))')

    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_wish_stock (id TEXT PRIMARY KEY,common INTEGER NOT NULL DEFAULT 0,rare INTEGER NOT NULL DEFAULT 0,CHECK(common>=0 AND common<5),CHECK(rare>=0))')
    ranks31.execute(c,'CREATE TABLE IF NOT EXISTS matgo_wish_requests (id TEXT NOT NULL,request TEXT NOT NULL,action TEXT NOT NULL,count INTEGER NOT NULL,result TEXT NOT NULL,PRIMARY KEY(id,request))')

WISH_PRICE = 100000
WISH_FIRST_SKIN = 36
WISH_SKIN_COUNT = 10
WISH_RARE_RATE = 20
WISH_FUSION_RATE = 10

def wish_action(c,a,d,key):
    """Commit payment, material exchange and reward together before returning an animation result."""
    request=d.get('request','')
    assert isinstance(request,str) and re.fullmatch(r'[a-f0-9]{32}',request),'잘못된 구매 요청'
    count=d.get('count',1)
    assert type(count) is int and (count in (1,5) if a=='skin_wish_draw' else count==1),'잘못된 뽑기 횟수'
    # Lock this player's wallet in the database as well as the process-wide API lock.
    ranks31.execute(c,'UPDATE matgo_wallet SET money=money WHERE id=?',(key,))
    prior=ranks31.execute(c,'SELECT action,count,result FROM matgo_wish_requests WHERE id=? AND request=?',(key,request)).fetchone()
    if prior:
        assert prior[0]==a and prior[1]==count,'다른 요청에 사용된 번호예요.'
        return dict(result=json.loads(prior[2]),profile=wallet(key,c))
    w=wallet(key,c)
    common,rare=w['wish']['common'],w['wish']['rare']
    result={'before':{'common':common,'rare':rare},'outcomes':[]}
    if a=='skin_wish_draw':
        cost=WISH_PRICE*count
        assert ranks31.execute(c,'UPDATE matgo_wallet SET money=money-? WHERE id=? AND money>=?',(cost,key,cost)).rowcount,'게임머니가 부족해요.'
        for _ in range(count):
            if secrets.randbelow(100)<WISH_RARE_RATE:
                rare+=1;outcome='rare'
            else:
                common+=1;outcome='common'
                if common==5:common=0;rare+=1;outcome='refined'
            result['outcomes'].append(outcome)
    else:
        assert rare>=2,'빛나는 구슬 2개가 필요해요.'
        rare-=2
        if secrets.randbelow(100)<WISH_FUSION_RATE:
            index=secrets.randbelow(WISH_SKIN_COUNT)
            skin=WISH_FIRST_SKIN+index
            result.update(outcomes=['legend'],index=index,effect=10+index,duplicate=bool(w['owned'].get(str(skin),0)))
            ranks31.execute(c,'INSERT INTO matgo_skins(id,skin,qty) VALUES (?,?,1) ON CONFLICT(id,skin) DO UPDATE SET qty=matgo_skins.qty+1',(key,skin))
        else:
            rare+=1;result['outcomes']=['fail']
    ranks31.execute(c,'INSERT INTO matgo_wish_stock(id,common,rare) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET common=excluded.common,rare=excluded.rare',(key,common,rare))
    ranks31.execute(c,'INSERT INTO matgo_wish_requests(id,request,action,count,result) VALUES (?,?,?,?,?)',(key,request,a,count,json.dumps(result,separators=(',',':'))))
    return dict(result=result,profile=wallet(key,c))

PACK_PRICE = 30000
COSTUME_PRICE = 5000000
SKIN_RANGES = ((0,10,35),(10,20,20),(20,28,25),(28,33,15),(33,36,5))

def draw_skin():
    roll=secrets.randbelow(100)
    for start,end,weight in SKIN_RANGES:
        if roll<weight:return start+secrets.randbelow(end-start)
        roll-=weight
    raise RuntimeError('invalid skin weights')

def skin_action(a,d,key):
    # Same account identity as the existing wallet; purchases are disabled in active rooms.
    assert not active(key),'대결방을 나간 뒤 이용해 주세요.'
    with ranks31.db() as c:
        w=wallet(key,c)
        if a in ('skin_wish_draw','skin_wish_fuse'):return wish_action(c,a,d,key)
        if a=='skin_buy':
            request=d.get('request','')
            assert isinstance(request,str) and re.fullmatch(r'[a-f0-9]{32}',request),'잘못된 구매 요청'
            prior=ranks31.execute(c,'SELECT skin FROM matgo_packs WHERE id=? AND request=?',(key,request)).fetchone()
            if prior:return dict(skin=prior[0],profile=w)
            skin=draw_skin()
            inserted=ranks31.execute(c,'INSERT INTO matgo_packs(id,request,skin) VALUES (?,?,?) ON CONFLICT DO NOTHING',(key,request,skin)).rowcount
            if not inserted:
                prior=ranks31.execute(c,'SELECT skin FROM matgo_packs WHERE id=? AND request=?',(key,request)).fetchone()
                return dict(skin=prior[0],profile=wallet(key,c))
            assert ranks31.execute(c,'UPDATE matgo_wallet SET money=money-? WHERE id=? AND money>=?',(PACK_PRICE,key,PACK_PRICE)).rowcount,'게임머니가 부족해요.'
            ranks31.execute(c,'INSERT INTO matgo_skins(id,skin,qty) VALUES (?,?,1) ON CONFLICT(id,skin) DO UPDATE SET qty=matgo_skins.qty+1',(key,skin))
            return dict(skin=skin,profile=wallet(key,c))
        if a=='skin_equip':
            skin=d.get('skin')
            assert type(skin) is int and (skin==-1 or 0<=skin<WISH_FIRST_SKIN+WISH_SKIN_COUNT and str(skin) in w['owned']),'보유한 스킨만 장착할 수 있어요.'
            ranks31.execute(c,'INSERT INTO matgo_equipped(id,skin) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET skin=excluded.skin',(key,skin))
        elif a=='skin_wish_bg_equip':
            bg=d.get('background')
            assert type(bg) is int and (bg in (-2,-1) or WISH_FIRST_SKIN<=bg<WISH_FIRST_SKIN+WISH_SKIN_COUNT and str(bg) in w['owned']),'보유한 배경만 장착할 수 있어요.'
            ranks31.execute(c,'INSERT INTO matgo_background_equipped(id,background) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET background=excluded.background',(key,bg))
        elif a=='skin_effect_buy':
            request=d.get('request','')
            assert isinstance(request,str) and re.fullmatch(r'[a-f0-9]{32}',request),'잘못된 구매 요청'
            prior=ranks31.execute(c,'SELECT effect,duplicate FROM matgo_effect_draws WHERE id=? AND request=?',(key,request)).fetchone()
            if prior:return dict(effect=prior[0],duplicate=bool(prior[1]),profile=w)
            effect=secrets.randbelow(10);duplicate=int(effect in w['effects'])
            assert ranks31.execute(c,'UPDATE matgo_wallet SET money=money-300000 WHERE id=? AND money>=300000',(key,)).rowcount,'게임머니가 부족해요.'
            ranks31.execute(c,'INSERT INTO matgo_effect_draws(id,request,effect,duplicate) VALUES (?,?,?,?)',(key,request,effect,duplicate))
            if not duplicate:ranks31.execute(c,'INSERT INTO matgo_effects(id,effect) VALUES (?,?) ON CONFLICT DO NOTHING',(key,effect))
            return dict(effect=effect,duplicate=bool(duplicate),profile=wallet(key,c))
        elif a=='skin_effect_equip':
            effect=d.get('effect')
            assert type(effect) is int and (effect==-1 or effect in w['effects']),'보유한 이펙트만 장착할 수 있어요.'
            ranks31.execute(c,'INSERT INTO matgo_effect_equipped(id,effect) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET effect=excluded.effect',(key,effect))
        elif a=='skin_costume_buy':
            costume=d.get('costume')
            assert type(costume) is int and 0<=costume<3,'잘못된 코스튬입니다.'
            if costume in w['costumes']:return w
            inserted=ranks31.execute(c,'INSERT INTO matgo_costumes(id,costume) VALUES (?,?) ON CONFLICT DO NOTHING',(key,costume)).rowcount
            if inserted:
                assert ranks31.execute(c,'UPDATE matgo_wallet SET money=money-? WHERE id=? AND money>=?',(COSTUME_PRICE,key,COSTUME_PRICE)).rowcount,'게임머니가 부족해요.'
        elif a=='skin_costume_equip':
            costume=d.get('costume')
            assert type(costume) is int and (costume==-1 or costume in w['costumes']),'보유한 코스튬만 장착할 수 있어요.'
            ranks31.execute(c,'INSERT INTO matgo_costume_equipped(id,costume) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET costume=excluded.costume',(key,costume))
        elif a=='skin_admin':
            # Test credit: any account may use the requested test PIN.
            supplied=d.get('secret','')
            assert isinstance(supplied,str) and hmac.compare_digest('0401',supplied),'암호가 틀렸어요.'
            ranks31.execute(c,'UPDATE matgo_wallet SET money=money+1000000 WHERE id=?',(key,))
        return wallet(key,c)


def month(c): return c//4+1 if 0<=c<48 else 0

def kind(g,c): return 'P' if c>=48 or c==32 and g['cup'] else 'X' if c<0 else KINDS[c//4][c%4]
def pi(c): return c-46 if c>=48 else 2 if c in (32,41,47) else 1

def score(g,p):
    cap=g['cap'][p]; groups={t:[c for c in cap if kind(g,c)==t] for t in 'GARP'}
    a,r,gg=len(groups['A']),len(groups['R']),len(groups['G']); pp=sum(map(pi,groups['P']))
    def trio(t,ms): return set(ms)<=set(map(month,groups[t]))
    god=trio('A',(2,4,8)); hong=trio('R',(1,2,3)); cho=trio('R',(4,5,7)); cheong=trio('R',(6,9,10))
    gp=15 if gg==5 else 4 if gg==4 else (2 if 44 in groups['G'] else 3) if gg==3 else 0
    base=gp+max(0,a-4)+max(0,r-4)+max(0,pp-9)+5*god+3*(hong+cho+cheong)
    return dict(g=gg,a=a,r=r,p=pp,god=god,hong=hong,cho=cho,cheong=cheong,base=base,total=base+g['go'][p])

def mission():
    options=[dict(name=n,type='combo',key=k,mult=m) for n,k,m in [('홍단 완성','hong',3),('청단 완성','cheong',3),('초단 완성','cho',3),('고도리 완성','god',5)]]
    m=random.randrange(1,13)
    ids=random.sample([c for c in range(48) if KINDS[c//4][c%4] in 'GAR'],3)
    return random.choice(options+[dict(name=f'{m}월 패 4장',type='cards',ids=list(range((m-1)*4,m*4)),mult=3),dict(name='지정패 3장',type='cards',ids=ids,mult=3),dict(name='쿵짝 2회',type='match',n=2,mult=3),dict(name='뻑 2회',type='ppuk',n=2,mult=3),dict(name='무조건 승리',type='win',mult=2)])

def event(g,key,p=None,**extra):
    g['seq']+=1;g['events'].append(dict(seq=g['seq'],key=key,p=p,**extra));g['events']=g['events'][-100:]

def check_achievements(g,p):
    seen=g.setdefault('achievementSeen',[set(),set()])[p]
    groups={t:[c for c in g['cap'][p] if kind(g,c)==t and not (c==32 and not g['cupDecided'])] for t in 'GAR'}
    def announce(label,ids):
        if label not in seen:
            seen.add(label)
            event(g,'족보 달성',p,label=label,ids=sorted(ids))
    for label,t,months in [('고도리','A',(2,4,8)),('홍단','R',(1,2,3)),('청단','R',(6,9,10)),('초단','R',(4,5,7))]:
        ids=[c for c in groups[t] if month(c) in months]
        if len(ids)==3:announce(label,ids)
    gcards=groups['G']
    if len(gcards)>=3:
        if len(gcards)==3:announce('비삼광' if 44 in gcards else '삼광',gcards)
        elif len(gcards)==4:announce('사광',gcards)
        else:announce('오광',gcards)
    for label,t in [('열끗','A'),('띠','R')]:
        if len(groups[t])>=5:announce(label,groups[t][:5])

def check_mission(g,p,win=False):
    m=g['mission'];s=score(g,p);t=m['type']
    if t=='combo':ok=bool(s[m['key']])
    elif t=='cards':ok=all(c in g['cap'][p] for c in m['ids'])
    elif t=='match':ok=g['matches'][p]>=m['n']
    elif t=='ppuk':ok=g['ppuks'][p]>=m['n']
    else:ok=win
    if ok and not g['missionDone'][p]:event(g,'미션 성공',p)
    g['missionDone'][p]=ok

# Special rules use actual stake-value bonuses, recorded separately and exactly once.
SPECIAL_BONUSES = {'첫뻑':7,'2연뻑':14,'3연뻑':21,'첫따닥':7}

def special_bonus(g,p,key):
    points=SPECIAL_BONUSES[key]
    marker=f"{g['round_id']}:bonus:{p}:{key}"
    amount=min(g['money'][1-p],points*g['stake'])
    with ranks31.db() as c:
        if not ranks31.execute(c,'INSERT INTO matgo_results(id) VALUES (?) ON CONFLICT DO NOTHING',(marker,)).rowcount:return
        for i,account in enumerate(g['accounts']):
            if account is not None:
                ranks31.execute(c,'UPDATE matgo_wallet SET money=money+? WHERE id=?',(amount if i==p else -amount,account))
    g['money'][p]+=amount;g['money'][1-p]-=amount
    g['specialPaid'][p]+=amount
    event(g,key,p,points=points,amount=amount)

def special_turn(g,p,key,acquired):
    # Count completed personal turns, not polling, bonus-card replacements or choices.
    g['turnCount'][p]+=1
    n=g['turnCount'][p]
    g['emptyStreak'][p]=0 if acquired else g['emptyStreak'][p]+1
    g['ppukStreak'][p]=g['ppukStreak'][p]+1 if key=='뻑' else 0
    label=key
    if key=='뻑' and n<=3 and g['ppukStreak'][p]==n:
        label=('첫뻑','2연뻑','3연뻑')[n-1]
        special_bonus(g,p,label)
    elif key=='따닥' and n==1:
        label='첫따닥';special_bonus(g,p,label)
    elif key:event(g,key,p)
    if key=='뻑' and g['ppuks'][p]>=3:
        g['specialWin']='삼뻑 승리';event(g,'삼뻑 승리',p);finish(g,p);return True
    if g['emptyStreak'][p]>=5:
        g['specialWin']='허당';event(g,'허당',p);finish(g,p);return True
    return False

def settlement(g,p,forfeit=False):
    a,b=score(g,p),score(g,1-p);factor=1;details=[]
    def mul(n,label):
        nonlocal factor
        if n>1: factor*=n;details.append(f'{label} ×{n}')
    if not forfeit and not g.get('specialWin'):
        mul(2**max(0,g['go'][p]-2),'고');mul(2 if a['p']>=10 and 0<b['p']<=7 else 1,'피박');mul(2 if a['g']>=3 and b['g']==0 else 1,'광박');mul(2 if a['a']>=7 else 1,'멍박');mul(2 if g['go'][1-p] else 1,'고박');mul(g['drawMultiplier'],'나가리');mul(2**max(0,g['bombs'][p]-g.get('overlapBombs',[0,0])[p]),'폭탄');mul(2**g['shaken'][p],'흔들기');mul(g['mission']['mult'] if (g['missionDone'][p] or g['mission']['type']=='win') else 1,'미션')
    points=max(7,a['total']) if forfeit else 7 if g.get('chongtong')==p or g.get('specialWin') else a['total']
    if g.get('specialWin'):details.append(g['specialWin'])
    amount=min(g['money'][1-p],points*factor*g['stake']);amount=0 if not forfeit and not g['cap'][1-p] and g.get('chongtong') is None and not g.get('specialWin') else amount
    result=dict(points=points,factor=factor,details=details,amount=amount,forfeit=forfeit,special=g.get('specialWin'),bonus=g.get('specialPaid',[0,0])[:])
    return result

def finish(g,p,forfeit=False):
    if g['phase']=='over':return
    result=None
    if p is not None:
        check_mission(g,p,True); result=settlement(g,p,forfeit);amount=result['amount']
        with ranks31.db() as c:
            if ranks31.execute(c,'INSERT INTO matgo_results(id) VALUES (?) ON CONFLICT DO NOTHING',(g['round_id'],)).rowcount:
                for i,key in enumerate(g['accounts']):
                    if key is None:continue
                    w=wallet(key,c); delta=amount if i==p else -amount
                    # Serialize active rooms per account. Never debit beyond its current balance.
                    ranks31.execute(c,'UPDATE matgo_wallet SET money=money+?,ai=ai+?,versus=versus+?,losses=losses+? WHERE id=?',(delta,int(i==p and g['ai']),int(i==p and not g['ai']),int(i!=p),key))
        g['money'][p]+=amount;g['money'][1-p]-=amount
    g.update(phase='over',winner=p,result=result,pending=None,ready=[],gen=None);event(g,'결과',p)

def steal(g,p):
    candidates=[c for c in g['cap'][1-p] if kind(g,c)=='P']
    if candidates:
        c=min(candidates,key=pi);g['cap'][1-p].remove(c);g['cap'][p].append(c);event(g,'collect',p,ids=[c]);check_mission(g,p);check_mission(g,1-p)

def collect(g,p,cs):
    cs=list(dict.fromkeys(cs));g['floor']=[c for c in g['floor'] if c not in cs];g['cap'][p].extend(cs)
    if cs:event(g,'collect',p,ids=cs)

def bonus(g,p,c,initial=False,hand_index=None):
    origin = {'source': 'deck'}
    if hand_index is not None:
        origin = {'source': 'hand', 'hand_index': hand_index}
    g['cap'][p].append(c)
    event(g, 'bonus', p, ids=[c], **origin)
    if not initial:steal(g,p)

def draw(g,p):
    while g['deck']:
        c=g['deck'].pop()
        if c<48:return c
        bonus(g,p,c)
    return None

def match(g,p,c,ms):
    if len(ms)!=2:return ms
    choice=yield dict(type='match',choices=ms,card=c)
    return [choice]

def cup(g,p):
    if 32 in g['cap'][p] and not g['cupDecided']:
        g['cupDecided']=True;g['cup']=bool((yield dict(type='cup',choices=[False,True])))

def end_turn(g,p):
    if not any(g['hand']):finish(g,None);return
    g['turn']=1-p if g['hand'][1-p] else p;g['phase']='play';g['due']=time.monotonic()+.65/g.get('speed',1)

def turn(g,p,c):
    held=[x for x in g['hand'][p] if month(x)==month(c)] if 0<=c<48 else []
    first=[x for x in g['floor'] if month(x)==month(c)] if 0<=c<48 else []
    bomb=False
    if len(held)>=2 and len(held)+len(first)==4 and first:
        bomb=yield dict(type='bomb',choices=[True,False],cards=held)
    if not bomb and len(held)>=3 and month(c) not in g['shakenMonths'][p]:
        g['shakenMonths'][p].append(month(c));shake=yield dict(type='shake',choices=[True,False],cards=held)
        if shake:
            g['shaken'][p]+=1
            g.setdefault('acceptedShakeMonths',[[],[]])[p].append(month(c))
            event(g,'흔들기',p,ids=held,hand_indices=[g['hand'][p].index(x) for x in held])
    if bomb:
        event(g,'bombFlight',p,ids=held,hand_indices=[g['hand'][p].index(x) for x in held])
    hand_index=g['hand'][p].index(c);g['hand'][p].remove(c)
    if c>=48:
        bonus(g,p,c,hand_index=hand_index);replacement=draw(g,p)
        if replacement is not None:g['hand'][p].append(replacement)
        check_mission(g,p);check_mission(g,1-p)
        if not g['hand'][p]:
            check_achievements(g,p)
            end_turn(g,p)
        else:g['phase']='play';g['due']=time.monotonic()+.65/g.get('speed',1)
        return
    cap_before=len(g['cap'][p])
    picked=[];take=[];steals=0;key=None
    if bomb:
        g['bombs'][p]+=1
        if month(c) in g.get('acceptedShakeMonths',[[],[]])[p]:g.setdefault('overlapBombs',[0,0])[p]+=1
        g['hand'][p]=[x for x in g['hand'][p] if x not in held]
        for _ in range(len(held)-1):g['blank']-=1;g['hand'][p].append(g['blank'])
        collect(g,p,first+held);yield from cup(g,p);event(g,'폭탄',p,flight=True);steal(g,p)
    elif c>=0:
        picked=yield from match(g,p,c,first);g['floor'].append(c);event(g,'slap',p,ids=[c],source='hand',hand_index=hand_index)
    d=draw(g,p)
    if d is not None:
        other=[x for x in g['floor'] if month(x)==month(d)];g['floor'].append(d);event(g,'slap',p,ids=[d],source='deck')
        if not bomb and c>=0 and month(d)==month(c):
            if len(first)==1:
                if g['hand'][p]:key='뻑';g['ppukOwner'][month(c)]=p;g['ppuks'][p]+=1
                else:take=first+[c,d]
            elif len(first)==0:take=[c,d];key='쪽';steals=1
            elif len(first)==2:take=first+[c,d];key='따닥';steals=1
        else:
            if not bomb and c>=0 and first:take=[c]+picked
            m=yield from match(g,p,d,other)
            if m:take.extend([d]+m)
            for mon in set(([month(c)] if len(first)==3 and not bomb else [])+([month(d)] if len(other)==3 else [])):
                own=g['ppukOwner'].pop(mon,None)==p;steals+=2 if own else 1;key='자뻑' if own else '뻑 먹기'
            if not bomb and c>=0 and first and d in take:g['matches'][p]+=1
    elif not bomb and c>=0 and first:take=[c]+picked
    if take:collect(g,p,take);yield from cup(g,p)
    for _ in range(steals):steal(g,p)
    if not g['floor'] and (take or bomb) and g['deck']:event(g,'싹쓸이',p);steal(g,p)
    check_mission(g,p);check_mission(g,1-p)
    check_achievements(g,p)
    if special_turn(g,p,key,len(g['cap'][p])>cap_before):return
    now=score(g,p)
    if now['total']>=7 and now['base']>g['lastGo'][p]:
        go=(yield dict(type='go',choices=[True,False],points=now['total'],settlement=settlement(g,p))) if g['hand'][p] and any(g['hand']) else False
        if go:g['go'][p]+=1;g['lastGo'][p]=now['base'];event(g,'고',p,count=g['go'][p])
        else:event(g,'스톱',p);finish(g,p);return
    end_turn(g,p)

def opening(g):
    p=g['first'];g['turn']=p
    for c in g.pop('initialBonus'):bonus(g,p,c,True)
    four=lambda cs:[m for m in range(1,13) if sum(month(c)==m for c in cs)==4]
    a,b=map(four,g['hand'])
    if four(g['floor']) or a and b:finish(g,None);return
    if a or b:
        p=0 if a else 1;g['turn']=p;event(g,'총통',p)
        if (yield dict(type='chongtong',choices=[True,False],cards=[c for c in g['hand'][p] if month(c)==(a or b)[0]])):
            g['chongtong']=p;finish(g,p);return
    g['turn']=g['first'];g['phase']='play';g['due']=time.monotonic()+.65/g.get('speed',1);event(g,'미션 등장',g['first']);check_mission(g,g['first'])

def advance(g,choice=None,new=False):
    gen=g['gen']
    try:
        pending=next(gen) if new else gen.send(choice);g['pending']=pending;g['phase']='choice';g['due']=time.monotonic()+.6/g.get('speed',1)
    except StopIteration:
        g['gen']=None;g['pending']=None
    g['seq']+=1

def deal(g,first,mult=1):
    d=list(range(50));random.shuffle(d);floor=[];bs=[]
    while len(floor)<8:
        c=d.pop();(bs if c>=48 else floor).append(c)
    g.update(phase='play',round_id=secrets.token_hex(16),round=g.get('round',0)+1,first=first,turn=first,floor=floor,hand=[d[:10],d[10:20]],deck=d[20:],cap=[[],[]],go=[0,0],lastGo=[-1,-1],cup=False,cupDecided=False,mission=mission(),missionDone=[False,False],achievementSeen=[set(),set()],missionFirst=None,matches=[0,0],ppuks=[0,0],ppukStreak=[0,0],emptyStreak=[0,0],turnCount=[0,0],specialPaid=[0,0],specialWin=None,shaken=[0,0],bombs=[0,0],shakenMonths=[[],[]],acceptedShakeMonths=[[],[]],overlapBombs=[0,0],ppukOwner={},blank=-100,chongtong=None,drawMultiplier=mult,winner=None,result=None,pending=None,initialBonus=bs,ready=[],due=time.monotonic()+.7)
    event(g,'deal',first);g['gen']=opening(g);advance(g,new=True)

def new_pick(g):
    g.update(phase='pick',pool=random.sample(range(48),5),picks=[None,None],reveal=None);g['seq']+=1

def choose_first(g,p,index):
    assert g['phase']=='pick' and g['picks'][p] is None and type(index) is int and 0<=index<5 and index!=g['picks'][1-p]
    g['picks'][p]=index
    if g['ai'] and p==0:g['picks'][1]=random.choice([i for i in range(5) if i!=index])
    if None not in g['picks']:
        cards=[g['pool'][i] for i in g['picks']];a,b=map(month,cards);first=None if a==b else int(b>a)
        g.update(phase='reveal',reveal=dict(cards=cards,picks=g['picks'][:],first=first),due=time.monotonic()+1.05)
    g['seq']+=1

def bot_step(g):
    if g['phase']=='reveal' and time.monotonic()>=g['due']:
        first=g['reveal']['first'];new_pick(g) if first is None else deal(g,first);return
    if not g['ai'] or g.get('turn')!=1 or time.monotonic()<g.get('due',0):return
    level=g['level']
    if g['phase']=='choice':
        q=g['pending'];t=q['type'];choices=q['choices']
        if t=='match':v=max(choices,key=lambda c: {'G':4.4,'A':2.8,'R':2.1,'P':pi(c)*1.65}[kind(g,c)])
        elif t=='bomb':v=level>0
        elif t=='shake':v=level>1
        elif t=='cup':v=score(g,1)['p']>=7
        elif t=='go':v=score(g,0)['total']<5 and len(g['hand'][1])>=2 and random.random()<[.12,.23,.38,.51,.64][level]
        else:v=True
        advance(g,v)
    elif g['phase']=='play':
        def val(c):
            if c>=48:return 100+c
            if c<0:return -.5
            ms=[x for x in g['floor'] if month(x)==month(c)];v=lambda x:{'G':4.4,'A':2.8,'R':2.1,'P':pi(x)*1.65}[kind(g,x)]
            return (v(c)+max(map(v,ms))+len(ms) if ms else -.9-v(c)*.24)+(random.random()-.5)*[9,3,1.6,.7,.15][level]
        c=max(g['hand'][1],key=val);g['gen']=turn(g,1,c);advance(g,new=True)

def snapshot(g,p):
    out={k:g[k] for k in ('phase','names','money','ai','level','stake','minimum','seq','events','ready','skins','costumes','effects','backgrounds') if k in g};out['me']=p
    for k in ('round_id','round','first','turn','floor','cap','go','lastGo','cup','mission','missionDone','missionFirst','matches','ppuks','ppukStreak','emptyStreak','turnCount','specialPaid','specialWin','shakenMonths','shaken','bombs','drawMultiplier','winner','result','chongtong'):
        if k in g:out[k]=g[k]
    if g['phase']=='pick':out.update(picks=g['picks'],picked=g['picks'][p] is not None)
    if g['phase']=='reveal':out['reveal']=g['reveal']
    if 'hand' in g:out.update(hand=g['hand'][p],otherCount=len(g['hand'][1-p]),deckCount=len(g['deck']))
    if g['phase']=='choice' and g['turn']==p:out['pending']=g['pending']
    if g['accounts'][p] is not None:out['profile']=wallet(g['accounts'][p])
    return out

def active(key):
    import sys
    sd=sys.modules.get('seotda_server')
    return bool(sd and sd.active(key)) or any(key in g['accounts'] and g['phase']!='closed' and not g.get('left') for g in ROOMS.values())

def _expire_rooms():
    while True:
        time.sleep(15)
        with LOCK:
            now=time.monotonic()
            for code,g in list(ROOMS.items()):
                if now-g['seen']>=900:
                    del ROOMS[code]

threading.Thread(target=_expire_rooms,name='matgo-room-expiry',daemon=True).start()

def api(d):
    with LOCK:
        a=d.get('action','');now=time.monotonic()
        # Expire abandoned rooms; no fabricated rewards.
        for code,g in list(ROOMS.items()):
            if now-g['seen']>=900:del ROOMS[code]
        if a in ('profile','resume','recharge','create','join','solo','skin_buy','skin_equip','skin_admin','skin_effect_buy','skin_effect_equip','skin_costume_buy','skin_costume_equip','skin_wish_draw','skin_wish_fuse','skin_wish_bg_equip'):
            key=ranks31.account(d.get('account'));w=wallet(key)
            if a.startswith('skin_'):return skin_action(a,d,key)
            if a=='profile':return w
            if a=='resume':
                for code,g in ROOMS.items():
                    if key in g['accounts'] and not g['left'] and g['phase']!='closed':return dict(code=code,token=g['tokens'][g['accounts'].index(key)])
                return {}
            if a=='recharge':
                assert not active(key) and 0<=w['money']<BOTS[0][3] and w['charges']<3,'무료 충전 조건을 확인해 주세요.'
                with ranks31.db() as c:ranks31.execute(c,'UPDATE matgo_wallet SET money=money+?,charges=charges+1 WHERE id=?',(RECHARGE_AMOUNT,key))
                return wallet(key)
            assert not active(key),'이미 참가 중인 방이 있어요. 기존 방을 나가 주세요.'
            name=str(d.get('name') or '플레이어')[:20];token=secrets.token_hex(24)
            if a=='join':
                code=str(d['code']);g=ROOMS[code];assert g['phase']=='wait' and w['money']>=g['minimum'];g['accounts'].append(key);g['names'].append(name);g['tokens'].append(token);g['money'].append(w['money']);g.setdefault('skins',[-1]).append(w['equipped']);g.setdefault('costumes',[-1]).append(w['costume_equipped']);g.setdefault('effects',[-1]).append(w['effect_equipped']);g.setdefault('backgrounds',[-2]).append(w['background_equipped']);new_pick(g)
            else:
                level=d.get('level',0);assert type(level) is int and 0<=level<5
                code=str(random.randrange(100000,1000000))
                while code in ROOMS:code=str(random.randrange(100000,1000000))
                bot=BOTS[level];assert w['money']>=bot[3]
                g=ROOMS[code]=dict(phase='wait',accounts=[key],names=[name],tokens=[token],money=[w['money']],skins=[w['equipped']],costumes=[w['costume_equipped']],effects=[w['effect_equipped']],backgrounds=[w['background_equipped']],ai=a=='solo',level=level,stake=bot[2],minimum=bot[3],seq=0,events=[],ready=[],seen=now,left=False)
                if g['ai']:g['accounts'].append(None);g['names'].append(bot[0]+' AI');g['tokens'].append(None);g['money'].append(bot[1]);g['skins'].append(-1);g['costumes'].append(-1);g['effects'].append(-1);g['backgrounds'].append(-2);new_pick(g)
            g['seen']=now;return dict(code=code,token=token)
        g=ROOMS.get(str(d.get('code')));assert g and isinstance(d.get('token'),str) and d['token'] in g['tokens'],'방 연결이 만료됐어요.'
        p=g['tokens'].index(d['token'])
        if g['ai'] and p==0 and d.get('ai_speed') in (.5,1,1.5,2):g['speed']=d['ai_speed']
        if a=='leave':
            if g['phase'] in ('play','choice'):finish(g,1-p,True)
            elif g['phase'] in ('wait','pick','reveal'):g['phase']='closed'
            g['left']=True;event(g,'left',p);return {'ok':True}
        if a=='state':bot_step(g)
        elif a=='pick':choose_first(g,p,d['index'])
        elif a=='play':
            assert g['phase']=='play' and g['turn']==p and type(d['id']) is int and d['id'] in g['hand'][p] and d.get('round_id')==g['round_id']
            g['gen']=turn(g,p,d['id']);advance(g,new=True)
        elif a=='choice':
            assert g['phase']=='choice' and g['turn']==p and d.get('seq')==g['seq']
            v=d['value'];assert any(type(v)==type(x) and v==x for x in g['pending']['choices']);advance(g,v)
        elif a=='rematch':
            assert g['phase']=='over' and not g['left'] and g['money'][p]>=g['minimum'] and (g['money'][1-p]>0 if g['ai'] else g['money'][1-p]>=g['minimum']);g['ready']=list(set(g['ready']+[p]));g['seq']+=1
            if g['ai'] or len(g['ready'])==2:deal(g,g['winner'] if g['winner'] is not None else g['first'],min(8,g['drawMultiplier']*2) if g['winner'] is None else 1)
        elif a=='reaction':
            assert g['phase'] in ('play','choice') and type(d['index']) is int and 0<=d['index']<11
            last=g.setdefault('reaction_at',[-100,-100]);assert now-last[p]>=3;last[p]=now;event(g,'reaction',p,index=d['index'])
        else:raise ValueError('알 수 없는 요청')
        if a!='state':g['seen']=now
        out=snapshot(g,p);out['left']=g['left'];return copy.deepcopy(out)
