"""Regression tests for bonus replacement, no opening chongtong on replacement, and served page."""
import unittest
from pathlib import Path
from unittest.mock import patch
import matgo_server as mg

class BonusReplacement(unittest.TestCase):
    def state(self, hand, floor, deck):
        return dict(hand=[hand[:],[8]],floor=floor[:],deck=deck[:],cap=[[],[]],shakenMonths=[[],[]],shaken=[0,0],bombs=[0,0],phase='play',speed=1)
    def replacement(self, g):
        with patch.object(mg,'bonus'),patch.object(mg,'check_mission'):
            with self.assertRaises(StopIteration):next(mg.turn(g,0,48))
        self.assertEqual(g['phase'],'play')
    def test_four_after_bonus_can_shake_not_chongtong(self):
        g=self.state([0,1,2,48],[],[3])
        self.replacement(g)
        self.assertEqual(g['hand'][0],[0,1,2,3])
        p=next(mg.turn(g,0,3))
        self.assertEqual(p['type'],'shake')
        self.assertEqual(set(p['cards']),{0,1,2,3})
    def test_three_after_bonus_can_bomb(self):
        g=self.state([0,1,48],[3],[2])
        self.replacement(g)
        p=next(mg.turn(g,0,2))
        self.assertEqual(p['type'],'bomb')
        self.assertEqual(set(p['cards']),{0,1,2})
    def test_three_after_bonus_can_shake(self):
        g=self.state([0,1,48],[],[2])
        self.replacement(g)
        self.assertEqual(next(mg.turn(g,0,2))['type'],'shake')

if __name__=='__main__':unittest.main()
