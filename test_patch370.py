"""Regression checks in isolated SQLite, no production data."""
import os,tempfile,uuid
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None)
 os.environ['RANK_DB']=tmp+'/ranks.sqlite3'; os.environ['DV_RANK_DB']=tmp+'/dv.sqlite3'; os.environ['ENABLE_BALLOON_TEST']='1'
 import server as s, ranks31 as r
 # Award colors out of numerical order, both sides independently.
 g={};s.start(g)
 for actor,color in [(0,4),(1,3),(0,1),(1,2),(0,0)]:
  g['stock'][actor][color]=s.targets[color]
  s.claim(g,actor,color,[0]*5)
 assert g['cup_order']==[[4,1,0],[3,2]]
 assert [(e['actor'],e['color'],e['slot']) for e in g['events'] if e['kind']=='cup']==[(0,4,0),(1,3,0),(0,1,1),(1,2,1),(0,0,2)]
 assert g['winner']==0
 s.start(g); assert g['cup_order']==[[],[]]
 # User-controlled test rank, including demotion & recovery.
 token='a'*64; assert r.test_rank(token,None,10)['points']==10
 assert r.test_rank(token,None,0)['tier']==1
 assert r.test_rank(token,None,0)['tier']==2
 p=r.test_rank(token,None,-1);assert (p['tier'],p['points'],p['passed'],p['effect'])==(1,9,2,1)
 p=r.test_rank(token,None,1);assert (p['tier'],p['points'],p['passed'],p['effect'])==(2,10,2,2)
 p=r.test_rank(token,None,-1001);assert (p['tier'],p['points'],p['passed'])==(0,0,0)
 for i in range(1,8):
  assert r.eligible(dict(tier=i-1,passed=i-1,points=r.THRESHOLDS[i]),i,r.MISSIONS[i]);assert not r.eligible(dict(tier=i-1,passed=i-1,points=r.THRESHOLDS[i]),i,'invalid')
 os.environ['ENABLE_BALLOON_TEST']='0'
 try:r.test_rank(token,None,1);raise AssertionError('test disable failed')
 except ValueError:pass
 print('PASS: cup acquisition slot order, both players, rematch reset, RP adjustment, mission, demotion/recovery, reset, all seven fixed AI conditions, test disable')
