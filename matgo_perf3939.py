"""v3.9.39: transform the actual served Matgo page, cache content-addressed artwork."""
import base64
import hashlib
import re
from functools import lru_cache

@lru_cache(maxsize=1)
def optimize(page):
    assets={}
    def asset(m):
        data=base64.b64decode(m.group(1),validate=True)
        if data[:4]!=b'RIFF' or data[8:12]!=b'WEBP':
            raise ValueError('invalid WebP')
        key=hashlib.sha256(data).hexdigest()
        assets[key]=data
        return ('/art/perf3939/'+key+'.webp?v='+key[:12]).encode()
    page=re.sub(rb'data:image/webp;base64,([A-Za-z0-9+/=]+)',asset,page)
    pairs=[
      ("$('aiHand').innerHTML=s.hand[1].map(()=>img(art.back)).join('');","const oppBack3939=opponentBack3939();const oppHand3939=$('aiHand');const oppSig3939=JSON.stringify([s.hand[1].length,oppBack3939]);if(oppHand3939.dataset.skinSig3939!==oppSig3939||oppHand3939.children.length!==s.hand[1].length){oppHand3939.innerHTML=s.hand[1].map(()=>img(oppBack3939)).join('');oppHand3939.dataset.skinSig3939=oppSig3939}"),
      ("const opponent=equipped3910();$('aiHand').querySelectorAll('img').forEach(im=>im.src=opponent?.back||originalBack3910)",""),
      ("let legendMode3928='high'","let legendMode3928='low'"),
      ("if(localStorage.getItem('matgoLegendQuality')==='low')legendMode3928='low'","if(localStorage.getItem('matgoLegendQuality')==='high')legendMode3928='high'"),
      ("if(now-legendLast3930>=33)","if(now-legendLast3930>=66)"),
      ("length:152","length:64"),
      ("legendMode3928==='low'?.75:1.5,devicePixelRatio||1,1440/w","legendMode3928==='low'?.75:1,devicePixelRatio||1,960/w,540/h"),
      ("const n=s.tier===4?32:17;","const n=legendMode3928==='low'?6:s.tier===4?18:10;"),
      ("if(mgAuth)mgTimer=setTimeout(mgPoll,350)","if(mgAuth)mgTimer=setTimeout(mgPoll,document.hidden?4000:mgView?.phase==='wait'?1000:650)"),
      ("if(!opts.sound||audio.state!=='running')return;const v=audio.createBufferSource()","if(!opts.sound||audio.state!=='running'||activeSounds.size>=8)return;const v=audio.createBufferSource()"),
      ("shake=held.length===3&&!floor.length","shake=held.length>=3&&!floor.length"),
      ("const room=Math.max(100,el.clientHeight-74);","const room=Math.max(0,el.clientHeight-94);"),
      ("Math.floor(room/rows/2.75)","Math.max(8,Math.floor(room/rows/2.85))"),
      ("arrow=Math.max(13,Math.round(tileW*.60))","arrow=Math.max(5,Math.round(tileW*.60))"),
    ]
    for old,new in pairs:
        a,b=old.encode(),new.encode()
        if page.count(a)!=1:raise ValueError('perf3939 marker: '+old)
        page=page.replace(a,b,1)
    css=b'<style>html[data-quality="low"] .legendMotion3930{display:none!important}html[data-quality="low"] .skinshine3910:after{animation:none!important;display:none}html[data-quality="low"] #stage .event5{filter:none!important}#stage #missionBox{contain:paint;isolation:isolate;overflow:hidden!important}#stage #missionBox .mission-cards{min-height:0;overflow:hidden!important}#stage #missionBox .mission-head,#stage #missionBox small{flex-shrink:0}</style>'
    page=page.replace(b'</head>',css+b'</head>',1)
    return page,assets
