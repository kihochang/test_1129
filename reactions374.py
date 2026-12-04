import time
def reaction(g,p,send,d):
    now=time.monotonic()
    events=g.setdefault("reaction374",[])
    if send:
        assert g.get("phase") not in ("wait","closed")
        i=d.get("emote");assert type(i) is int and 0<=i<11
        last=g.setdefault("reaction_at374",[-100,-100]);assert now-last[p]>=2.8
        last[p]=now;g["reaction_seq374"]=g.get("reaction_seq374",0)+1
        events.append(dict(id=g["reaction_seq374"],actor=p,emote=i,at=now))
    g["reaction374"]=events=[e for e in events[-20:] if now-e["at"]<5]
    return dict(round=g.get("round_id"),me=p,events=[{k:v for k,v in e.items() if k!="at"} for e in events])
