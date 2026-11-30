import os, sqlite3, re, hashlib
from contextlib import contextmanager
THRESHOLDS=(0,5,10,15,20,25,30,35)
MISSIONS=(None,"easy","normal","hard","expert","master","master","master")
NEED=(0,1,1,1,1,1,2,3)

URL=os.getenv('DATABASE_URL')
@contextmanager
def db():
    if URL:
        import psycopg
        conn=psycopg.connect(URL)
    else:
        conn=sqlite3.connect(os.getenv('RANK_DB','ranks.sqlite3'))
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback();raise
    finally:conn.close()
def execute(c,sql,args=()):return c.execute(sql.replace('?', '%s') if URL else sql,args)
with db() as c:
    execute(c,'CREATE TABLE IF NOT EXISTS dv_profiles (id TEXT PRIMARY KEY, ai INTEGER NOT NULL DEFAULT 0, versus INTEGER NOT NULL DEFAULT 0, effect INTEGER NOT NULL DEFAULT 0)')
    execute(c,'CREATE TABLE IF NOT EXISTS dv_wins (id TEXT PRIMARY KEY)')
    for col,default in [('points','-1'),('tier','0'),('mission','0'),('losses','0')]:
        if URL: execute(c,f'ALTER TABLE dv_profiles ADD COLUMN IF NOT EXISTS {col} INTEGER NOT NULL DEFAULT {default}')
        elif col not in [r[1] for r in execute(c,'PRAGMA table_info(dv_profiles)')]: execute(c,f'ALTER TABLE dv_profiles ADD COLUMN {col} INTEGER NOT NULL DEFAULT {default}')
    execute(c,'UPDATE dv_profiles SET points=ai+versus WHERE points=-1')
def account(token):
    if not isinstance(token,str) or not re.fullmatch('[a-f0-9]{64}',token):raise ValueError('account')
    key=hashlib.sha256(token.encode()).hexdigest()
    with db() as c:execute(c,'INSERT INTO dv_profiles(id,points) VALUES (?,0) ON CONFLICT DO NOTHING',(key,))
    return key
def profile(key):
    if key is None:return dict(ai=0,versus=0,wins=0,tier=0,effect=0,points=0,mission=0,losses=0,bot=True)
    with db() as c:ai,versus,effect,points,tier,mission,losses=execute(c,'SELECT ai,versus,effect,points,tier,mission,losses FROM dv_profiles WHERE id=?',(key,)).fetchone()
    return dict(ai=ai,versus=versus,wins=ai+versus,tier=tier,effect=min(effect,tier),points=points,mission=mission,losses=losses)
def select(key,effect):
    assert type(effect)==int and 0<=effect<=profile(key)['tier']
    with db() as c:execute(c,'UPDATE dv_profiles SET effect=? WHERE id=?',(effect,key))
    return profile(key)
def award(g):
    with db() as c:
        result=execute(c,'INSERT INTO dv_wins(id) VALUES (?) ON CONFLICT DO NOTHING',(g['round_id'],))
        if not result.rowcount:return
        for i,key in enumerate(g['accounts']):
            if key is None:continue
            ai,versus,effect,points,tier,mission,losses=execute(c,'SELECT ai,versus,effect,points,tier,mission,losses FROM dv_profiles WHERE id=?',(key,)).fetchone()
            won=i==g['winner']; old=points
            points=max(0,points+(1 if won else -1))
            if won:
                ai+=bool(g.get('ai'));versus+=not bool(g.get('ai'))
                if tier<7 and g.get('ai')==MISSIONS[tier+1] and (old>=THRESHOLDS[tier+1] and g.get('promotion')==tier+1):
                    mission+=1
                if tier<7 and points>=THRESHOLDS[tier+1] and mission>=NEED[tier+1]:tier+=1;mission=0;effect=tier
            else:
                losses+=1
                while tier and points<THRESHOLDS[tier]:tier-=1;mission=0
                effect=min(effect,tier)
            execute(c,'UPDATE dv_profiles SET ai=?,versus=?,effect=?,points=?,tier=?,mission=?,losses=? WHERE id=?',(ai,versus,effect,points,tier,mission,losses,key))

# Temporary, opt-in test controls. Never enabled without a server-side PIN.
def test_rank(token, pin, delta):
    import hmac
    secret=os.getenv('RANK_TEST_PIN','')
    if not secret or not isinstance(pin,str) or not hmac.compare_digest(secret,pin):raise ValueError('test disabled')
    if type(delta) is not int or delta not in (-1,0,1):raise ValueError('delta')
    key=account(token)
    with db() as c:
        points,tier,mission,effect=execute(c,'SELECT points,tier,mission,effect FROM dv_profiles WHERE id=?',(key,)).fetchone()
        if delta==0:
            if tier>=7 or points<THRESHOLDS[tier+1]:raise ValueError('promotion locked')
            mission+=1
            if mission>=NEED[tier+1]:tier+=1;mission=0;effect=tier
        else:
            points=max(0,points+delta)
            while tier and points<THRESHOLDS[tier]:tier-=1;mission=0
            effect=min(effect,tier)
        execute(c,'UPDATE dv_profiles SET points=?,tier=?,mission=?,effect=? WHERE id=?',(points,tier,mission,effect,key))
    return profile(key)
