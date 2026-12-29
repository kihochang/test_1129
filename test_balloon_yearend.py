import sqlite3
import unittest
import balloon_yearend as event


class EventTest(unittest.TestCase):
    def setUp(self):
        self.c = sqlite3.connect(':memory:')
        self.execute = lambda c, sql, args=(): c.execute(sql, args)
        event.init(self.c, self.execute)
        self.game = dict(phase='over', ai='easy', accounts=['a', None], winner=0)

    def tearDown(self):
        self.c.close()

    def record(self, now, **changes):
        event.record(self.c, self.execute, dict(self.game, **changes), now)

    def status(self, key='a', now=event.START):
        return event.status(self.c, self.execute, key, now)

    def test_boundaries_and_valid_wins(self):
        self.record(event.START-1)
        self.record(event.END)
        self.record(event.START, winner=1)
        self.record(event.START, accounts=['a', 'b'])
        self.record(event.START, forfeit=1)
        self.record(event.START, phase='play')
        self.assertEqual(self.status()['wins'], [])
        self.record(event.START)
        self.record(event.END-0.001)
        self.assertEqual(self.status()['wins'], ['easy'])
        self.assertEqual(self.status('b')['wins'], [])
        self.assertFalse(self.status(now=event.END)['active'])

    def test_claim_and_theme_persist(self):
        with self.assertRaises(ValueError):
            event.claim(self.c, self.execute, 'a')
        with self.assertRaises(ValueError):
            event.select(self.c, self.execute, 'a', 'rilakkuma')
        for level in event.LEVELS:
            self.record(event.END-1, ai=level)
        self.assertTrue(self.status(now=event.END)['claimable'])
        self.assertTrue(event.claim(self.c, self.execute, 'a')['owned'])
        event.select(self.c, self.execute, 'a', 'rilakkuma')
        self.assertEqual(event.claim(self.c, self.execute, 'a')['theme'], 'rilakkuma')
        self.assertFalse(self.status(now=event.END)['claimable'])
        self.assertFalse(self.status('b')['owned'])
        self.assertEqual(event.select(self.c, self.execute, 'a', 'purin')['theme'], 'purin')


if __name__ == '__main__':
    unittest.main()
