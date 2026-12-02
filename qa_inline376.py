from pathlib import Path
import re,base64,json,mimetypes
p=Path(__file__).resolve().parent; s=(p/'index.html').read_text(); assets={str(f.relative_to(p)): 'data:'+ (mimetypes.guess_type(f)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in (p/'art').iterdir() if f.suffix.lower() in ('.webp','.png','.svg','.jpg','.mp3','.wav','.jpeg')};
# Inline CSS URL paths only and serve all runtime asset paths from a mapping. No production changes.
def css_urls(css,art=False):
 def conv(m):
  u=m.group(1).strip('"\'').split('?')[0]; key=u.lstrip('/'); key=('art/'+key) if art and not key.startswith('art/') else key
  return 'url('+assets[key]+')' if key in assets else m.group(0)
 return re.sub(r'url\(([^)]+)\)',conv,css)
s=re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">',lambda m:'<style>'+css_urls((p/m.group(1)).read_text(),True)+'</style>',s)
s=re.sub(r'<script([^>]*?) src="([^"?]+)[^"]*"[^>]*></script>',lambda m: '' if 'type="module"' in m.group(1) else '<script>'+(p/m.group(2)).read_text().replace('</script>','<\\/script>')+'</script>',s)
# avoid expanding all asset data in CSS twice; external CDN module skipped (not required for DV).
# Image rewriting via JS DOM setter; explicit source retained for QA.
pre='''<script>const __assets=ASSETS;const __store={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>__store[k]??null,setItem:(k,v)=>__store[k]=String(v),removeItem:k=>delete __store[k]}});Object.defineProperty(window,'sessionStorage',{value:localStorage});
function __asset(u){let k=String(u).replace(/^\\/?(?:play\\/)?/,'').split('?')[0];return __assets[k]||u}
const srcD=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:srcD.get,set(v){this.dataset.source=v;srcD.set.call(this,__asset(v))}});
const htmlD=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:htmlD.get,set(v){htmlD.set.call(this,String(v).replace(/src="(art\\/[^" ]+)"/g,(m,u)=>`data-source="${u}" src="${__asset(u)}"`))}});
const __fetch=window.fetch;window.fetch=async(url,opt)=>{if(String(url).includes('/api')){let r=await window.__api(opt?.body||'{}');return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}})}let a=__asset(url);if(a!==url)return __fetch(a,opt);return new Response('',{status:404})};</script>'''.replace('ASSETS',json.dumps(assets))
s=s.replace('<head>','<head>'+pre,1)
# existing page styles refer to art path; replace in style blocks only
s=re.sub(r'<style>(.*?)</style>',lambda m:'<style>'+css_urls(m.group(1))+'</style>',s,flags=re.S)
(p/'test376-inline.html').write_text(s)
