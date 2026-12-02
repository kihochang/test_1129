import os,tempfile,threading,json,urllib.request,urllib.error,time,mimetypes
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
with tempfile.TemporaryDirectory() as tmp:
 os.environ.pop('DATABASE_URL',None);os.environ['RANK_DB']=tmp+'/rank';os.environ['DV_RANK_DB']=tmp+'/dv'
 import server as s,dvserver as dv
 srv=s.ThreadingHTTPServer(('127.0.0.1',0),s.H);threading.Thread(target=srv.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(srv.server_port)
 def req(a,account='a'*64,**kw):
  r=urllib.request.Request(url+'/api',data=json.dumps(dict(action=a,account=account,**kw)).encode(),headers={'Content-Type':'application/json'})
  with urllib.request.urlopen(r,timeout=5) as f:return json.load(f)
 def route(r):
  u=urlparse(r.request.url)
  if u.netloc!='game.test':return r.abort()
  if u.path=='/api':
   q=urllib.request.Request(url+'/api',data=r.request.post_data_buffer,headers={'Content-Type':'application/json'})
   try:
    with urllib.request.urlopen(q,timeout=5) as f:return r.fulfill(status=f.status,body=f.read(),content_type='application/json')
   except urllib.error.HTTPError as e:return r.fulfill(status=e.code,body=e.read(),content_type='application/json')
  path=u.path.removeprefix('/play/').lstrip('/')
  file=root/(path or 'index.html')
  if file.is_file():return r.fulfill(status=200,body=file.read_bytes(),content_type=mimetypes.guess_type(file)[0] or 'application/octet-stream')
  return r.fulfill(status=404,body='not found')
 def call_api(body):
  action=json.loads(body).get('action');
  if action=='dv_state':time.sleep(.22)
  q=urllib.request.Request(url+'/api',data=body.encode(),headers={'Content-Type':'application/json'})
  try:
   with urllib.request.urlopen(q,timeout=5) as f:return {'status':f.status,'body':f.read().decode()}
  except urllib.error.HTTPError as e:return {'status':e.code,'body':e.read().decode()}
 def geometry(page,tag):
  v=page.evaluate('''()=>{let q=s=>document.querySelector(s),root=q('#dv340'),b=q('.dv2-board'),stage=q('.dv2-stage'),own=q('.dv2-own'),enemy=q('.dv2-enemy'),ctl=q('.dv2-controls');let r=e=>e.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],root:[root.clientHeight,root.scrollHeight],board:[b.clientHeight,b.scrollHeight],stage:[Math.round(r(stage).top),Math.round(r(stage).bottom)],own:[Math.round(r(own).top),Math.round(r(own).bottom)],enemy:Math.round(r(enemy).bottom),controls:[Math.round(r(ctl).top),Math.round(r(ctl).bottom)],backs:[...document.querySelectorAll('.dv375-back')].map(x=>[x.complete,x.naturalWidth,x.dataset.source]),dust:q('#dv340 .dust352')!==null,owned:q('#dv340 .owned350')!==null}}''')
  print(tag,v,flush=True);assert v['root'][1]<=v['root'][0]+1 and v['board'][1]<=v['board'][0]+2 and v['own'][1]<=v['viewport'][1]-8 and v['controls'][1]<=v['own'][0]+1 and v['controls'][0]>=v['stage'][0]-1 and not v['dust'] and not v['owned'],v
  return v
 try:
  with sync_playwright() as p:
   br=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);
   a=req('dv_create',name='A');b=req('dv_join','b'*64,name='B',code=a['code']);g=dv.rooms[a['code']];g['profiles'][0].update(effect=7,tier=7);g['profiles'][1].update(effect=5,tier=5)
   # Use two live clients on synthetic HTTPS project subpath; actual local HTTP API.
   pages=[];errors=[]
   for j,(w,h) in enumerate([(390,844),(320,568)]):
    pg=br.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True);pg.route('**/*',route);pg.on('pageerror',lambda e:errors.append(str(e)));auth=[a,b][j];pg.expose_function('__api',lambda body: call_api(body));html=(root/'test376-inline.html').read_text();setup=f"<script>localStorage.setItem('dvSession344',{json.dumps(json.dumps(auth))});localStorage.setItem('pgName30','{['A','B'][j]}');</script>";html=html.replace('</script>', '</script>'+setup,1);pg.set_content(html,wait_until='domcontentloaded',timeout=60000);pg.wait_for_function('typeof dvOpen340===\"function\"');pg.evaluate('dvOpen340()');pg.wait_for_selector('.dv2-board',timeout=12000);pg.wait_for_timeout(300);pages.append(pg);geometry(pg,'initial '+str(j))
   pg,other=pages
   # Real selection through API, deterministic tiles; both browsers receive state and actual asset URLs.
   ids=[t['id'] for t in g['tiles'] if t['n']!=12]
   pg.evaluate('''ids=>{for(const id of ids)document.querySelector(`.dv2-pool [data-dvid="${id}"]`).click()}''',ids[:4]);pg.wait_for_function('document.querySelector(".dv2-own .dvhand").querySelectorAll("[data-dvid]").length===4',timeout=10000);assert len(dv.hand(g,0))==4;print('PASS four rapid selections with delayed polling',flush=True)
   for i in ids[4:8]:req('dv_tile','b'*64,**b,id=i)
   g['turn']=0;g['phase']='draw';g['due']=0
   for page in pages:page.wait_for_function("document.querySelector('#dv340')?.dataset.phase==='draw'");page.wait_for_timeout(250)
   geometry(pg,'midgame draw');print('pool height',pg.locator('.dv2-pool .dvblock').first.bounding_box(),flush=True);pg.screenshot(path=str(root/'v376-draw.png'))
   # Gallery: all sixteen actual asset paths decode, controls and lens work.
   pg.evaluate('dv340.effects(0)');pg.wait_for_selector('#dvEffects345');
   for tier in range(8):
    pg.locator('.dv376-tier-options button').nth(tier).click();pg.wait_for_function("Array.from(document.querySelectorAll('#dvEffects345 .dv375-back')).every(x=>x.complete&&x.naturalWidth>0)");assert pg.locator('#dvEffects345 .dv376-gallery-actions button').count()==4
   pg.screenshot(path=str(root/'v376-gallery.png'));pg.locator('.dv376-gallery-actions button').nth(1).click();pg.wait_for_selector('.dv375-lens');pg.wait_for_timeout(1300);pg.locator('.dv376-gallery-actions button').nth(2).click();pg.wait_for_function("document.querySelector('#dvPreview345').textContent==='7'");pg.locator('.dv376-close').click();pg.wait_for_timeout(1500);
   g['turn']=0;g['phase']='guess';g['due']=0
   for page in pages:page.wait_for_function("document.querySelector('#dv340')?.dataset.phase==='guess'");page.wait_for_timeout(250)
   for i,page in enumerate(pages):v=geometry(page,'guess '+str(i));assert len(v['backs'])==4 and all(x[0] and x[1]>0 and x[2].startswith('art/dv376-') for x in v['backs']),v
   pg.screenshot(path=str(root/'v376-board.png'));
   target=dv.hand(g,1)[0];pg.locator('.dvSelect366').click();pg.evaluate('window.kept377=document.querySelector(".dv2-target")');g['profiles'][1]['points']+=1;pg.wait_for_timeout(1400);assert pg.evaluate('window.kept377===document.querySelector(".dv2-target")');pg.locator(f'.dv2-target [data-dvid="{target["id"]}"]').click();assert not pg.locator('.dv375-scan').count() and not other.locator('.dv375-scan').count();pg.locator('.dv376-joker').click();assert pg.locator('.dv376-joker').get_attribute('aria-pressed')=='true';pg.screenshot(path=str(root/'v376-joker.png'));pg.locator('.dvnums button').nth(target['n']).click();pg.evaluate('''()=>{const b=document.querySelector('.dvSubmit');b.click();b.click();}''');print('submit',g['phase'],pg.evaluate('document.querySelector("#dv340").dataset.phase'),flush=True);pg.wait_for_selector('.dv375-lens',timeout=6000);print('scan1',g['phase'],flush=True);other.wait_for_selector('.dv375-lens',timeout=6000);print('scan2',g['phase'],flush=True);assert pg.locator('.dv375-lens').get_attribute('data-source').endswith('lens-7.svg');assert other.locator('.dv375-lens').get_attribute('data-source').endswith('lens-7.svg');assert g['phase']=='scanning' and not target['open'];pg.screenshot(path=str(root/'v376-scan.png'));
   # reaction during scan independent of state lock; real two-client receiver
   pg.evaluate('document.querySelector(".reaction374-open").click()');pg.locator('.reaction374-menu button').first.click();pg.wait_for_selector('.reaction374-bubble');other.wait_for_selector('.reaction374-bubble',timeout=4000)
   pg.wait_for_selector('.dv3-result',timeout=7000);other.wait_for_selector('.dv3-result',timeout=7000);assert not pg.locator('.dv375-lens').count();pg.wait_for_selector('.dv3-resolved',timeout=6000);assert target['open'];pg.screenshot(path=str(root/'v376-result.png'));pg.wait_for_selector('.dv2-actions .mint',timeout=8000);assert pg.locator('.dv2-actions button:disabled').count()==0;assert not pg.locator('.dv3-result').count();pg.screenshot(path=str(root/'v376-actions.png'));pg.evaluate('''()=>{let b=document.querySelector('.dv2-actions button');b.click();b.click()}''');pg.wait_for_function('document.querySelector("#dv340").dataset.phase==="guess"',timeout=4000);assert g['phase']=='guess' and len(g['log'])==1;print('PASS immediate continue / duplicate suppressed',flush=True)
   t2=next(t for t in dv.hand(g,1) if not t['open']);pg.locator('.dvSelect366').click();pg.locator(f'.dv2-target [data-dvid="{t2["id"]}"]').click();pg.locator('.dvnums button').nth(t2['n']).click();pg.locator('.dvSubmit').click();pg.wait_for_selector('.dv3-result',timeout=8000);pg.wait_for_selector('.dv2-actions .mint',timeout=10000);assert pg.locator('.dv2-actions .mint').is_enabled();pg.locator('.dv2-actions .mint').click();pg.wait_for_function('document.querySelector("#dv340").dataset.turn==="1"',timeout=5000);assert g['turn']==1;print('PASS immediate end after combo2',flush=True)
   # Max-hand layout 13 vs 13, both mobile viewports. All assets actually decoded.
   g['orders']=[[],[]];g['scan']=None
   for i,t in enumerate(g['tiles']):t['owner']=-1;t['open']=False;dv.insert(g,i//13,t)
   g.update(phase='guess',turn=0,due=0);pg.wait_for_timeout(1400);other.wait_for_timeout(300)
   for i,page in enumerate(pages):v=geometry(page,'full '+str(i));assert len(v['backs'])==13 and all(x[1]>0 for x in v['backs']);
   other.screenshot(path=str(root/'v376-small-full.png'));print('ERRORS',errors);assert not errors,errors
   print('PASS browser 377: two clients, subpath assets, 4/13 blocks, scan before reveal, reactions, viewport layout')
   br.close()
 finally:srv.shutdown()
