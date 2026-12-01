import random,secrets,time
import dvranks as ranks
rooms={}
levels=['easy','normal','hard','expert','master']
def hand(g,p):
 return [next(t for t in g['tiles'] if t['id']==i) for i in g['orders'][p]]
def insert(g,p,t,pos=None):
 h=hand(g,p);order=g['orders'][p]
 if t['n']==12:
  if pos is None:pos=random.randrange(len(h)+1)
  assert type(pos)==int and 0<=pos<=len(h)
 else:
  pos=next((i for i,x in enumerate(h) if x['n']!=12 and (x['n'],x['c'])>(t['n'],t['c'])),len(h))
 t['owner']=p;order.insert(pos,t['id'])
def advance_select(g):
 if all(len(hand(g,k))==4 for k in (0,1)) and not any(x is not None for x in g['pending']):g['turn']=random.randrange(2);turn(g)

def remaining(g):return [t for t in g['tiles'] if t['owner']==-1]
def start(g):
 g.update(tiles=[dict(id=i,n=i%13,c=i//13,owner=-1,open=False) for i in range(26)],phase='select',turn=0,newId=None,log=[],combo=0,round_id=secrets.token_hex(16),winner=-1,due=time.monotonic()+1,emotes=[],seq=0)
 g['orders']=[[],[]];g['pending']=[None,None];g['rematch']=[]
 random.shuffle(g['tiles'])
 for i,t in enumerate(g['tiles']):t['id']=i
 if g.get('ai'): 
  for t in random.sample(g['tiles'],4):insert(g,1,t)

def turn(g):
 g.update(phase='draw' if remaining(g) else 'guess',newId=None,combo=0,due=time.monotonic()+1.5)
def finish(g,p):
 g.update(phase='over',winner=p);ranks.award(g)
def move(g,p,a,d):
 if a=='rematch':
  assert g['phase']=='over'
  if p not in g['rematch']:g['rematch'].append(p)
  if g.get('ai') or len(g['rematch'])==2:
   g['promotion']=0;g['profiles']=[ranks.profile(k) for k in g['accounts']];start(g)
  return
 if a=='emote':
  i=d['emote'];assert type(i)==int and 0<=i<10
  now=time.monotonic();last=g.setdefault('emote_at',[-100,-100]);assert now-last[p]>=3;last[p]=now;g['seq']+=1;g['emotes']=(g['emotes']+[dict(id=g['seq'],actor=p,emote=i)])[-10:];return
 if a=='quit':
  if g['phase'] not in ('wait','over'):finish(g,1-p)
  return
 if a=='place':
  pending=g['pending'][p];assert pending is not None
  t=next(t for t in g['tiles'] if t['id']==pending);insert(g,p,t,d['pos']);g['pending'][p]=None
  if g['phase']=='select':advance_select(g)
  else:g.update(phase='placing')
  return
 if a=='tile' and g['phase']=='select':
  t=next(t for t in remaining(g) if t['id']==d['id']);assert len(hand(g,p))<4 and g['pending'][p] is None
  if t['n']==12:t['owner']=-2;g['pending'][p]=t['id']
  else:insert(g,p,t);advance_select(g)
  return
 assert g['turn']==p and g['phase'] not in ('wait','over') and time.monotonic()>=g['due']
 if a=='tile':
  assert g['phase']=='draw';t=next(t for t in remaining(g) if t['id']==d['id']);g.update(newId=t['id'],phase='placing',due=time.monotonic()+5)
  if t['n']==12 and not (g.get('ai') and p==1):t['owner']=-2;g['pending'][p]=t['id']
  else:insert(g,p,t)
 elif a=='guess':
  assert g['phase']=='guess';t=next(t for t in hand(g,1-p) if t['id']==d['id']);n=d['n'];assert not t['open'] and type(n)==int and 0<=n<=12;ok=t['n']==n;g['log'].append(dict(actor=p,c=t['c'],id=t['id'],n=n,ok=ok));g['due']=time.monotonic()+3.4
  if ok:
   t['open']=True;g['combo']+=1
   if all(x['open'] for x in hand(g,1-p)):finish(g,p)
   else:g['phase']='continue'
  else:
   own=next((x for x in hand(g,p) if x['id']==g['newId'] and not x['open']),None) or next((x for x in hand(g,p) if not x['open']),None)
   if own:own['open']=True
   if all(x['open'] for x in hand(g,p)):finish(g,1-p)
   else:g['phase']='pause'
 elif a=='again':assert g['phase']=='continue';g['phase']='guess'
 elif a=='end':assert g['phase']=='continue';g['turn']=1-p;turn(g)
 else:raise ValueError()
def tick(g):
 if time.monotonic()<g.get('due',0):return
 if g['phase']=='placing':
  for p,pending in enumerate(g['pending']):
   if pending is not None:
    insert(g,p,next(t for t in g['tiles'] if t['id']==pending));g['pending'][p]=None
  g['phase']='guess'
  return
 if g['phase']=='pause':g['turn']=1-g['turn'];turn(g);return
 if not g.get('ai') or g['turn']!=1:return
 if g['phase']=='draw':move(g,1,'tile',{'id':random.choice(remaining(g))['id']})
 elif g['phase']=='continue':move(g,1,'again' if random.random()<.3 else 'end',{})
 elif g['phase']=='guess':
  h=hand(g,0);t=random.choice([x for x in h if not x['open']]);i=h.index(t);known=hand(g,1)+[x for x in h if x['open']];ns=list(range(13))
  if g['ai']!='easy':
   ns=[n for n in ns if not any(x['c']==t['c'] and x['n']==n for x in known) and (n==12 or (all((x['n'],x['c'])<(n,t['c']) for x in h[:i] if x['open'] and x['n']!=12) and all((x['n'],x['c'])>(n,t['c']) for x in h[i+1:] if x['open'] and x['n']!=12)))] or ns
  move(g,1,'guess',{'id':t['id'],'n':random.choice(ns)})
def api(d):
 a=d['action'][3:]
 if a=='test_rank':return ranks.test_rank(d.get('account'),d.get('pin'),d.get('delta'))
 if a in ('profile','effect'):
  k=ranks.account(d['account']);return ranks.profile(k) if a=='profile' else ranks.select(k,d['effect'])
 if a in ('create','solo','join'):
  k=ranks.account(d['account']);name=str(d.get('name') or '탐정')[:20];token=secrets.token_hex(16)
  if a=='join':
   code=d['code'];g=rooms[code];assert g['phase']=='wait' and k not in g['accounts'];g['accounts'].append(k);g['names'].append(name);g['tokens'].append(token);g['profiles'].append(ranks.profile(k));start(g)
  else:
   for c in list(rooms):
    if time.monotonic()-rooms[c]['seen']>7200:del rooms[c]
   code=str(random.randrange(100000,1000000))
   while code in rooms:code=str(random.randrange(100000,1000000))
   g=rooms[code]=dict(accounts=[k],names=[name],tokens=[token],profiles=[ranks.profile(k)],phase='wait',seen=time.monotonic())
   if a=='solo':
    g['ai']=d.get('difficulty','normal');assert g['ai'] in levels;g['promotion']=int(d.get('promotion',0));g['accounts'].append(None);g['names'].append('AI');g['tokens'].append(secrets.token_hex(16));g['profiles'].append(ranks.profile(None));start(g)
  return dict(code=code,token=token)
 g=rooms[d['code']];p=g['tokens'].index(d['token']);g['seen']=time.monotonic()
 if a!='state':move(g,p,a,d)
 if g['phase']!='wait':tick(g)
 out={k:g[k] for k in ('phase','names','profiles')};out['me']=p
 if g['phase']!='wait':
  out.update({k:g[k] for k in ('turn','newId','log','combo','winner','emotes')});out['pending']=g['pending'][p];out['round_id']=g['round_id'];out['rematch']=g['rematch'][:];out['tiles']=[dict(t,owner=-2 if t['owner']==-2 else t['owner'],n=t['n'] if t['owner']==p or t['open'] else None) for t in g['tiles']];out['order']=[[t['id'] for t in hand(g,k)] for k in (0,1)];out['ready']=time.monotonic()>=g['due'];
  if g['phase']=='placing':out['placement_ms']=max(0,round((g['due']-time.monotonic())*1000))
  if g['phase']=='placing' and p!=g['turn']:
   out['order'][g['turn']]=[i for i in out['order'][g['turn']] if i!=g['newId']]
   out['tiles']=[dict(t,owner=-2) if t['id']==g['newId'] else t for t in out['tiles']]
 return out
