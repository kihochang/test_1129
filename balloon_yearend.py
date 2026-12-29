"""2026 Balloon Cup year-end event. Server-authoritative, account-scoped."""
import time
from datetime import datetime, timezone, timedelta

KST = timezone(timedelta(hours=9))
START = int(datetime(2026, 12, 29, tzinfo=KST).timestamp())
END = int(datetime(2027, 1, 1, tzinfo=KST).timestamp())
LEVELS = ('easy', 'normal', 'hard', 'expert', 'master')


def init(c, execute):
    execute(c, 'CREATE TABLE IF NOT EXISTS balloon_yearend26_wins (account_id TEXT NOT NULL, difficulty TEXT NOT NULL, PRIMARY KEY(account_id,difficulty))')
    execute(c, "CREATE TABLE IF NOT EXISTS balloon_yearend26_rewards (account_id TEXT PRIMARY KEY, theme TEXT NOT NULL DEFAULT 'purin')")


def record(c, execute, game, now=None):
    now = time.time() if now is None else now
    level = game.get('ai')
    if not START <= now < END or level not in LEVELS or game.get('phase') != 'over' or game.get('forfeit') is not None:
        return
    accounts = game.get('accounts', ())
    winner = game.get('winner')
    if len(accounts) != 2 or winner not in (0, 1) or not accounts[winner] or accounts[1-winner] is not None:
        return
    execute(c, 'INSERT INTO balloon_yearend26_wins(account_id,difficulty) VALUES (?,?) ON CONFLICT DO NOTHING', (accounts[winner], level))


def status(c, execute, key, now=None):
    now = time.time() if now is None else now
    wins = {r[0] for r in execute(c, 'SELECT difficulty FROM balloon_yearend26_wins WHERE account_id=?', (key,))}
    reward = execute(c, 'SELECT theme FROM balloon_yearend26_rewards WHERE account_id=?', (key,)).fetchone()
    complete = all(level in wins for level in LEVELS)
    return dict(server_now=int(now*1000), deadline=END*1000, active=START <= now < END,
                wins=[level for level in LEVELS if level in wins], complete=complete,
                owned=reward is not None, claimable=complete and reward is None,
                theme=reward[0] if reward else 'purin')


def claim(c, execute, key):
    current = status(c, execute, key)
    if not current['complete']:
        raise ValueError('미션을 모두 달성해야 해요.')
    execute(c, 'INSERT INTO balloon_yearend26_rewards(account_id) VALUES (?) ON CONFLICT DO NOTHING', (key,))
    return status(c, execute, key)


def select(c, execute, key, theme):
    if theme not in ('purin', 'rilakkuma'):
        raise ValueError('테마를 확인해 주세요.')
    if not status(c, execute, key)['owned']:
        raise ValueError('테마를 먼저 획득해 주세요.')
    execute(c, 'UPDATE balloon_yearend26_rewards SET theme=? WHERE account_id=?', (theme, key))
    return status(c, execute, key)
