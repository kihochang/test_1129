"""Regression checks for legal joker gaps, private pending card, AI speed and tactical master."""
import os,tempfile,time,random
from unittest.mock import patch
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/r';os.environ['DV_RANK_DB']=tmp+'/d'
 import dvserver as dv,server as s
 # Build an explicit legal hand 2 black, joker, 8 white; new 5 white can go on either side.
 def scenario():
  a=dv.api(dict(action='dv_solo',account='a'*64,name='Test',difficulty='normal'));g=dv.rooms[a['code']]
  g['tiles']=[dict(id=i,n=i%13,c=i//13,owner=-1,open=False) for i in range(26)];g['orders']=[[],[]];g['pending']=[None,None];g['initial_jokers']=[[],[]]
  for id in [2,12,21]:dv.insert(g,0,g['tiles'][id],len(g['orders'][0]))
  for id in [0,1,9,11]:dv.insert(g,1,g['tiles'][id]);g.update(turn=0,phase='draw',due=0,newId=None)
  return a,g
 for pos in (1,2):
  a,g=scenario();new=g['tiles'][18];assert dv.legal_positions(g,0,new)==[1,2]
  v=dv.api(dict(action='dv_tile',**a,id=18));assert v['pending']==18 and v['pendingCard']['n']==5 and v['pendingPositions']==[1,2];assert new['owner']==-2
  # opponent state cannot see held value or legal positions
  o=dv.api(dict(action='dv_state',code=a['code'],token=g['tokens'][1]));assert o['pending'] is None and 'pendingCard' not in o and next(t for t in o['tiles'] if t['id']==18)['n'] is None
  try:dv.api(dict(action='dv_place',**a,pos=0));raise RuntimeError('illegal accepted')
  except AssertionError:pass
  v=dv.api(dict(action='dv_place',**a,pos=pos));assert g['orders'][0][pos]==18 and v['pending'] is None;g['due']=0;assert dv.api(dict(action='dv_state',**a))['phase']=='guess';dv.rooms.pop(a['code'])
 print('PASS both joker gaps, invalid slot, privacy, transition')
 # Server event lock durations preserve rewards/interference and attach AI action snapshot.
 for speed in (1,1.5,2):
  g={'ai':'master','ai_speed':speed,'seq':0,'events':[]}
  with patch.object(s.time,'monotonic',return_value=100):
   s.event(g,'play',actor=1,side=1);assert abs(g['visual_until']-100-max(1.25,2.4/speed))<1e-8;assert g['events'][-1]['speed378']==speed
   s.event(g,'play',actor=1,side=0);assert abs(g['visual_until']-102.4)<1e-8 and g['events'][-1]['speed378']==1
   s.event(g,'reward',actor=1);assert g['visual_until']==108.5
  assert abs(s.ai_delay378(g)-1.2/speed)<1e-8
 assert s.speed378(3)==1 and s.speed378(True)==1 and s.speed378('2')==1
 print('PASS speed validation, timing, event snapshot, important locks')
 # A decisive one-card high field with a trophy at stake should close on winning move.
 g=dict(ai='master',cups=[-1,-1,-1,-1,-1],stock=[[0]*5,[6,0,0,0,0]],hands=[[],[[0,10],[1,11],[2,9]]],tiles=[dict(n=1,high=True,cubes=[0],sides=[[[0,4]],[]]),dict(n=2,high=False,cubes=[1,2],sides=[[],[]])]);ch=s.master_choice378(g);assert ch[1:]==(0,1,0),ch
 # Public-only decision must not depend on actual hidden opponent cards/deck.
 g['hands'][0]=[[0,13],[2,1]];g['deck']=[[0,12]];assert s.master_choice378(g)==ch
 print('PASS master decisive trophy and hidden-information isolation')
