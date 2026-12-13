import random,secrets,time
import dvranks as ranks
rooms={}
levels=['easy','normal','hard','expert','master']
def hand(g,p):
 return [next(t for t in g['tiles'] if t['id']==i) for i in g['orders'][p]]
def legal_positions(g,p,t):
 h=hand(g,p)
 if t['n']==12:return list(range(len(h)+1))
 key=(t['n'],t['c'])
 return [i for i in range(len(h)+1) if all(x['n']==12 or (x['n'],x['c'])<key for x in h[:i]) and all(x['n']==12 or (x['n'],x['c'])>key for x in h[i:])]
def insert(g,p,t,pos=None):
 options=legal_positions(g,p,t);assert options
 if pos is None:pos=random.choice(options)
 assert type(pos)==int and pos in options
 t['owner']=p;g['orders'][p].insert(pos,t['id'])
def initial_count(g,p):return len(hand(g,p))+len(g['initial_jokers'][p])
def advance_select(g):
 for p in (0,1):
  if initial_count(g,p)==4 and g['initial_jokers'][p] and g['pending'][p] is None:g['pending'][p]=g['initial_jokers'][p][0]
 if all(len(hand(g,k))==4 for k in (0,1)) and not any(x is not None for x in g['pending']):g.update(phase='prepare',turn=random.randrange(2),due=time.monotonic()+5)


def remaining(g):return [t for t in g['tiles'] if t['owner']==-1]
def start(g):
 g.update(tiles=[dict(id=i,n=i%13,c=i//13,owner=-1,open=False) for i in range(26)],phase='select',turn=0,newId=None,log=[],combo=0,round_id=secrets.token_hex(16),winner=-1,due=time.monotonic()+1,emotes=[],seq=0)
 g['scan']=None;g['orders']=[[],[]];g['pending']=[None,None];g['initial_jokers']=[[],[]];g['rematch']=[];g['reaction374']=[];g['reaction_seq374']=0;g['reaction_at374']=[-100,-100]
 random.shuffle(g['tiles'])
 for i,t in enumerate(g['tiles']):t['id']=i
 if g.get('ai'): 
  for t in random.sample(g['tiles'],4):insert(g,1,t)

def turn(g):
 g.update(phase='draw' if remaining(g) else 'guess',newId=None,combo=0,due=time.monotonic()+1.5)
def finish(g,p):
 g.update(phase='over',winner=p,scan=None);ranks.award(g);g['profiles']=ranks.profiles(g['accounts'],g.get('ai'))
def move(g,p,a,d):
 if a=='rematch':
  assert g['phase']=='over'
  if p not in g['rematch']:g['rematch'].append(p)
  if g.get('ai') or len(g['rematch'])==2:
   if g.get('promotion') and not ranks.eligible(ranks.profile(g['accounts'][0]),g['promotion'],g.get('ai')):g['promotion']=0
   g['profiles']=ranks.profiles(g['accounts'],g.get('ai'));start(g)
  return
 if a=='emote':
  i=d['emote'];assert type(i)==int and 0<=i<11
  now=time.monotonic();last=g.setdefault('emote_at',[-100,-100]);assert now-last[p]>=3;last[p]=now;g['seq']+=1;g['emotes']=(g['emotes']+[dict(id=g['seq'],actor=p,emote=i)])[-10:];return
 if a=='quit':
  if g['phase']=='wait':g['phase']='closed'
  elif g['phase'] not in ('over','closed'):finish(g,1-p)
  return
 if a=='place':
  pending=g['pending'][p];assert pending is not None and g['phase'] in ('select','placing')
  t=next(t for t in g['tiles'] if t['id']==pending);insert(g,p,t,d['pos']);g['pending'][p]=None
  if g['phase']=='select':g['initial_jokers'][p].remove(pending);advance_select(g)
  else:g.update(phase='placing',due=max(g['due'],time.monotonic()+.35))
  return
 if a=='tile' and g['phase']=='select':
  t=next(t for t in remaining(g) if t['id']==d['id']);assert initial_count(g,p)<4 and g['pending'][p] is None
  if t['n']==12:t['owner']=-2;g['initial_jokers'][p].append(t['id'])
  else:insert(g,p,t)
  advance_select(g)
  return
 assert g['turn']==p and g['phase'] not in ('wait','over','closed') and time.monotonic()>=g['due']
 if a=='tile':
  assert g['phase']=='draw';t=next(t for t in remaining(g) if t['id']==d['id']);g.update(newId=t['id'],phase='placing',due=time.monotonic()+5)
  if (t['n']==12 or len(legal_positions(g,p,t))>1) and not (g.get('ai') and p==1):t['owner']=-2;g['pending'][p]=t['id']
  else:insert(g,p,t)
 elif a=='guess':
  assert g['phase']=='guess';t=next(t for t in hand(g,1-p) if t['id']==d['id']);n=d['n'];assert not t['open'] and type(n)==int and 0<=n<=12
  # Only the committed target and actor are public. Answer and result stay private until reveal.
  g['scan']=dict(actor=p,id=t['id'],n=n,seq=len(g['log'])+1,effect=g['profiles'][p].get('effect',0));g.update(phase='scanning',due=time.monotonic()+2.2)
 elif a=='again':assert g['phase']=='continue';g['phase']='guess'
 elif a=='end':assert g['phase']=='continue';g['turn']=1-p;turn(g)
 else:raise ValueError()
def result_duration377(ok,k):
 return 3.2 if not ok or k<=1 else 3.45 if k==2 else 3.65 if k==3 else 4.0
def resolve_scan(g):
 scan=g['scan'];p=scan['actor'];t=next(t for t in hand(g,1-p) if t['id']==scan['id']);n=scan['n'];ok=t['n']==n;g['scan']=None
 g['log'].append(dict(actor=p,c=t['c'],id=t['id'],n=n,ok=ok,seq=scan['seq'],effect=scan['effect']));g['due']=time.monotonic()+result_duration377(ok,g['combo']+1 if ok else 0)
 if ok:
  t['open']=True;g['combo']+=1
  if all(x['open'] for x in hand(g,1-p)):finish(g,p)
  else:g['phase']='continue'
 else:
  own=next((x for x in hand(g,p) if x['id']==g['newId'] and not x['open']),None) or next((x for x in hand(g,p) if not x['open']),None)
  if own:own['open']=True
  if all(x['open'] for x in hand(g,p)):finish(g,1-p)
  else:g['phase']='pause'
def tick(g):
 if time.monotonic()<g.get('due',0):return
 if g['phase']=='scanning':resolve_scan(g);return
 if g['phase']=='prepare':turn(g);return
 if g['phase']=='placing':
  if any(x is not None for x in g['pending']):return
  g['phase']='guess'
  return
 if g['phase']=='pause':g['turn']=1-g['turn'];turn(g);return
 if not g.get('ai') or g['turn']!=1:return
 if g['phase']=='draw':move(g,1,'tile',{'id':random.choice(remaining(g))['id']})
 elif g['phase']=='continue':move(g,1,'again' if random.random()<[.15,.25,.35,.48,.58][levels.index(g['ai'])] else 'end',{})
 elif g['phase']=='guess':
  h=hand(g,0);known=hand(g,1)+[x for x in h if x['open']];level=levels.index(g['ai']);choices=[]
  for i,t in enumerate(h):
   if t['open']:continue
   ns=list(range(13))
   if level>=1:ns=[n for n in ns if not any(x['c']==t['c'] and x['n']==n for x in known)] or ns
   if level>=2:
    ns=[n for n in ns if n==12 or (all((x['n'],x['c'])<(n,t['c']) for x in h[:i] if x['open'] and x['n']!=12) and all((x['n'],x['c'])>(n,t['c']) for x in h[i+1:] if x['open'] and x['n']!=12))] or ns
   if level>=3:ns=[n for n in ns if not any(r['actor']==1 and r['id']==t['id'] and not r['ok'] and r['n']==n for r in g['log'])] or ns
   choices.append((t,ns))
  t,ns=min(choices,key=lambda x:len(x[1])) if level>=3 and random.random()<(.68 if level==3 else .88) else random.choice(choices)
  move(g,1,'guess',{'id':t['id'],'n':random.choice(ns)})
def api(d):
 a=d['action'][3:]
 if a=='test_rank':
  key=ranks.account(d.get('account'));assert not any(key in r['accounts'] and r['phase'] not in ('wait','over') for r in rooms.values());return ranks.test_rank(d.get('account'),d.get('pin'),d.get('delta'))
 if a in ('profile','effect'):
  k=ranks.account(d['account']);return ranks.profile(k) if a=='profile' else ranks.select(k,d['effect'])
 if a in ('create','solo','join'):
  k=ranks.account(d['account']);name=str(d.get('name') or '탐정')[:20];token=secrets.token_hex(16)
  if a=='join':
   code=d['code'];g=rooms[code];
   if time.monotonic()-g['seen']>=900:rooms.pop(code,None);raise LookupError('room')
   assert g['phase']=='wait' and k not in g['accounts'];g['accounts'].append(k);g['names'].append(name);g['tokens'].append(token);g['profiles'].append(ranks.profile(k));start(g);g['seen']=time.monotonic()
  else:
   for c in list(rooms):
    if time.monotonic()-rooms[c]['seen']>=900:del rooms[c]
   code=str(random.randrange(100000,1000000))
   while code in rooms:code=str(random.randrange(100000,1000000))
   g=rooms[code]=dict(accounts=[k],names=[name],tokens=[token],profiles=[ranks.profile(k)],phase='wait',seen=time.monotonic())
   if a=='solo':
    g['ai']=d.get('difficulty','normal');assert g['ai'] in levels;g['promotion']=d.get('promotion',0);assert type(g['promotion']) is int and (not g['promotion'] or ranks.eligible(ranks.profile(k),g['promotion'],g['ai']));g['accounts'].append(None);g['names'].append('AI');g['tokens'].append(secrets.token_hex(16));g['profiles'].append(ranks.profile(None,g['ai']));start(g)
  return dict(code=code,token=token)
 g=rooms.get(d['code'])
 if not g or d.get('token') not in g['tokens']:raise LookupError('room')
 if time.monotonic()-g['seen']>=900:rooms.pop(d['code'],None);raise LookupError('room')
 p=g['tokens'].index(d['token'])
 if a in ('reaction_send','reaction_state'):
  from reactions374 import reaction
  result=reaction(g,p,a=='reaction_send',d)
  if a=='reaction_send':g['seen']=time.monotonic()
  return result
 if a!='state':
  if 'expected_round' in d:
   assert d['expected_round']==g.get('round_id') and d.get('expected_phase')==g['phase'] and d.get('expected_turn')==g.get('turn') and d.get('expected_log')==len(g.get('log',[])) and d.get('expected_pending')==g.get('pending',[None,None])[p]
  move(g,p,a,d);g['seen']=time.monotonic()
 if g['phase']=='closed':
  rooms.pop(d['code'],None);return dict(phase='closed',me=p)
 if g['phase']!='wait':tick(g)
 out={k:g[k] for k in ('phase','names','profiles')};out['me']=p
 if g['phase']!='wait':
  out.update({k:g[k] for k in ('turn','newId','log','combo','winner','emotes')});out['pending']=g['pending'][p];out['initialHeld']=g['initial_jokers'][p][:];out['round_id']=g['round_id'];out['rematch']=g['rematch'][:];out['tiles']=[dict(t,owner=-2 if t['owner']==-2 else t['owner'],n=t['n'] if t['owner']==p or t['open'] else None) for t in g['tiles']];out['order']=[[t['id'] for t in hand(g,k)] for k in (0,1)];out['ready']=time.monotonic()>=g['due'];
  if g['pending'][p] is not None:
   pending=next(t for t in g['tiles'] if t['id']==g['pending'][p]);out['pendingCard']={k:pending[k] for k in ('id','n','c')};out['pendingPositions']=legal_positions(g,p,pending)
  if g['phase']=='scanning' and g['scan']:
   out['scan']={k:g['scan'][k] for k in ('actor','id','seq','effect')}
  if g['phase'] in ('placing','prepare'):out['placement_ms']=max(0,round((g['due']-time.monotonic())*1000))
  if g['phase']=='select':
   reserved=set(g['initial_jokers'][1-p]);opponent=set(g['orders'][1-p])|reserved
   out['order'][1-p]=sorted(opponent)
   out['tiles']=[dict(t,owner=1-p,n=None) if t['id'] in opponent else t for t in out['tiles']]
  if g['phase']=='placing' and p!=g['turn']:
   out['order'][g['turn']]=[i for i in out['order'][g['turn']] if i!=g['newId']]
   out['tiles']=[dict(t,owner=-2) if t['id']==g['newId'] else t for t in out['tiles']]
 if a=='state' and 'round_id' in out:
  import hashlib,json
  stable={k:v for k,v in out.items() if k!='placement_ms'}
  rev=hashlib.blake2s(json.dumps(stable,sort_keys=True,separators=(',',':')).encode(),digest_size=10).hexdigest()
  if d.get('known_rev')==rev:return dict(unchanged=True,revision374=rev)
  out['revision374']=rev
 return out
