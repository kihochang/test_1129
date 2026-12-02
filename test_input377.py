"""Deterministic server timing, stale-action guards and single-commit checks."""
import tempfile,os
from unittest.mock import patch
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/rank';os.environ['DV_RANK_DB']=tmp+'/dv'
 import dvserver as dv
 a=dv.api(dict(action='dv_create',account='a'*64,name='A'));b=dv.api(dict(action='dv_join',account='b'*64,name='B',code=a['code']));g=dv.rooms[a['code']]
 def call(action,auth=a,**x):return dv.api(dict(action='dv_'+action,**auth,**x))
 ids=[t['id'] for t in g['tiles'] if t['n']!=12]
 for auth,chunk in ((a,ids[:4]),(b,ids[4:8])):
  for i in chunk:call('tile',auth,id=i)
 g.update(phase='guess',turn=0,due=0)
 def context():return dict(expected_round=g['round_id'],expected_phase=g['phase'],expected_turn=g['turn'],expected_log=len(g['log']),expected_pending=g['pending'][0])
 def reject(action,**x):
  try:call(action,**x)
  except AssertionError:return
  raise AssertionError('expected reject '+action)
 # use one more target so 4th success is not game-ending
 dv.insert(g,1,next(t for t in dv.remaining(g) if t['n']!=12))
 with patch.object(dv.time,'monotonic',return_value=100) as clock:
  for k,expected in enumerate([3.2,3.45,3.65,4.0],1):
   t=next(t for t in dv.hand(g,1) if not t['open']);c=context();call('guess',id=t['id'],n=t['n'],**c);reject('guess',id=t['id'],n=t['n'],**c)
   clock.return_value=g['due'];call('state');assert g['combo']==k and g['phase']=='continue';start=clock.return_value;assert abs(g['due']-start-expected)<1e-8
   c=context();clock.return_value=g['due']-.001;reject('again',**c);clock.return_value=g['due'];call('again',**c);reject('again',**c);print(f'PASS combo {k}: {expected:.2f}s, accepted at deadline, duplicate rejected')
  t=next(t for t in dv.hand(g,1) if not t['open']);call('guess',id=t['id'],n=(t['n']+1)%13,**context());clock.return_value=g['due'];call('state');assert g['phase']=='pause' and abs(g['due']-clock.return_value-3.2)<1e-8
 print('PASS failure 3.2s, round/phase/log guards')
