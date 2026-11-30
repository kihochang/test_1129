import os, sqlite3, re, hashlib
from contextlib import contextmanager
THRESHOLDS=(0,5,15,30,50,80,120,200)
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
    execute(c,'CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, ai INTEGER NOT NULL DEFAULT 0, versus INTEGER NOT NULL DEFAULT 0, effect INTEGER NOT NULL DEFAULT 0)')
    execute(c,'CREATE TABLE IF NOT EXISTS wins (id TEXT PRIMARY KEY)')
def account(token):
    if not isinstance(token,str) or not re.fullmatch('[a-f0-9]{64}',token):raise ValueError('account')
    key=hashlib.sha256(token.encode()).hexdigest()
    with db() as c:execute(c,'INSERT INTO profiles(id) VALUES (?) ON CONFLICT DO NOTHING',(key,))
    return key
def profile(key):
    if key is None:return dict(ai=0,versus=0,wins=0,tier=0,effect=0)
    with db() as c:ai,versus,effect=execute(c,'SELECT ai,versus,effect FROM profiles WHERE id=?',(key,)).fetchone()
    wins=ai+versus;return dict(ai=ai,versus=versus,wins=wins,tier=max(i for i,t in enumerate(THRESHOLDS) if wins>=t),effect=effect)
def select(key,effect):
    assert type(effect)==int and 0<=effect<=profile(key)['tier']
    with db() as c:execute(c,'UPDATE profiles SET effect=? WHERE id=?',(effect,key))
    return profile(key)
def award(g):
    key=g['accounts'][g['winner']]
    if key is None:return
    with db() as c:
        result=execute(c,'INSERT INTO wins(id) VALUES (?) ON CONFLICT DO NOTHING',(g['round_id'],))
        if result.rowcount:
            col='ai' if g.get('ai') else 'versus'
            execute(c,f'UPDATE profiles SET {col}={col}+1 WHERE id=?',(key,))
