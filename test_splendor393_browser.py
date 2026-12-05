from playwright.sync_api import sync_playwright
from pathlib import Path
import re, json,base64,mimetypes
from PIL import Image,ImageChops
p=Path(__file__).resolve().parent
for name in [f'sp393-gem-{i}.webp' for i in range(5)]+['sp393-prism.webp']:
 im=Image.open(p/'art'/name);assert im.n_frames>=24
 a=im.convert('RGBA');im.seek(im.n_frames//4);assert ImageChops.difference(a.convert('RGB'),im.convert('RGB')).getbbox(),name
 print(name,im.n_frames,flush=True)
html=(p/'splendor.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">',lambda m:'<style>'+ (p/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"?]+)[^"]*"></script>',lambda m:'<script>'+ (p/m[1]).read_text().replace('</script>','<\\/script>')+'</script>',html)
support={f'art/{f.name}':'data:'+ (mimetypes.guess_type(f)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (p/'art').iterdir() if f.suffix in ('.webp','.svg','.png') and f.name.startswith(('rank31','difficulty31','emote355','ai-title','pt378-cd89e9a2b304dae5'))}
js="const sm=new Map([['pgName30','테스트'],['sp390-speed','1']]);Object.defineProperty(window,'localStorage',{value:{getItem:k=>sm.get(k)??null,setItem:(k,v)=>sm.set(k,String(v))}});const sup="+json.dumps(support)+";new MutationObserver(()=>{for(let e of document.querySelectorAll('img[src]')){let k=e.getAttribute('src');if(sup[k])e.src=sup[k]}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});"
html=html.replace('<head>','<head><script>'+js+'</script>')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);
 for width,height in [(320,568),(390,844),(430,932)]:
  page=b.new_page(viewport={'width':width,'height':height},device_scale_factor=1,is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='domcontentloaded');page.wait_for_selector('.menu');page.set_default_timeout(4500)
  for act in ['online-create','online-join']:
   page.click(f'[data-act="{act}"]');assert page.locator('#serveraddr, details').count()==0;page.click('[data-act=close]')
  page.click('[data-act=solo]');assert page.locator('.aiSpeedSetup378 button').all_text_contents()==['1×','1.5×','2×'];page.click('[data-act="difficulty:0"]');page.click('[data-act="startAI:0"]');page.wait_for_selector('.board390');assert '내 차례' in page.locator('.turn393').inner_text();assert page.locator('.oppName378 .aiSpeed378').count()==1
  page.click('[data-act="speed:1.5"]');assert page.locator('[data-speed="1.5"]').get_attribute('aria-pressed')=='true';page.click('[data-act="speed:1"]');
  # repeated touchscreen taps must retain the same button node
  page.evaluate('window.blackBtn=document.querySelector(\'[data-bank="0"]\')'); el=page.locator('[data-bank="0"]');el.tap();el.tap();assert page.evaluate('window.blackBtn===document.querySelector(\'[data-bank="0"]\')');assert el.locator('.pick').inner_text()=='2';assert page.locator('[data-act=take]').count()==1
  el.tap();assert el.locator('.pick').count()==0;el.tap();el.tap();page.click('[data-act=take]');page.wait_for_selector('.gemMotion392');page.wait_for_timeout(620);assert page.locator('[data-inv="0-0"] .n').inner_text()=='2';assert el.locator('.qty').inner_text()=='2';assert '상대 차례' in page.locator('.turn393').inner_text();
  # stable layout within viewport and distinct joker well
  assert page.evaluate('''()=>{let a=document.querySelector('.normalBank393').getBoundingClientRect(),b=document.querySelector('.jokerWell393').getBoundingClientRect(),c=document.querySelector('.player.me').getBoundingClientRect();return a.right<b.left&&c.bottom<=innerHeight+1}''')
  page.click('[data-act=leave]');page.click('[data-act=exit]');
  # fixture with buyable card and 2 black remaining (official restriction)
  page.evaluate('''()=>{const E=window.Splendor,ng=E.newGame;E.newGame=(...a)=>{let s=ng(...a);let c=E.cards.find(c=>c.tier===1&&c.points>0&&c.cost.every(n=>n<=4)&&E.sum(c.cost)<=10&&c.cost[0]===2);if(!c)c=E.cards.find(c=>c.points>0&&c.cost.every(n=>n<=4)&&E.sum(c.cost)<=10&&c.cost[0]>0);let row=s.board[c.tier],d=s.decks[c.tier];if(!row.includes(c.id)){let idx=d.indexOf(c.id);d[idx]=row[0];row[0]=c.id} s.players[0].tokens=[...c.cost,0];s.bank=s.bank.map((n,i)=>n-s.players[0].tokens[i]);window.testCard=c;return s}}''');
  page.click('[data-act=solo]');page.click('[data-act="difficulty:0"]');page.click('[data-act="startAI:0"]');c=page.evaluate('window.testCard');id=c['id'];assert page.locator(f'.market [data-card="{id}"].canbuy').count()==1
  if width==390:page.screenshot(path='/mnt/data/splendor393_board.png')
  if c['cost'][0]<4 and c['cost'][0]>0:
   el=page.locator('[data-bank="0"]');el.tap();el.tap();assert el.locator('.pick').count()==0;assert page.locator('[data-act=take]').count()==0
  page.click(f'.market [data-card="{id}"]');page.click(f'[data-act="buy:{id}"]');page.wait_for_selector('.holdMotion392');page.wait_for_selector('.gemMotion392');page.wait_for_selector('.cardMotion392');page.wait_for_selector('.dealMotion392');page.wait_for_timeout(560);assert page.locator(f'.player.me [data-bonus="0-{c["color"]}"]').inner_text()=='+1';assert page.locator('.awaitDeal392').count()==0;assert not errors,errors
  print(width,height,'PASS',flush=True);page.close()
 b.close()
