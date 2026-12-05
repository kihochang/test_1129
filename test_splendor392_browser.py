from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import mimetypes
p=Path(__file__).resolve().parent
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(390,844),(320,568),(430,932)]:
  page=b.new_page(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=True,has_touch=True); errors=[]; failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   f=p/urlsplit(r.request.url).path.lstrip('/')
   if not f.is_file():return r.fulfill(status=404,body='')
   # deliberately block essential image paths: bundled assets must still show.
   if f.name.startswith(('sp390-card-','sp390-noble-','sp392-')):failed.append(f.name);return r.fulfill(status=404,body='')
   return r.fulfill(path=str(f),content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
  import re,base64,json
  html=(p/'splendor.html').read_text()
  html=re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">',lambda m:'<style>'+ (p/m[1]).read_text()+'</style>',html)
  html=re.sub(r'<script src="([^"?]+)[^"]*"></script>',lambda m:'<script>'+ (p/m[1]).read_text().replace('</script>','<\\/script>')+'</script>',html)
  # Sandbox blocks network. Inline unchanged supporting art only, never bundled card/noble/gem/title art.
  support={f'art/{f.name}':'data:'+ (mimetypes.guess_type(f)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (p/'art').iterdir() if f.suffix in ('.webp','.svg','.png') and f.name.startswith(('rank31','difficulty31','emote355','ai-title'))}
  js="const sm=new Map([['pgName30','공통닉네임'],['sp390-speed','0.1']]);Object.defineProperty(window,'localStorage',{value:{getItem:k=>sm.get(k)??null,setItem:(k,v)=>sm.set(k,String(v))}});const sup="+json.dumps(support)+";new MutationObserver(()=>{for(let e of document.querySelectorAll('img[src]')){let k=e.getAttribute('src');if(sup[k])e.src=sup[k]}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});"
  html=html.replace('<head>','<head><script>'+js+'</script>');page.set_content(html,wait_until='domcontentloaded');page.wait_for_selector('.menu')
  page.click('[data-act=online-join]');assert page.locator('#nickname390').count()==0;page.click('[data-act=close]')
  page.click('[data-act=settings]');assert page.locator('#nickname390').count()==0;assert '공통닉네임' in page.locator('.sharedName392').inner_text();page.click('[data-act=settings-save]')
  page.click('[data-act=solo]');assert page.locator('#nickname390').count()==0;page.click('[data-act="difficulty:0"]');page.click('[data-act="startAI:0"]');page.wait_for_selector('.board390');assert '공통닉네임' in page.locator('.player.me .pname390').inner_text()
  res=page.evaluate('''async()=>{let els=[...document.querySelectorAll('.cardArt,.nobleArt')],u=els.map(e=>getComputedStyle(e).backgroundImage.match(/url\\(["']?(.*?)["']?\\)/)?.[1]);return await Promise.all(u.map(async x=>{if(!x)return false;let im=new Image();im.src=x;try{await im.decode();return im.naturalWidth>0}catch{return false}}))}''');assert all(res) and len(res)==15,res
  for _ in range(2):page.click('[data-bank="0"]')
  assert page.locator('[data-bank="0"] .pick').inner_text()=='2';page.click('[data-act=take]');page.wait_for_selector('.gemMotion392 img[alt="오닉스"]');page.wait_for_timeout(130);assert page.locator('.gemMotion392 img[alt="오닉스"]').count()==2
  page.wait_for_timeout(650);assert page.locator('.player.me [data-inv="0-0"] .n').inner_text()=='2';assert page.locator('[data-bank="0"] .qty').inner_text()=='2';assert page.locator('.motion392').count()==0
  print('black take + images + name',width,height,'PASS',flush=True)
  # fresh game fixture for actual purchase action (card with prestige and cost <=10)
  page.click('[data-act=leave]');page.click('[data-act=exit]')
  page.evaluate('''()=>{const E=window.Splendor,ng=E.newGame;E.newGame=(...a)=>{let s=ng(...a);let c=E.cards.find(c=>c.tier===1&&c.points>0&&c.cost.every(n=>n<=4)&&E.sum(c.cost)<=10&&c.cost[0]>0);let row=s.board[1],d=s.decks[1];if(!row.includes(c.id)){let idx=d.indexOf(c.id);d[idx]=row[0];row[0]=c.id} s.players[0].tokens=[...c.cost,0];s.bank=s.bank.map((n,i)=>n-s.players[0].tokens[i]);window.testCard=c;return s}}''')
  page.click('[data-act=solo]');page.click('[data-act="startAI:0"]');c=page.evaluate('window.testCard');id=c['id'];page.click(f'.market [data-card="{id}"]');page.click(f'[data-act="buy:{id}"]');page.wait_for_selector('.holdMotion392');page.wait_for_selector('.gemMotion392');assert page.locator('.awaitDeal392').count()==1
  page.wait_for_selector('.cardMotion392');assert page.locator('.starMotion392').count()==1
  page.wait_for_selector('.dealMotion392');page.wait_for_timeout(400)
  assert page.locator(f'.player.me [data-bonus="0-{c["color"]}"]').inner_text()=='+1';assert str(c['points'])+'/15' in ''.join(page.locator('.player.me .pscore b').inner_text().split());assert page.locator(f'.market [data-card="{id}"]').count()==0
  assert page.locator('.motion392').count()==0;assert page.locator('.awaitDeal392').count()==0
  assert page.evaluate("localStorage.getItem('pgName30')")=='공통닉네임';assert not errors,errors;assert not failed,failed
  print('purchase payment→card→score→refill',width,height,'PASS',flush=True);page.close()
 b.close()
