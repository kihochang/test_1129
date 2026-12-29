import os, sqlite3, re, hashlib
from contextlib import contextmanager
import balloon_yearend
THRESHOLDS=(0,5,10,15,20,25,30,35)
MISSIONS=(None,"easy","normal","hard","expert","master","master","master")
NEED=(0,1,1,1,1,1,2,3)

URL=os.getenv('DATABASE_URL')
@contextmanager
def db():
    if URL:
        from dbpool374 import connect
        with connect(URL) as conn:
            yield conn
        return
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
    balloon_yearend.init(c, execute)
    execute(c,'CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, ai INTEGER NOT NULL DEFAULT 0, versus INTEGER NOT NULL DEFAULT 0, effect INTEGER NOT NULL DEFAULT 0)')
    execute(c,'CREATE TABLE IF NOT EXISTS wins (id TEXT PRIMARY KEY)')
    for col,default in [('points','-1'),('tier','0'),('mission','0'),('losses','0'),('passed','-1'),('progress','0'),('preferred','-1')]:
        if URL: execute(c,f'ALTER TABLE profiles ADD COLUMN IF NOT EXISTS {col} INTEGER NOT NULL DEFAULT {default}')
        elif col not in [r[1] for r in execute(c,'PRAGMA table_info(profiles)')]: execute(c,f'ALTER TABLE profiles ADD COLUMN {col} INTEGER NOT NULL DEFAULT {default}')
    execute(c,'UPDATE profiles SET points=ai+versus WHERE points=-1')
    # Legacy saves: current achieved tier is the only provable prior promotion.
    execute(c,'UPDATE profiles SET passed=tier, progress=mission, preferred=effect WHERE passed=-1')
def account(token):
    if not isinstance(token,str) or not re.fullmatch('[a-f0-9]{64}',token):raise ValueError('account')
    key=hashlib.sha256(token.encode()).hexdigest()
    with db() as c:execute(c,'INSERT INTO profiles(id,points,passed,preferred) VALUES (?,0,0,0) ON CONFLICT DO NOTHING',(key,))
    return key
BOT_TIERS={'easy':0,'normal':2,'hard':3,'expert':4,'master':6}
def profile(key, difficulty=None, conn=None):
    if key is None:
        t=BOT_TIERS.get(difficulty,0)
        return dict(ai=0,versus=0,wins=0,tier=t,effect=t,points=THRESHOLDS[t],mission=0,losses=0,bot=True,passed=t)
    if conn is None:
        with db() as c:return profile(key,difficulty,c)
    ai,versus,effect,points,tier,mission,losses,passed,progress,preferred=execute(conn,'SELECT ai,versus,effect,points,tier,mission,losses,passed,progress,preferred FROM profiles WHERE id=?',(key,)).fetchone()
    return dict(ai=ai,versus=versus,wins=ai+versus,tier=tier,effect=min(effect,tier),points=points,mission=progress if tier==passed else 0,losses=losses,passed=passed,progress=progress,preferred=preferred)
def profiles(keys,difficulty=None):
    with db() as c:return [profile(key,difficulty,c) for key in keys]
def eligible(p,target,difficulty):
    return type(target) is int and 1<=target<=7 and target==p['tier']+1 and target>p['passed'] and p['points']>=THRESHOLDS[target] and difficulty==MISSIONS[target]
def select(key,effect):
    if type(effect)!=int or not 0<=effect<=profile(key)['tier']:raise ValueError('locked effect')
    with db() as c:execute(c,'UPDATE profiles SET effect=?,preferred=? WHERE id=?',(effect,effect,key))
    return profile(key)
def award(g):
    with db() as c:
        result=execute(c,'INSERT INTO wins(id) VALUES (?) ON CONFLICT DO NOTHING',(g['round_id'],))
        if not result.rowcount:return
        balloon_yearend.record(c, execute, g)
        g['rank_before']=[profile_snapshot(c,k,g.get('ai')) for k in g['accounts']]
        for i,key in enumerate(g['accounts']):
            if key is None:continue
            ai,versus,effect,points,tier,losses,passed,progress,preferred=execute(c,'SELECT ai,versus,effect,points,tier,losses,passed,progress,preferred FROM profiles WHERE id=?',(key,)).fetchone()
            won=i==g['winner']; target=g.get('promotion',0)
            if target:
                if won and eligible(dict(tier=tier,passed=passed,points=points),target,g.get('ai')):
                    progress+=1
                    if progress>=NEED[target]:
                        passed=tier=target;progress=0;preferred=target
            else:
                points=max(0,points+(1 if won else -1))
                if won:ai+=bool(g.get('ai'));versus+=not bool(g.get('ai'))
                else:losses+=1
                tier=max(j for j in range(passed+1) if THRESHOLDS[j]<=points)
            effect=min(max(0,preferred),tier)
            execute(c,'UPDATE profiles SET ai=?,versus=?,effect=?,points=?,tier=?,mission=?,losses=?,passed=?,progress=?,preferred=? WHERE id=?',(ai,versus,effect,points,tier,progress,losses,passed,progress,preferred,key))
        g['rank_after']=[profile_snapshot(c,k,g.get('ai')) for k in g['accounts']]
def profile_snapshot(c,key,difficulty):
    if key is None:return profile(None,difficulty)
    points,tier,effect,passed,progress=execute(c,'SELECT points,tier,effect,passed,progress FROM profiles WHERE id=?',(key,)).fetchone()
    return dict(points=points,tier=tier,effect=effect,passed=passed,progress=progress,mission=progress if tier==passed else 0)
def test_rank(token,pin,delta):
    # Private two-player project: restore owner-requested test controls. Set ENABLE_BALLOON_TEST=0 to disable.
    if os.getenv('ENABLE_BALLOON_TEST','1')=='0':raise ValueError('disabled')
    if type(delta) is not int or not -1001<=delta<=1000:raise ValueError('delta')
    key=account(token)
    with db() as c:
        points,tier,passed,progress,preferred=execute(c,'SELECT points,tier,passed,progress,preferred FROM profiles WHERE id=?',(key,)).fetchone()
        if delta==-1001:points=tier=passed=progress=preferred=0
        elif delta==0:
            if not eligible(dict(tier=tier,passed=passed,points=points),tier+1,MISSIONS[min(7,tier+1)]):raise ValueError('locked')
            progress+=1
            if progress>=NEED[tier+1]:tier+=1;passed=preferred=tier;progress=0
        else:
            points=max(0,points+delta);tier=max(j for j in range(passed+1) if THRESHOLDS[j]<=points)
        execute(c,'UPDATE profiles SET points=?,tier=?,passed=?,mission=?,progress=?,preferred=?,effect=? WHERE id=?',(points,tier,passed,progress,progress,preferred,min(tier,preferred),key))
    return profile(key)


def yearend_action(token, action, theme=None):
    key = account(token)
    with db() as c:
        if action == 'yearend_status':
            return balloon_yearend.status(c, execute, key)
        if action == 'yearend_claim':
            return balloon_yearend.claim(c, execute, key)
        if action == 'yearend_theme':
            return balloon_yearend.select(c, execute, key, theme)
        raise ValueError('event action')
