import os,tempfile,threading,json,urllib.request,urllib.error
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/r';os.environ['DV_RANK_DB']=tmp+'/d'
 import server as s
 srv=s.ThreadingHTTPServer(('127.0.0.1',0),s.H);threading.Thread(target=srv.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(srv.server_port)
 def req(action,account='a'*64,**kw):
  r=urllib.request.Request(url+'/api',data=json.dumps(dict(action=action,account=account,**kw)).encode(),headers={'Content-Type':'application/json'})
  try:
   with urllib.request.urlopen(r,timeout=3) as f:return f.status,json.load(f)
  except urllib.error.HTTPError as e:return e.code,json.load(e)
 try:
  code,auth=req('create',name='a');assert code==200,auth
  assert req('create',name='a')[0]==400
  code,auth2=req('join', 'b'*64,name='b',code=auth['code']);assert code==200,auth2
  code,v=req('state',**auth);assert code==200 and len(v['profiles'])==2
  assert req('test_rank',delta=1)[0]==400
  assert req('state',code='not-real',token='x')[1]['code']=='ROOM_EXPIRED'
  # inject deterministic trade phase and verify API validation + resolution
  g=s.rooms[auth['code']];g.update(phase='claim',turn=0,priority=0,trade_owner=0,resume_turn=1,passes=0,visual_until=0);g['cups'][0]=0;g['cup_order'][0]=[0];g['stock']=[[6,0,0,2,0],[0]*5]
  assert req('gem_trade',**auth,target=3,trade=[1,0,0,0,0])[0]==400
  code,v=req('gem_trade',**auth,target=3,trade=[2,0,0,0,0],expected_seq=g['seq'],round_id=g['round_id']);assert code==200 and v['cups'][3]==0 and v['stock'][0]==[0]*5,(code,v)
  assert req('leave',**auth)[0]==200
  assert req('test_rank',delta=1)[0]==200
  with urllib.request.urlopen(url+'/') as f:assert b'v3.7.3' in f.read()
  print('PASS: HTTP create/join/state, duplicate room, rank restriction, room expiry, invalid and valid atomic trade, leave, version')
 finally:srv.shutdown()
