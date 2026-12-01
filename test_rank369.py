"""Local isolated rank regression; no production database writes."""
import os,tempfile,uuid
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/rank.sqlite3'
 import ranks31 as r
 k=r.account('a'*64)
 def game(won=True,promotion=0,difficulty='easy',key=k):
  g=dict(round_id=uuid.uuid4().hex,accounts=[key,None],winner=0 if won else 1,ai=difficulty,promotion=promotion)
  r.award(g);return g
 def p():return r.profile(k)
 game(False);assert p()['points']==0
 for _ in range(35):game()
 assert p()['points']==35 and p()['tier']==0
 assert not r.eligible(p(),2,'normal') and not r.eligible(p(),1,'master')
 game(False,1,'easy');assert p()['points']==35 and p()['tier']==0
 first=game(True,1,'easy');r.award(first);assert p()['tier']==1 and p()['points']==35
 for tier in range(2,6):game(True,tier,r.MISSIONS[tier]);assert p()['tier']==tier
 game(True,6,'master');game(False,6,'master');assert p()['mission']==1 and p()['points']==35
 game(True,6,'master');assert p()['tier']==6
 game(True,7,'master');game(True,7,'master');game(False,7,'master');assert p()['mission']==2
 game(True,7,'master');assert p()['tier']==7 and p()['passed']==7
 game(False);assert p()['tier']==6 and p()['effect']==6 and p()['passed']==7
 try:r.select(k,7);raise AssertionError('locked')
 except ValueError:pass
 game();assert p()['tier']==7 and p()['effect']==7
 for difficulty,t in r.BOT_TIERS.items():assert r.profile(None,difficulty)['effect']==t
 # partial mission persists through demotion and return, even if RP falls below challenge target
 k2=r.account('b'*64)
 for _ in range(30):game(key=k2)
 for t in range(1,6):game(True,t,r.MISSIONS[t],k2)
 game(True,6,'master',k2)
 for _ in range(6):game(False,key=k2)
 assert r.profile(k2)['tier']==4 and r.profile(k2)['progress']==1
 for _ in range(6):game(key=k2)
 assert r.profile(k2)['tier']==5 and r.profile(k2)['mission']==1
 game(True,6,'master',k2);assert r.profile(k2)['tier']==6
 print('PASS: RP floor, accumulation, sequential promotions, wrong AI check, no RP in missions, deduplication, multi-win progress, demotion, locked effect, auto recovery, AI tiers, partial progress preservation')
