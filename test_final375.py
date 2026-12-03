import os,tempfile,uuid,time,threading,json,urllib.request,urllib.error
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/rank.sqlite';os.environ['DV_RANK_DB']=tmp+'/dv.sqlite'
 import server as s, dvserver as dv, dvranks as rank
 srv=s.ThreadingHTTPServer(('127.0.0.1',0),s.H);threading.Thread(target=srv.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(srv.server_port)
 def req(action,account='a'*64,**kw):
  r=urllib.request.Request(url+'/api',data=json.dumps(dict(action=action,account=account,**kw)).encode(),headers={'Content-Type':'application/json'})
  try:
   with urllib.request.urlopen(r,timeout=3) as f:return f.status,json.load(f)
  except urllib.error.HTTPError as e:return e.code,json.load(e)
 def ok(action,account='a'*64,**kw):
  status,v=req(action,account,**kw);assert status==200,(action,status,v);return v
 try:
  a=ok('dv_create',name='a');b=ok('dv_join','b'*64,name='b',code=a['code']);g=dv.rooms[a['code']];j=[t['id'] for t in g['tiles'] if t['n']==12];normal=[t['id'] for t in g['tiles'] if t['n']!=12]
  # Both initial jokers withheld until all four selected, other player cannot distinguish reserved type.
  v=ok('dv_tile',**a,id=j[0]);assert v['pending'] is None and v['initialHeld']==[j[0]]
  u=ok('dv_state','b'*64,**b);assert u['pending'] is None and j[0] in u['order'][0] and next(t for t in u['tiles'] if t['id']==j[0])['n'] is None
  v=ok('dv_tile',**a,id=j[1]);assert v['pending'] is None
  ok('dv_tile',**a,id=normal[0]);v=ok('dv_tile',**a,id=normal[1]);assert v['pending']==j[0] and v['initialHeld']==j
  for i in normal[2:6]:ok('dv_tile','b'*64,**b,id=i)
  v=ok('dv_place',**a,pos=0);assert v['pending']==j[1];v=ok('dv_place',**a,pos=2);assert v['phase']=='prepare' and v['pending'] is None and v['placement_ms']>4900
  # independent reactions during prepare without modifying game state
  before=g['seq'];v=ok('dv_reaction_send',**a,emote=0);assert v['events'][0]['actor']==0 and g['seq']==before
  assert ok('dv_reaction_state','b'*64,**b)['events'][0]['emote']==0
  assert req('dv_reaction_send',**a,emote=2)[0]==400
  v=ok('dv_state',**a);assert ok('dv_state',**a,known_rev=v['revision374'])['unchanged']
  g['due']=time.monotonic()-1;v=ok('dv_state',**a);assert v['phase']=='draw'
  # deterministic midgame draw / correct guess / wrong guess, post-result rank & privacy
  g['turn']=0;g['due']=0;v=ok('dv_tile',**a,id=normal[6]);assert v['phase']=='placing';
  if v['pending'] is not None:v=ok('dv_place',**a,pos=v['pendingPositions'][0]);assert v['pending'] is None
  g['due']=0;ok('dv_state',**a);t=dv.hand(g,1)[0];g['due']=0;v=ok('dv_guess',**a,id=t['id'],n=t['n']);assert v['phase']=='scanning' and v['scan']['id']==t['id'] and 'n' not in v['scan'] and not v['log'];u=ok('dv_state','b'*64,**b);assert u['scan']==v['scan'] and not u['log'] and not next(x for x in u['tiles'] if x['id']==t['id'])['open'];assert req('dv_again',**a)[0]==400;g['due']=0;v=ok('dv_state',**a);assert v['phase']=='continue' and v['combo']==1 and v['log'][-1]['ok']
  g['due']=0;ok('dv_again',**a);t=dv.hand(g,1)[1];v=ok('dv_guess',**a,id=t['id'],n=(t['n']+1)%13);assert v['phase']=='scanning';g['due']=0;v=ok('dv_state',**a);assert v['phase']=='pause' and not v['log'][-1]['ok']
  assert any(t['open'] for t in dv.hand(g,0));ok('dv_quit',**a)
  # AI visual tiers, rank thresholds / missions and demotion / re-promotion
  k=rank.account('c'*64)
  def game(won=True,promotion=0,difficulty='easy'):
   x=dict(round_id=uuid.uuid4().hex,accounts=[k,None],winner=0 if won else 1,ai=difficulty,promotion=promotion);rank.award(x);return x
  for i in range(70):game()
  assert rank.profile(k)['points']==70 and rank.profile(k)['tier']==0
  for tier in range(1,8):
   for i in range(rank.NEED[tier]):
    game(False,tier,rank.MISSIONS[tier]);game(True,tier,rank.MISSIONS[tier]);assert rank.profile(k)['points']==70
   assert rank.profile(k)['tier']==tier
  game(False);assert rank.profile(k)['tier']==6 and rank.profile(k)['effect']==6 and rank.profile(k)['passed']==7
  game();assert rank.profile(k)['tier']==7 and rank.profile(k)['effect']==7
  for i,(difficulty,tier) in enumerate(rank.BOT_TIERS.items()):
   auth=ok('dv_solo',str(i+1)*64,name='test',difficulty=difficulty);assert ok('dv_state',**auth)['profiles'][1]['tier']==tier;ok('dv_quit',**auth)
  # balloon reactions during visual lock, game seq unchanged; both players receive; unchanged state
  aa=ok('create','d'*64,name='a');bb=ok('join','e'*64,name='b',code=aa['code']);bg=s.rooms[aa['code']];bg['visual_until']=time.monotonic()+12;before=bg['seq'];ok('reaction_send',**aa,emote=5);assert bg['seq']==before;assert ok('reaction_state',**bb)['events'][0]['emote']==5
  v=ok('state',**aa);assert ok('state',**aa,known_rev=v['revision374'])['unchanged'];assert bg['visual_until']>time.monotonic()
  print('PASS 375: committed scan privacy and reveal, initial double joker & privacy, 5s ready, independent reactions and cooldown, conditional state, draw/guess/fail, 70 RP & all missions, demotion/restore, all AI tiers, Balloon reaction during 12s lock')
 finally:srv.shutdown()
