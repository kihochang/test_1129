from contextlib import contextmanager
from threading import Lock
_pool=None
_lock=Lock()
@contextmanager
def connect(url):
    global _pool
    try:
        from psycopg_pool import ConnectionPool
    except ImportError:
        import psycopg
        with psycopg.connect(url) as conn:yield conn
        return
    with _lock:
        if _pool is None:_pool=ConnectionPool(conninfo=url,min_size=0,max_size=4,timeout=10,open=True)
    with _pool.connection() as conn:yield conn
