import os,tempfile
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/r.sqlite';os.environ['DV_RANK_DB']=tmp+'/d.sqlite'
 import server as s
 def setup(stock):
  g={};s.start(g);g.update(phase='claim',turn=0,trade_owner=0,resume_turn=1);g['stock'][0]=stock[:];g['cups'][0]=0;g['cup_order'][0]=[0];return g
 g=setup([6,0,0,0,0]);s.skip_claim(g);assert g['phase']=='claim';s.move(g,0,'gem_trade',{'source':0,'target':3});assert g['stock'][0]==[3,0,0,1,0];s.skip_claim(g);assert g['phase']=='claim';s.move(g,0,'gem_trade',{'source':0,'target':3});s.skip_claim(g);assert g['stock'][0]==[0,0,0,2,0] and g['phase']=='play' and g['turn']==1
 for src,dst in [(0,0),(1,3),(0,5),(0,-1),(True,3),(3,0)]:
  g=setup([3,2,0,3,0]);before=g['stock'][0][:]
  try:s.move(g,0,'gem_trade',{'source':src,'target':dst});raise RuntimeError('invalid trade passed')
  except AssertionError:pass
  assert g['stock'][0]==before
 g=setup([2,1,1,0,0]);s.skip_claim(g);assert g['phase']=='play'
 g=setup([3,0,0,0,0]);g['trade_owner']=-1;s.skip_claim(g);assert g['phase']=='play'
 g=setup([3,0,0,0,0]);s.move(g,0,'done',{});assert g['phase']=='play' and g['stock'][0][0]==3
 g=setup([3,0,0,3,0]);s.move(g,0,'gem_trade',{'source':0,'target':3});assert g['cups'][3]==0 and g['cup_order'][0]==[0,3] and g['stock'][0][3]==0
 g=setup([3,0,0,3,0]);g['cups'][1]=0;g['cup_order'][0].append(1);s.move(g,0,'gem_trade',{'source':0,'target':3});s.skip_claim(g);assert g['phase']=='over' and g['winner']==0
 g=setup([0,0,0,0,0]);g.update(ai='master',turn=1,trade_owner=1);g['stock'][1]=[3,0,0,0,2];s.bot(g);assert g['cups'][4]==1 and g['stock'][1][0]==0
 print('PASS: repeat, source/target validation, insufficient stock, no trophy gate, cancel, automatic trophy, final victory, AI exchange')
