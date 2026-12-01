import os,tempfile
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/r.sqlite';os.environ['DV_RANK_DB']=tmp+'/d.sqlite'
 import server as s
 def setup(a,b):
  g={};s.start(g);g.update(phase='claim',turn=0,priority=0,trade_owner=0,resume_turn=1,passes=0);g['stock']=[a[:],b[:]];g['cups'][0]=0;g['cup_order'][0]=[0];return g
 def trade(g,p,t,plan):s.move(g,p,'gem_trade',{'target':t,'trade':plan});s.skip_claim(g)
 g=setup([6,0,0,2,0],[0]*5);assert s.trade_options(g,0)==[3];trade(g,0,3,[2,0,0,0,0]);assert g['stock'][0]==[0]*5 and g['cups'][3]==0 and g['phase']=='play'
 g=setup([3,3,0,2,0],[0]*5);g['cups'][1]=1;g['cup_order'][1]=[1];trade(g,0,3,[1,1,0,0,0]);assert g['cups'][3]==0
 g=setup([3,3,0,2,0],[0]*5);assert s.trade_options(g,0)==[]
 for plan in ([1,0,0,0,0],[1,1,0,0,0],[True,0,0,0,0],[-1,3,0,0,0]):
  before=g['stock'][0][:]
  try:s.move(g,0,'gem_trade',{'target':3,'trade':plan});raise RuntimeError('invalid accepted')
  except AssertionError:pass
  assert g['stock'][0]==before
 g=setup([0,0,0,3,0],[3,0,0,3,0]);s.skip_claim(g);assert g['turn']==1;trade(g,1,3,[1,0,0,0,0]);assert g['cups'][3]==1 and g['phase']=='play'
 # Cascading: loser claims blue, winner can now spend blue to claim gray.
 g=setup([0,0,0,3,2],[3,0,0,3,0]);s.skip_claim(g);assert g['turn']==1;trade(g,1,3,[1,0,0,0,0]);assert g['turn']==0 and s.trade_options(g,0)==[4];trade(g,0,4,[0,0,0,1,0]);assert g['cups'][4]==0
 # Optional pass retains stock, other player gets opportunity.
 g=setup([3,0,0,3,0],[3,0,0,0,2]);s.move(g,0,'done',{});assert g['turn']==1 and g['stock'][0][0]==3;s.move(g,1,'done',{});assert g['phase']=='play'
 g=setup([3,0,0,3,0],[0]*5);g['cups'][1]=0;g['cup_order'][0].append(1);trade(g,0,3,[1,0,0,0,0]);assert g['phase']=='over' and g['winner']==0
 g=setup([0]*5,[3,0,0,0,2]);g.update(ai='master',turn=1,trade_owner=1);s.bot(g);assert g['cups'][4]==1
 g={};s.start(g);g['phase']='play';g['tiles']=[dict(n=1,high=False,cubes=[],sides=[[],[]])];s.skip_claim(g);assert g['phase']=='over' and g['winner']==-1
 g={};s.start(g);g['accounts']=[None,None];g['names']=['a','b'];
 for tile,card in [(-1,0),(0,-1),(True,0),(0,True)]:
  try:s.move(g,0,'play',{'tile':tile,'card':card,'side':0});raise RuntimeError('invalid index accepted')
  except AssertionError:pass
 print('PASS: atomic multi-set trade, mixed colors, unclaimed/insufficient rejection, loser priority, cascade, pass, third trophy, AI, exhausted fields, index validation')
