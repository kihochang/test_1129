from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import json,random,secrets,threading,os,time,math
from io import BytesIO
from functools import lru_cache
import ranks31
import dvserver
import wall_go_server as wg382
import splendor_server
import matgo_server
import seotda_server
os.chdir(os.path.dirname(__file__))
rooms={}; lock=threading.Lock(); counts=[13,11,9,7,5]; targets=[7,6,5,4,3]
def draw(g):
 if not g['deck']: g['deck'],g['discard']=g['discard'],[];random.shuffle(g['deck'])
 return g['deck'].pop() if g['deck'] else None
def start(g):
 g.pop('profile_cache374',None);g.pop('rank_before',None);g.pop('rank_after',None);g.pop('forfeit',None);g.pop('draw_reason',None)
 g.update(deck=[[c,n] for c,k in enumerate(counts) for n in range(1,k+1)],discard=[],bag=[c for c,k in enumerate(counts) for _ in range(k)],tiles=[],turn=random.randrange(2),cups=[-1]*5,cup_order=[[],[]],stock=[[0]*5 for _ in range(2)],winner=-1,phase='play',exchanged=False,log='비행 시작!',ready=[],events=[],seq=0,skin=random.randrange(6),scene=random.randrange(6),round_id=secrets.token_hex(8),visual_until=0,reaction374=[],reaction_seq374=0,reaction_at374=[-100,-100],left=[],trade_owner=-1)
 random.shuffle(g['deck']);random.shuffle(g['bag']);g['hands']=[[draw(g) for _ in range(8)] for _ in range(2)]
 for i in range(4):
  g['tiles'].append(dict(n=i+1,high=bool(i%2),cubes=[],sides=[[],[]]))
 refill_fields396(g)

def refill_fields396(g,preferred=None):
 # Reserve enough cards for BOTH sides of every active field. Keep rejected
 # gems in the bag; retry empty fields after each completed field.
 remaining=[n//2 for n in counts]
 for t in g['tiles']:
  for c in t['cubes']:remaining[c]-=1
 order=list(range(len(g['tiles'])))
 if preferred is not None:order.remove(preferred);order.insert(0,preferred)
 for i in order:
  t=g['tiles'][i]
  if t['cubes'] or len(g['bag'])<t['n']:continue
  capacity=remaining[:];chosen=[]
  for j in range(len(g['bag'])-1,-1,-1):
   c=g['bag'][j]
   if capacity[c]>0:
    chosen.append(j);capacity[c]-=1
    if len(chosen)==t['n']:break
  if len(chosen)!=t['n']:continue
  t['cubes']=[g['bag'].pop(j) for j in chosen]
  remaining=capacity

def field_can_finish396(g):
 # A first field can finish only with cards not locked on other fields.
 # Count both hands and recyclable deck/discard, not just the current hand.
 free=[0]*len(counts)
 for pile in (g['deck'],g['discard'],*g['hands']):
  for c in pile:free[c[0]]+=1
 for t in g['tiles']:
  if not t['cubes']:continue
  missing=[2*t['cubes'].count(c)-sum(x[0]==c for side in t['sides'] for x in side) for c in range(len(counts))]
  if all(0<=need<=available for need,available in zip(missing,free)):return True
 return False
def legal(t,s,c):return t['cubes'].count(c[0])>sum(x[0]==c[0] for x in t['sides'][s])
def can(g,p):return any(legal(t,s,c) for t in g['tiles'] for s in range(2) for c in g['hands'][p])
def claim(g,p,c,trade):
 a=g['stock'][p];need=max(0,targets[c]-a[c]);assert g['cups'][c]<0 and len(trade)==5 and all(type(x)==int and x>=0 for x in trade) and sum(trade)==need
 assert all(not n or (g['cups'][i]>=0 and a[i]>=3*n) for i,n in enumerate(trade))
 for i,n in enumerate(trade):a[i]-=3*n
 a[c]-=targets[c]-need;g['cups'][c]=p;order=g.setdefault('cup_order',[[],[]]);slot=len(order[p]);order[p].append(c);event(g,'cup',actor=p,color=c,slot=slot)
 if g['cups'].count(p)>=3:g['winner']=p;g['phase']='over'
def auto(g,p):
 for c in range(5):
  if g['cups'][c]<0 and g['stock'][p][c]>=targets[c]:claim(g,p,c,[0]*5)
  if g['winner']>=0:return
def event(g,kind,**data):
 
 if kind=='play':
  sp=speed378(g.get('ai_speed',1)) if g.get('ai') else 1.0
  ordinary=data.get('actor')==data.get('side')
  g['visual_until']=time.monotonic()+(max(1.25,2.4/sp) if ordinary else 2.4)
  data['speed378']=sp if ordinary and data.get('actor')==1 and g.get('ai') else 1.0
 if kind=='reward':g['visual_until']=time.monotonic()+8.5
 g['seq']+=1;g['events'].append(dict(id=g['seq'],kind=kind,**data));g['events']=g['events'][-30:]
def move(g,p,a,d):
 if a=='play':
  assert g['phase']=='play';assert type(d['tile']) is int and 0<=d['tile']<len(g['tiles']);assert type(d['card']) is int and 0<=d['card']<len(g['hands'][p]);t=g['tiles'][d['tile']];s=d['side'];assert type(s) is int and s in (0,1);c=g['hands'][p][d['card']];assert legal(t,s,c);g['hands'][p].remove(c);t['sides'][s].append(c);g['log']=g['names'][p]+' 카드 배치';g['turn']=1-p;g['exchanged']=False;event(g,'play',actor=p,tile=d['tile'],side=s,card=c,effect=ranks31.profile(g['accounts'][p],g.get('ai'))['effect'])
  if all(len(x)==t['n'] for x in t['sides']):
   v=[sum(c[1] for c in x) for x in t['sides']];w=p if v[0]==v[1] else int((v[1]>v[0])==t['high']);
   event(g,'reward',actor=w,tile=d['tile'],gems=t['cubes'][:],sums=v,sides=[x[:] for x in t['sides']])
   for c in t['cubes']:g['stock'][w][c]+=1
   g['discard']+=t['sides'][0]+t['sides'][1];t['sides']=[[],[]];t['high']=not t['high'];t['cubes']=[];refill_fields396(g,d['tile']);g['log']=g['names'][w]+' 비행 승리!';g['phase']='claim';g['turn']=w;g['priority']=w;g['resume_turn']=1-w;g['passes']=0;g['trade_owner']=w;auto(g,w)
  c=draw(g)
  if c:g['hands'][p].append(c)
 elif a=='exchange':
  assert g['phase']=='play' and not can(g,p) and not g['exchanged'];assert isinstance(d['ids'],list) and all(type(i) is int for i in d['ids']);ids=sorted(set(d['ids']),reverse=True);assert 1<=len(ids)<=4 and all(0<=i<len(g['hands'][p]) for i in ids);event(g,'exchange',actor=p,hand=[c[:] for c in g['hands'][p]],ids=ids);g['visual_until']=time.monotonic()+8.9;g['discard'] += [g['hands'][p].pop(i) for i in ids];g['hands'][p]+=[c for _ in ids if (c:=draw(g))];g['exchanged']=True
 elif a=='pass':
  assert g['phase']=='play' and not can(g,p) and (g['exchanged'] or not g['hands'][p]);g['turn']=1-p;g['exchanged']=False;event(g,'pass',actor=p)
 elif a=='gem_trade':
  assert g['phase']=='claim' and g.get('trade_owner')==p and g['turn']==p
  dst=d['target'];trade=d['trade'];assert type(dst)==int and 0<=dst<5 and isinstance(trade,list) and len(trade)==5
  assert all(type(n)==int and n>=0 for n in trade) and sum(trade)>0
  assert g['cups'][dst]<0 and sum(trade)==max(0,targets[dst]-g['stock'][p][dst])
  assert all(not n or (g['cups'][i]>=0 and g['stock'][p][i]>=3*n) for i,n in enumerate(trade))
  event(g,'gem_trade',actor=p,trade=trade[:],source=next(i for i,n in enumerate(trade) if n),target=dst)
  claim(g,p,dst,trade);g['visual_until']=max(g.get('visual_until',0),time.monotonic()+3.5)
  if g['phase']=='claim':
   g['passes']=0
   if p!=g['priority']:g['turn']=g['trade_owner']=g['priority']
 elif a=='done':
  assert g['phase']=='claim' and g['turn']==p
  event(g,'claim_pass',actor=p);g['passes']=g.get('passes',0)+1
  if g['passes']>=2:
   g['phase']='play';g['turn']=g['resume_turn'];g['trade_owner']=-1
  else:g['turn']=g['trade_owner']=1-p
 else:raise ValueError()
def trade_options(g,p):
 stock=g['stock'][p];available=[n//3 if g['cups'][i]>=0 else 0 for i,n in enumerate(stock)]
 return [j for j,x in enumerate(g['cups']) if x<0 and 0<targets[j]-stock[j]<=sum(available)]
def trade_plan(g,p,dst):
 need=targets[dst]-g['stock'][p][dst];plan=[0]*5
 for i,n in enumerate(g['stock'][p]):
  if g['cups'][i]>=0:plan[i]=min(need,n//3);need-=plan[i]
 assert need==0
 return plan
def skip_claim(g):
 while g['phase']=='claim':
  p=g['turn']
  if trade_options(g,p):return
  move(g,p,'done',{})
 if g['phase']=='play' and not field_can_finish396(g):
  # No complete field is reachable even if every unplaced card is exchanged.
  # Preserve legitimate claim opportunities and never award rank for a draw.
  g['phase']='over';g['winner']=-1
  g['draw_reason']='더 이상 완성할 수 있는 경기장이 없어요.'
  g['log']=g['draw_reason']
def speed378(v):
 return float(v) if type(v) in (int,float) and v in (1,1.5,2) else 1.0
def ai_delay378(g):return 1.2/speed378(g.get('ai_speed',1))
def master_choice378(g):
 # No access to actual opponent hand, deck order or private future draws.
 unseen={color:set(range(1,n+1)) for color,n in enumerate(counts)}
 for card in g['hands'][1]+[c for field in g['tiles'] for side in field['sides'] for c in side]:unseen[card[0]].discard(card[1])
 def prize(p,t):
  v=0;owned=g['cups'].count(p)
  for color in set(t['cubes']):
   n=t['cubes'].count(color);need=max(1,targets[color]-g['stock'][p][color])
   if g['cups'][color]<0:
    v+=n*(1.6+1.6/need)+(3.6+owned*2.2 if n>=need else 0)
   else:v+=n*.32
  return v
 def probability(t,sides,hand,actor=None):
  sign=1 if t['high'] else -1
  margin=sign*(sum(x[1] for x in sides[1])-sum(x[1] for x in sides[0]));remain=t['n']*2-len(sides[0])-len(sides[1])
  if remain==0:return 1.0 if margin>0 or (margin==0 and actor==1) else 0.0
  mu=margin;var=0.0
  for k in (0,1):
   for color in set(t['cubes']):
    missing=t['cubes'].count(color)-sum(c[0]==color for c in sides[k])
    if missing<=0:continue
    known=sorted(c[1] for c in hand if c[0]==color);unknown=sorted(unseen[color]) or list(range(1,counts[color]+1));av=sum(unknown)/len(unknown);variance=sum((n-av)**2 for n in unknown)/len(unknown)
    # AI prefers small cards for low own side, large for high own side; opponent can counter.
    favorable=sorted(known,reverse=(sign*(1 if k==1 else -1)>0))
    for z in range(missing):
     expected=av
     if z<len(favorable):expected=(av+favorable[z])/2
     mu+=sign*(1 if k==1 else -1)*expected;var+=max(1.2,variance)*1.3
  return max(.015,min(.985,.5*(1+math.erf(mu/math.sqrt(2*max(1.0,var))))))
 opts=[];hand=g['hands'][1]
 for i,t in enumerate(g['tiles']):
  if not t['cubes']:continue
  before=probability(t,t['sides'],hand);winvalue=prize(1,t);losevalue=prize(0,t);weight=winvalue+losevalue
  for side in (0,1):
   for j,c in enumerate(hand):
    if not legal(t,side,c):continue
    after=[x[:] for x in t['sides']];after[side].append(c);rest=hand[:j]+hand[j+1:];prob=probability(t,after,rest,1);done=sum(map(len,after))==2*t['n'];progress=sum(map(len,after))/(2*t['n'])
    benefit=(prob-before)*weight*3.2
    # Close secure fields, avoid gifting decisive trophies and save scarce extreme cards.
    strength=(c[1]-(counts[c[0]]+1)/2)*(1 if t['high'] else -1)*(1 if side==1 else -1)
    score=benefit+(prob-.5)*weight*(.8+1.25*progress)+strength*.22
    if done:score+=(winvalue*2.4+1.8) if prob==1 else -(losevalue*2.8+2.4)
    if not done and prob>.9 and before>.9:score-=abs(strength)*.35
    if len([x for x in hand if x[0]==c[0]])==1 and before>.85 and not done:score-=.35
    opts.append((score,i,side,j))
 return max(opts) if opts else None
def evaluate(g,t,side,c,strength):
 level={'easy':0,'normal':1,'hard':2,'expert':3,'master':4}.get(g['ai'],1)
 if level<2:return strength+random.random()*3
 sums=[sum(x[1] for x in a) for a in t['sides']];sums[side]+=c[1]
 sign=1 if t['high'] else -1
 margin=(sums[1]-sums[0])*sign
 progress=sum(map(len,t['sides']))+1
 reward=sum((2 if g['cups'][x]<0 else .2)+g['stock'][1][x]/targets[x] for x in t['cubes'])
 score=strength+reward*.4+progress*.3
 if level>=3:score+=margin*progress/(2*t['n'])*.6+reward*(1 if margin>0 else -1)*progress/(2*t['n'])
 if level>=4:
  threat=sum((g['stock'][0][x]+1)/targets[x] for x in t['cubes'] if g['cups'][x]<0)
  score+=threat*(1 if margin>0 else -1)+ (reward*3 if progress==2*t['n'] and margin>0 else 0)
 return score+random.random()*(.8 if level==2 else .15)
def bot(g):
 for _ in range(12):
  if g['phase'] not in ('play','claim') or g['turn']!=1:return
  if g['phase']=='claim':
   options=trade_options(g,1)
   if options:
    dst=min(options,key=lambda j:(targets[j]-g['stock'][1][j],targets[j]));move(g,1,'gem_trade',{'trade':trade_plan(g,1,dst),'target':dst});return
   move(g,1,'done',{});continue
  if g['ai']=='master':
   choice=master_choice378(g)
   if choice:
    _,i,side,j=choice;move(g,1,'play',{'tile':i,'side':side,'card':j});return
  opts=[]
  for i,t in enumerate(g['tiles']):
   for side in range(2):
    for j,c in enumerate(g['hands'][1]):
     if legal(t,side,c):
      strength=(c[1]-7)*(1 if t['high'] else -1)*(1 if side==1 else -1)
      opts.append((evaluate(g,t,side,c,strength),i,side,j))
  if opts:
   _,i,side,j=max(opts) if g['ai']!='easy' else random.choice(opts)
   move(g,1,'play',{'tile':i,'side':side,'card':j});return
  elif not g['exchanged'] and g['hands'][1]:
   move(g,1,'exchange',{'ids':list(range(min(4,len(g['hands'][1]))))});return
  else:move(g,1,'pass',{})
def re_version355(path):
 return bool(__import__("re").search(r"[?&]v=[0-9a-f]{12}(?:&|$)",path))

@lru_cache(maxsize=1)
def matgo_page3911(path):
    """Serve the existing Matgo artwork plus the v3.9.11 JS before initialization."""
    with open(path,'rb') as source:
        page=source.read()
    with open(os.path.join(os.path.dirname(path),'matgo_v3911.js'),'rb') as source:
        patch=source.read()
    with open(os.path.join(os.path.dirname(path),'matgo_costume3925.js'),'rb') as source:
        patch+=b'\n'+source.read()
    with open(os.path.join(os.path.dirname(path),'matgo_wish3929.js'),'rb') as source:
        patch+=b'\n'+source.read()
    for relative in ('art/wish3929/effects3932.js','matgo_wish3932.js'):
        with open(os.path.join(os.path.dirname(path),relative),'rb') as source:
            patch+=b'\n'+source.read()
    marker=b'\nmgInit();'
    if page.count(marker)!=1:
        raise ValueError('Matgo v3.9.11 initializer missing or duplicated')
    # Match the lobby recharge gate to the server's minimum entry balance.
    page=page.replace(b'mgWallet.money!==0||mgWallet.charges>=3',b'mgWallet.money>=10000||mgWallet.charges>=3')
    # Strip superseded embedded artwork from the served HTML; retain unrelated card skins and special-rule art.
    art_start=page.index(b'const NEWART=')
    art_end=page.index(b'};',art_start)+2
    with open(os.path.join(os.path.dirname(path),'matgo_events3919.json'),'rb') as source:
        new_art=source.read()
    page=page[:art_start]+b'const NEWART='+new_art+b"; NEWART['\xea\xb3\xa0']=NEWART['1\xea\xb3\xa0'];"+page[art_end:]
    result_start=page.index(b'const RESULT398=')
    result_end=page.index(b'];',result_start)+2
    page=page[:result_start]+"const RESULT398=[NEWART['승리'],NEWART['패배']];".encode('utf-8')+page[result_end:]
    replacements=[["const blocked=type==='R'&&!complete&&ms.some((m,i)=>!found[i]&&other.some(c=>c.m===m&&cardType(c)==='R'));","const blocked=!complete&&(state.ended||ms.some((m,i)=>!found[i]&&other.some(c=>c.m===m&&cardType(c)===type)));"],["상대가 필요한 띠를 획득했어요","필요한 패를 더 이상 획득할 수 없어요"],["if(MG_SOUNDS[e.key]){sfx(MG_SOUNDS[e.key]);await showEvent(e.key,e.key==='미션 등장'?v.mission.name+' ×'+v.mission.mult:'',650)}","if(e.key==='족보 달성'){sfx('missionSuccess');await showAchievement3919(e.label,e.ids,e.p===v.me?'':'상대 달성');continue}\n   if(e.key==='고'){sfx('go');const n=e.count||v.go[e.p]||1;await showGo3919(n,e.p===v.me?'':'상대',750);continue}\n   if(MG_SOUNDS[e.key]){sfx(MG_SOUNDS[e.key]);await showEvent(e.key,e.key==='미션 등장'?v.mission.name+' ×'+v.mission.mult:'',650)}"],["const demoKeys=Object.keys(NEWART).filter(k=>!['승급','강등'].includes(k));","const demoKeys=Object.keys(NEWART).filter(k=>k!=='고');"],["else await showEvent(key,'',950);busy=false;demoPanel(fromLobby)","else if(/^\\d+고$/.test(key)){sfx('go');await showGo3919(parseInt(key),'',950)}else if(['고도리','홍단','청단','초단','삼광','비삼광','사광','오광','열끗','띠'].includes(key)){sfx('missionSuccess');await showAchievement3919(key,previewAchievementIds3919(key),'')}else await showEvent(key,'',950);busy=false;demoPanel(fromLobby)"],["async function combo(){ /* 족보 연출 삭제. 점수는 score에서 계산. */ }","function previewAchievementIds3919(key){\n    const sets={'고도리':[2,4,8],'홍단':[1,2,3],'청단':[6,9,10],'초단':[4,5,7]};\n    if(sets[key])return CARDS.filter(c=>sets[key].includes(c.m)&&c.t===(key==='고도리'?'A':'R')).map(c=>c.id);\n    if(key==='열끗'||key==='띠')return CARDS.filter(c=>c.t===(key==='열끗'?'A':'R')).slice(0,5).map(c=>c.id);\n    const g=CARDS.filter(c=>c.t==='G'),rain=g.find(c=>c.m===12);\n    return (key==='비삼광'?[...g.filter(c=>c.m!==12).slice(0,2),rain]:g.slice(0,key==='오광'?5:key==='사광'?4:3)).map(c=>c.id);\n}\nasync function showAchievement3919(key,ids,sub=''){\n    if(!NEWART[key])return;\n    const el=document.createElement('div');el.className='event5 major achievement3919';\n    const art=document.createElement('img');art.src=NEWART[key];art.alt=key;art.className='achievementMascot3919';\n    const cards=document.createElement('div');cards.className='achievementCards3919';\n    for(const id of ids||[]){const c=CARDS[id];if(!c)continue;const img=document.createElement('img');img.src=c.src;img.alt=c.m+'월 패';cards.append(img)}\n    el.append(cards,art);if(sub){const t=document.createElement('small');t.textContent=sub;el.append(t)}\n    $('fx').append(el);\n    await animateEvent399(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.65)'},{offset:.2,opacity:1,transform:'translate(-50%,-50%) scale(1.06)'},{offset:.78,opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-54%) scale(.96)'}],{duration:1050/speed(),easing:'ease-out',fill:'forwards'});\n}\nasync function showGo3919(n,sub='',time=750){\n    if(n<=4)return showEvent(n+'고',sub,time);\n    const el=document.createElement('div');el.className='event5 major goExtra3919';\n    const face=document.createElement('div');face.className='goFace3919';const im=document.createElement('img');im.src=NEWART['4고'];im.alt='';face.append(im);\n    const label=document.createElement('strong');label.textContent=n+'고!';el.append(face,label);\n    if(sub){const t=document.createElement('small');t.textContent=sub;el.append(t)}\n    $('fx').append(el);\n    await animateEvent399(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.65)'},{offset:.2,opacity:1,transform:'translate(-50%,-50%) scale(1.08)'},{offset:.8,opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-54%) scale(.96)'}],{duration:time/speed(),easing:'ease-out',fill:'forwards'});\n}\nasync function combo(){ /* Online achievements are emitted by the authoritative server. */ }"]]
    replacements.extend([["const equipped3910=()=>bySkin3910(mgWallet?.equipped);","const equipped3910=()=>bySkin3910(mgView&&Number.isInteger(mgView.first)&&Array.isArray(mgView.skins)?mgView.skins[mgView.first]:mgWallet?.equipped);"],["const opponent=bySkin3910(mgView?.skins?.[1-mgView.me]);","const opponent=equipped3910();"]])
    replacements.extend([["function tickLegend3930(now){\n    legendFrame3930=0;\n    if(document.hidden)return;\n    const canvases=[...document.querySelectorAll('.legendMotion3930[data-theme]')].filter(c=>{\n        if(c===legendCanvas3930)return !!state&&ambience3910.classList.contains('active');\n        return !shop3910.hidden&&c.getClientRects().length>0;\n    });\n    if(!canvases.length){legendLast3930=-100;return}\n    if(now-legendLast3930>=33){\n        legendClock3930+=Math.min(67,now-legendLast3930)/1000;\n        legendLast3930=now;\n        for(const c of canvases)drawLegend3930(c,legendReduce3930.matches?0:legendClock3930);\n    }\n    if(!legendReduce3930.matches)startLegend3930();\n}\n","let legendMode3928='high';\ntry{if(localStorage.getItem('matgoLegendQuality')==='low')legendMode3928='low'}catch(e){}\nconst legendGlow3928=new Map();\nfunction setLegendMode3928(mode){\n if(mode!=='high'&&mode!=='low')return;\n legendMode3928=mode;legendLast3930=-100;\n try{localStorage.setItem('matgoLegendQuality',mode)}catch(e){}\n startLegend3930();\n}\nfunction legendSettings3928(){\n return '<label style=\"display:flex;align-items:center;gap:8px\">배경 효과 품질 <select aria-label=\"배경 효과 품질\" onchange=\"setLegendMode3928(this.value)\"><option value=\"high\" '+(legendMode3928==='high'?'selected':'')+'>고사양</option><option value=\"low\" '+(legendMode3928==='low'?'selected':'')+'>저사양</option></select></label>';\n}\nfunction tickLegend3930(now){\n if(legendMode3928==='high')return tickLegendHigh3928(now);\n legendFrame3930=0;\n if(document.hidden)return;\n const game=!!state&&ambience3910.classList.contains('active'),shop=!shop3910.hidden;\n if(!game&&!shop){legendLast3930=-100;return}\n if(now-legendLast3930<66){if(!legendReduce3930.matches)startLegend3930();return}\n if(game&&(stage.classList.contains('animating399')||busy)){\n  legendLast3930=now;if(!legendReduce3930.matches)startLegend3930();return;\n }\n const canvases=game&&!shop?[legendCanvas3930]:[...document.querySelectorAll('.legendMotion3930[data-theme]')].filter(c=>c===legendCanvas3930?game:shop&&c.getClientRects().length>0);\n if(!canvases.length){legendLast3930=-100;return}\n legendClock3930+=legendLast3930<0?0:Math.min(100,now-legendLast3930)/1000;\n legendLast3930=now;\n for(const c of canvases)drawLegend3930(c,legendReduce3930.matches?0:legendClock3930);\n if(!legendReduce3930.matches)startLegend3930();\n}\nfunction tickLegendHigh3928(now){\n    legendFrame3930=0;\n    if(document.hidden)return;\n    const canvases=[...document.querySelectorAll('.legendMotion3930[data-theme]')].filter(c=>{\n        if(c===legendCanvas3930)return !!state&&ambience3910.classList.contains('active');\n        return !shop3910.hidden&&c.getClientRects().length>0;\n    });\n    if(!canvases.length){legendLast3930=-100;return}\n    if(now-legendLast3930>=33){\n        legendClock3930+=Math.min(67,now-legendLast3930)/1000;\n        legendLast3930=now;\n        for(const c of canvases)drawLegend3930(c,legendReduce3930.matches?0:legendClock3930);\n    }\n    if(!legendReduce3930.matches)startLegend3930();\n}\n"],["function glow(x,y,r,color,alpha,stretch=1){\n    ctx.save();\n    ctx.translate(x,y);ctx.scale(1,stretch);\n    const g=ctx.createRadialGradient(0,0,0,0,0,r);\n    g.addColorStop(0,color);g.addColorStop(1,color+'00');\n    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);\n    ctx.restore();\n}\n","function glow(x,y,r,color,alpha,stretch=1){\n    if(legendMode3928==='low'){\n        let sprite=legendGlow3928.get(color);\n        if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=64;const gc=sprite.getContext('2d');const g=gc.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,color);g.addColorStop(1,color+'00');gc.fillStyle=g;gc.fillRect(0,0,64,64);legendGlow3928.set(color,sprite)}\n        ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(sprite,x-r,y-r*stretch,r*2,r*2*stretch);ctx.restore();return;\n    }\n    ctx.save();\n    ctx.translate(x,y);ctx.scale(1,stretch);\n    const g=ctx.createRadialGradient(0,0,0,0,0,r);\n    g.addColorStop(0,color);g.addColorStop(1,color+'00');\n    ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);\n    ctx.restore();\n}\n"],["const d=Math.min(1.5,devicePixelRatio||1,1440/w);","const d=Math.min(legendMode3928==='low'?.75:1.5,devicePixelRatio||1,1440/w);"],["for(let i=0;i<(h<240?42:motes.length);i++){","for(let i=0;i<(legendMode3928==='low'?(h<240?20:48):(h<240?42:motes.length));i++){"],["for(let i=0;i<7;i++){\n            const x=((.2*i+t*.013)%1.45-.2)*w;","for(let i=0;i<(legendMode3928==='low'?3:7);i++){\n            const x=((.2*i+t*.013)%1.45-.2)*w;"],["const mgOldSettings=showSettings;showSettings=function(fromLobby=false){if(!mgAuth)return mgOldSettings(true);if(mgPending||mgPresenting||mgView.phase!=='play')return;mgOverlay='settings';modal(`<img class=\"popup-mascot\" src=\"${EMOTES[0]}\"><h2 class=\"cloud-title\">설정</h2><div class=\"settings\">${[['bgm','배경음악'],['sound','효과음'],['hint','추천패 표시']].map(([k,t])=>`<label><input type=\"checkbox\" ${opts[k]?'checked':''} onchange=\"toggleOpt('${k}',this.checked)\"> ${t}</label>`).join('')}</div><div class=\"modal-actions\">${[.5,1,1.5,2].map(v=>`<button class=\"goldbtn ${speed()===v?'green':'alt'}\" onclick=\"changeSpeed(${v});showSettings()\">${v}×</button>`).join('')}</div><button class=\"goldbtn\" onclick=\"mgOverlay='';closeModal();render()\">닫기</button>`)};","const mgOldSettings=showSettings;showSettings=function(fromLobby=false){if(!mgAuth)return mgOldSettings(true);if(mgPending||mgPresenting||mgView.phase!=='play')return;mgOverlay='settings';modal(`<img class=\"popup-mascot\" src=\"${EMOTES[0]}\"><h2 class=\"cloud-title\">설정</h2><div class=\"settings\">${[['bgm','배경음악'],['sound','효과음'],['hint','추천패 표시']].map(([k,t])=>`<label><input type=\"checkbox\" ${opts[k]?'checked':''} onchange=\"toggleOpt('${k}',this.checked)\"> ${t}</label>`).join('')}${legendSettings3928()}</div><div class=\"modal-actions\">${[.5,1,1.5,2].map(v=>`<button class=\"goldbtn ${speed()===v?'green':'alt'}\" onclick=\"changeSpeed(${v});showSettings()\">${v}×</button>`).join('')}</div><button class=\"goldbtn\" onclick=\"mgOverlay='';closeModal();render()\">닫기</button>`)};"],["function showSettings(fromLobby=false){if(busy||state?.turn===1&&!state.ended)return;modal(`<img class=\"popup-mascot\" src=\"${EMOTES[0]}\"><h2 class=\"cloud-title\">설정</h2><div class=\"settings\">${[['bgm','배경음악'],['sound','효과음'],['hint','추천패 표시']].map(([k,t])=>`<label><input type=\"checkbox\" ${opts[k]?'checked':''} onchange=\"toggleOpt('${k}',this.checked)\"> ${t}</label>`).join('')}</div><div class=\"modal-actions\">${[.5,1,1.5,2].map(v=>`<button class=\"goldbtn ${speed()===v?'green':'alt'}\" onclick=\"changeSpeed(${v});showSettings(${fromLobby})\">${v}×</button>`).join('')}</div><p class=\"small\">배경음악 및 효과음 · 음성 안내 없음</p><p class=\"small\"></p><button class=\"goldbtn\" onclick=\"${fromLobby?'showLobby()':'closeModal();render()'}\">닫기</button>`)}","function showSettings(fromLobby=false){if(busy||state?.turn===1&&!state.ended)return;modal(`<img class=\"popup-mascot\" src=\"${EMOTES[0]}\"><h2 class=\"cloud-title\">설정</h2><div class=\"settings\">${[['bgm','배경음악'],['sound','효과음'],['hint','추천패 표시']].map(([k,t])=>`<label><input type=\"checkbox\" ${opts[k]?'checked':''} onchange=\"toggleOpt('${k}',this.checked)\"> ${t}</label>`).join('')}${legendSettings3928()}</div><div class=\"modal-actions\">${[.5,1,1.5,2].map(v=>`<button class=\"goldbtn ${speed()===v?'green':'alt'}\" onclick=\"changeSpeed(${v});showSettings(${fromLobby})\">${v}×</button>`).join('')}</div><p class=\"small\">배경음악 및 효과음 · 음성 안내 없음</p><p class=\"small\"></p><button class=\"goldbtn\" onclick=\"${fromLobby?'showLobby()':'closeModal();render()'}\">닫기</button>`)}"]])
    for old,new in replacements:
        old,new=old.encode('utf-8'),new.encode('utf-8')
        if page.count(old)!=1:raise ValueError('Matgo event patch marker missing or duplicated')
        page=page.replace(old,new,1)
    actor_marker=b"for(const e of events){$('fx').querySelectorAll("
    if page.count(actor_marker)!=1:
        raise ValueError('Matgo costume event marker missing or duplicated')
    page=page.replace(actor_marker,b"for(const e of events){window.matgoCostumeActor3925=e;$('fx').querySelectorAll(",1)
    with open(os.path.join(os.path.dirname(path),'matgo_perf3939.js'),'rb') as source:
        patch+=b'\n'+source.read()
    return page.replace(marker,b'\n'+patch+marker,1)

@lru_cache(maxsize=1)
def matgo_perf_page3939(path):
    from matgo_perf3939 import optimize
    return optimize(matgo_page3911(path))

class H(SimpleHTTPRequestHandler):
 extensions_map={**SimpleHTTPRequestHandler.extensions_map,".webmanifest":"application/manifest+json",".js":"text/javascript",".mp3":"audio/mpeg",".wav":"audio/wav"}
 def end_headers(self):
  path=self.path.split('?',1)[0]
  cache=self.command in ('GET','HEAD') and path.startswith('/art/') and path.lower().endswith(('.webp','.png','.svg','.mp3','.wav'))
  self.send_header("Cache-Control", "public, max-age=31536000, immutable" if cache and re_version355(self.path) else ("no-cache, must-revalidate" if cache else "no-store, max-age=0"))
  super().end_headers()
 def send_head(self):
  # Safari media playback may request byte ranges, including bytes=0-1.
  path=self.path.split('?',1)[0]
  if path.startswith('/art/perf3939/'):
   import re
   match=re.fullmatch(r'/art/perf3939/([0-9a-f]{64})\.webp',path)
   if not match:self.send_error(404);return None
   try:asset=matgo_perf_page3939(self.translate_path('/matgo.html'))[1].get(match[1])
   except (OSError,ValueError):self.send_error(500);return None
   if asset is None:self.send_error(404);return None
   self.send_response(200);self.send_header('Content-Type','image/webp');self.send_header('Content-Length',str(len(asset)));self.end_headers()
   return BytesIO(asset)
  if path=='/matgo.html':
   try:page=matgo_perf_page3939(self.translate_path(path))[0]
   except (OSError,ValueError):
    self.send_error(500,'Matgo page unavailable');return None
   self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8')
   self.send_header('Content-Length',str(len(page)));self.end_headers()
   return BytesIO(page)
  if not path.startswith('/art/') or not path.lower().endswith(('.mp3','.wav')) or '..' in path or '%' in path:
   return super().send_head()
  import os,re
  try:f=open(self.translate_path(path),'rb')
  except OSError:self.send_error(404);return None
  size=os.fstat(f.fileno()).st_size;start=0;end=size-1;status=200
  raw=self.headers.get('Range')
  if raw:
   m=re.fullmatch(r'bytes=(\d*)-(\d*)',raw.strip())
   if m and (m[1] or m[2]):
    if m[1]:start=int(m[1]);end=min(end,int(m[2])) if m[2] else end
    else:start=max(0,size-int(m[2]))
    if start>=size or start>end:
     f.close();self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.send_header('Content-Length','0');self.end_headers();return None
    status=206
   else:
    f.close();self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.send_header('Content-Length','0');self.end_headers();return None
  self.send_response(status);self.send_header('Content-Type',self.guess_type(path));self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(end-start+1))
  if status==206:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
  self.end_headers();f.seek(start);self._media_remaining=end-start+1;return f
 def copyfile(self,source,outputfile):
  remaining=getattr(self,'_media_remaining',None)
  if remaining is None:return super().copyfile(source,outputfile)
  try:
   while remaining:
    chunk=source.read(min(65536,remaining))
    if not chunk:break
    outputfile.write(chunk);remaining-=len(chunk)
  finally:self._media_remaining=None
 def route_page382(self):
  path=self.path.split('?',1)[0]
  if '..' in path or '%' in path:return False
  if path in ('/','/balloon-cup.html','/davinci-code.html','/pudding-tower.html'):
   self.path='/index.html';return True
  if path=='/wall-go-v9.html':self.path='/wall-go.html';return True
  return path in ('/index.html','/wall-go.html','/matgo.html','/hwatu.html','/seotda.html','/splendor.html','/purin.svg','/manifest.webmanifest') or path.startswith('/art/')
 def send(self,obj,status=200):return wg382.Handler.send(self,obj,status)
 def do_GET(self):
  if self.path.split('?',1)[0]=='/sp/ws':return splendor_server.websocket(self)
  if self.path.split('?',1)[0]=='/wg/state':return wg382.Handler.do_GET(self)
  if not self.route_page382():self.send_error(404);return
  super().do_GET()
 def do_HEAD(self):
  if not self.route_page382():self.send_error(404);return
  super().do_HEAD()
 def do_POST(self):
  if self.path.split('?',1)[0] in ('/matgo/api','/seotda/api'):
   try:
    size=int(self.headers.get('Content-Length','0'))
    if not 0<size<=32768:raise ValueError('요청 크기 오류')
    return self.send((seotda_server if self.path.split('?',1)[0]=='/seotda/api' else matgo_server).api(json.loads(self.rfile.read(size))))
   except (AssertionError,ValueError,KeyError,LookupError) as e:
    return self.send({'error':str(e) if str(e) and not isinstance(e,KeyError) else '방 번호 또는 진행 상태를 확인하세요.'},400)
   except Exception:
    import traceback;traceback.print_exc()
    return self.send({'error':'맞고 서버 오류'},500)
  if self.path.split('?',1)[0] in ('/wg/create','/wg/join','/wg/action','/wg/reaction'):return wg382.Handler.do_POST(self)
  try:
   d=json.loads(self.rfile.read(int(self.headers['Content-Length'])));a=d['action']
   with lock:
    now=time.monotonic()
    for code,r in list(rooms.items()):
     if now-r.get('last_seen',now)>=900:del rooms[code]
    if a.startswith("dv_"):out=dvserver.api(d)
    elif a=='test_rank':
     key=ranks31.account(d.get('account'));assert not any(key in r['accounts'] and r['phase'] in ('play','claim') for r in rooms.values());out=ranks31.test_rank(d.get('account'),d.get('pin'),d.get('delta'))
    elif a in ('yearend_status','yearend_claim','yearend_theme'):
     out=ranks31.yearend_action(d.get('account'),a,d.get('theme'))
    elif a in ('profile','effect'):
     account=ranks31.account(d.get('account'));out=ranks31.profile(account) if a=='profile' else ranks31.select(account,d.get('effect'))
    elif a in ('create','solo'):
     key=ranks31.account(d.get('account'));assert not any(key in r['accounts'] and r['phase'] in ('wait','play','claim') for r in rooms.values());code=str(random.randrange(100000,1000000));
     while code in rooms:code=str(random.randrange(100000,1000000))
     if a=='solo':
      difficulty=d.get('difficulty','normal');promotion=d.get('promotion',0);assert difficulty in ranks31.MISSIONS[1:] and type(promotion) is int;assert not promotion or ranks31.eligible(ranks31.profile(key),promotion,difficulty)
     token=secrets.token_hex(16);rooms[code]={'names':[str(d['name'])[:20]],'tokens':[token],'phase':'wait','accounts':[key],'last_seen':now};out={'code':code,'token':token}
     if a=='solo':
      g=rooms[code];g['ai_speed']=speed378(d.get('ai_speed',1));g['ai']=d.get('difficulty','normal');g['promotion']=d.get('promotion',0);assert g['ai'] in ranks31.MISSIONS[1:];assert type(g['promotion']) is int;assert not g['promotion'] or ranks31.eligible(ranks31.profile(g['accounts'][0]),g['promotion'],g['ai']);g['names'].append('구름이 AI');g['accounts'].append(None);g['tokens'].append(secrets.token_hex(16));start(g);g['ai_due']=time.monotonic()+ai_delay378(g)
    elif a=='join':
     code=d['code'];g=rooms[code];assert len(g['names'])==1;account=ranks31.account(d.get('account'));assert account!=g['accounts'][0];assert not any(account in r['accounts'] and r['phase'] in ('wait','play','claim') for r in rooms.values());g['accounts'].append(account);token=secrets.token_hex(16);g['names'].append(str(d['name'])[:20]);g['tokens'].append(token);start(g);g['last_seen']=now;out={'code':code,'token':token}
    else:
     g=rooms.get(d['code']);
     if g is None or d.get('token') not in g['tokens']:raise LookupError('room')
     p=g['tokens'].index(d['token']);out={'me':p}
     if g.get('ai') and p==0 and 'ai_speed' in d:g['ai_speed']=speed378(d['ai_speed'])
     if a in ('reaction_send','reaction_state'):
      from reactions374 import reaction
      result=reaction(g,p,a=='reaction_send',d)
      if a=='reaction_send':g['last_seen']=now
      payload=json.dumps(result,ensure_ascii=False).encode();self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.end_headers();self.wfile.write(payload);return
     if a=='rematch':
      assert g['phase']=='over' and not g.get('left');g['ready']=list(set(g['ready']+[p]));
      if g.get('ai') or len(g['ready'])==2:
       if g.get('promotion') and not ranks31.eligible(ranks31.profile(g['accounts'][0]),g['promotion'],g['ai']):g['promotion']=0
       start(g)
       if g.get('ai'):g['ai_due']=time.monotonic()+ai_delay378(g)
     elif a=='leave':
      if g['phase']=='wait':
       del rooms[d['code']];g['phase']='closed'
      elif g['phase'] in ('play','claim'):
       g['winner']=1-p;g['phase']='over';g['forfeit']=p
      g['left']=list(set(g.get('left',[])+[p]));g['ready']=[]
     elif a=='emote':
      assert g['phase'] not in ('wait','over') and type(d['emote']) is int and 0<=d['emote']<11
      now=time.monotonic();last=g.setdefault('emote_at',[-100,-100]);assert now-last[p]>=3;last[p]=now;event(g,'emote',actor=p,emote=d['emote'])
     elif a!='state':
      assert g['phase'] not in ('wait','over') and g['turn']==p and time.monotonic()>=g.get('visual_until',0)
      if 'expected_seq' in d:assert d['expected_seq']==g['seq'] and d.get('round_id')==g['round_id']
      move(g,p,a,d)
     if a!='state':g['last_seen']=now
     skip_claim(g)
     if g.get('ai') and g.get('turn')==1 and g['phase'] in ('play','claim'):
      if a!='state':g['ai_due']=time.monotonic()+ai_delay378(g)
      elif time.monotonic()>=max(g.get('ai_due',0),g.get('visual_until',0)):bot(g);skip_claim(g);g['ai_due']=time.monotonic()+ai_delay378(g)
     if g['phase']=='over' and g['winner']>=0 and 'rank_after' not in g:ranks31.award(g)
     cached=g.get('profile_cache374');
     if a!='state' or not cached or now-cached[0]>6 or cached[1]!=g['phase']:
      cached=(now,g['phase'],ranks31.profiles(g['accounts'],g.get('ai')));g['profile_cache374']=cached
     out['profiles']=cached[2]
     out.update({k:v for k,v in g.items() if k not in ('tokens','deck','discard','bag','hands','ai_due','visual_until','emote_at','accounts','last_seen','reaction374','reaction_seq374','reaction_at374','profile_cache374')});
     out['visual_ms']=max(0,round((g.get('visual_until',0)-time.monotonic())*1000))
     if 'hands' in g:out.update(hand=g['hands'][p],otherCount=len(g['hands'][1-p]),can=can(g,p),deckCount=len(g['deck']))
    if a=='state' and 'round_id' in out:
     import hashlib
     stable={k:v for k,v in out.items() if k!='visual_ms'}
     rev=hashlib.blake2s(json.dumps(stable,sort_keys=True,separators=(',',':')).encode(),digest_size=10).hexdigest()
     if d.get('known_rev')==rev:out={'unchanged':True,'revision374':rev,'visual_ms':out.get('visual_ms',0)}
     else:out['revision374']=rev
    payload=json.dumps(out,ensure_ascii=False).encode()
   self.send_response(200)
  except LookupError:
   payload=json.dumps({'error':'방 연결이 만료되었어요.','code':'ROOM_EXPIRED'}).encode();self.send_response(404)
  except Exception:
   payload=json.dumps({'error':'요청을 처리할 수 없어요. 방 번호 또는 진행 상태를 확인하세요.'}).encode();self.send_response(400)
  self.send_header('Content-Type','application/json; charset=utf-8');self.end_headers();self.wfile.write(payload)
def cleanup_idle_rooms():
 with lock:
  now=time.monotonic()
  for registry,key in ((rooms,'last_seen'),(dvserver.rooms,'seen')):
   for code,r in list(registry.items()):
    if now-r.get(key,now)>=900:registry.pop(code,None)
 with matgo_server.LOCK:
  now=time.monotonic()
  for code,r in list(matgo_server.ROOMS.items()):
   if now-r['seen']>=900:matgo_server.ROOMS.pop(code,None)
 with wg382.LOCK:
  now=time.monotonic()
  for code,r in list(wg382.ROOMS.items()):
   if now-r['at']>=900:wg382.ROOMS.pop(code,None)
 splendor_server.cleanup_idle_rooms()

def cleanup_loop():
 while True:
  time.sleep(5)
  try:cleanup_idle_rooms()
  except Exception:
   import traceback;traceback.print_exc()

if __name__=='__main__':
 threading.Thread(target=cleanup_loop,daemon=True,name='room-cleanup').start()
 ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT',8000))),H).serve_forever()
