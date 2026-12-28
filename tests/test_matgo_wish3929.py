"""DB-backed regression checks for the new virtual-currency shop."""
import os
import tempfile
import unittest
from unittest.mock import patch

_temp = tempfile.TemporaryDirectory()
os.environ.pop("DATABASE_URL", None)
os.environ["RANK_DB"] = os.path.join(_temp.name, "test.sqlite3")
import ranks31
import matgo_server as matgo

class WishTest(unittest.TestCase):
    def setUp(self):
        self.account = os.urandom(32).hex()
        self.key = ranks31.account(self.account)
        matgo.api({"account": self.account, "action": "profile"})
        with ranks31.db() as conn:
            ranks31.execute(conn, "UPDATE matgo_wallet SET money=? WHERE id=?", (1000000, self.key))

    def call(self, action, request=None, **extra):
        data = {"account": self.account, "action": action, **extra}
        if request is not None:
            data["request"] = request
        return matgo.api(data)

    def test_initial_and_batch_refinement(self):
        self.assertEqual(self.call("profile")["wish"], {"common": 0, "rare": 0})
        with patch.object(matgo.secrets, "randbelow", return_value=99):
            r = self.call("skin_wish_draw", "a"*32, count=5)
            replay = self.call("skin_wish_draw", "a"*32, count=5)
        self.assertEqual(r, replay)
        self.assertEqual(r["result"]["outcomes"], ["common"]*4+["refined"])
        self.assertEqual(r["profile"]["money"], 500000)
        self.assertEqual(r["profile"]["wish"], {"common": 0, "rare": 1})
        with self.assertRaises(AssertionError):
            self.call("skin_wish_draw", "a"*32, count=1)
        self.assertEqual(self.call("profile")["money"], 500000)

    def test_fusion_and_equip(self):
        with patch.object(matgo.secrets, "randbelow", return_value=0):
            r = self.call("skin_wish_draw", "b"*32, count=5)
        self.assertEqual(r["profile"]["wish"], {"common": 0, "rare": 5})
        with patch.object(matgo.secrets, "randbelow", return_value=99):
            r = self.call("skin_wish_fuse", "c"*32, count=1)
        self.assertEqual(r["result"]["outcomes"], ["fail"])
        self.assertEqual(r["profile"]["wish"]["rare"], 4)
        with patch.object(matgo.secrets, "randbelow", side_effect=[0, 9]):
            r = self.call("skin_wish_fuse", "d"*32, count=1)
        self.assertEqual(r["result"]["index"], 9)
        self.assertEqual(r["profile"]["owned"]["45"], 1)
        self.assertEqual(r["result"]["effect"],19)
        self.assertIn(19,r["profile"]["effects"])
        with patch.object(matgo.secrets, "randbelow", side_effect=[0, 9]):
            r = self.call("skin_wish_fuse", "e"*32, count=1)
        self.assertTrue(r["result"]["duplicate"])
        self.assertEqual(r["profile"]["owned"]["45"], 2)
        self.assertEqual(r["profile"]["effects"].count(19),1)
        self.assertEqual(self.call("skin_wish_fuse", "e"*32, count=1), r)
        self.assertEqual(self.call("skin_equip", skin=45)["equipped"], 45)
        with self.assertRaises(AssertionError):
            self.call("skin_equip", skin=36)
        with self.assertRaises(AssertionError):
            self.call("skin_wish_fuse", "f"*32, count=1)
        room=self.call("solo", level=0)
        snapshot=matgo.api({"action":"state", **room})
        self.assertEqual(snapshot["skins"][0],45)
        with self.assertRaises(AssertionError):
            self.call("skin_wish_draw", "9"*32, count=1)
        matgo.api({"action":"leave", **room})

    def test_zodiac_effect_entitlement_and_independent_background(self):
        # Account with a pre-patch zodiac skin gets the effect without paying.
        with ranks31.db() as conn:
            ranks31.execute(conn,"INSERT INTO matgo_skins(id,skin,qty) VALUES (?,?,?)",(self.key,43,2))
        first=self.call("profile")
        self.assertEqual(first["effects"],[17])
        self.assertEqual(first["background_equipped"],-2)
        self.assertEqual(first["money"],1000000)
        with self.assertRaises(AssertionError):
            self.call("skin_effect_equip",effect=10)
        with self.assertRaises(AssertionError):
            self.call("skin_wish_bg_equip",background=36)
        self.assertEqual(self.call("skin_effect_equip",effect=17)["effect_equipped"],17)
        self.assertEqual(self.call("skin_wish_bg_equip",background=43)["background_equipped"],43)
        profile=self.call("skin_equip",skin=-1)
        self.assertEqual((profile["equipped"],profile["background_equipped"],profile["effect_equipped"]),(-1,43,17))
        room=self.call("solo",level=0)
        snapshot=matgo.api({"action":"state",**room})
        self.assertEqual(snapshot["backgrounds"],[43,-2])
        self.assertEqual(snapshot["effects"],[17,-1])
        self.assertEqual(snapshot["skins"],[-1,-1])
        matgo.api({"action":"leave",**room})
        self.assertEqual(self.call("skin_wish_bg_equip",background=-1)["background_equipped"],-1)
        self.assertEqual(self.call("skin_wish_bg_equip",background=-2)["background_equipped"],-2)
        # Legacy gacha only yields legacy effect IDs.
        with patch.object(matgo.secrets,"randbelow",return_value=7):
            draw=self.call("skin_effect_buy","a"*32)
        self.assertEqual(draw["effect"],7)
        self.assertEqual(draw["profile"]["effects"],[7,17])

    def test_failure_atomic_and_legacy_card_pack(self):
        with self.assertRaises(AssertionError):
            self.call("skin_wish_draw", "1"*32, count=2)
        with patch.object(matgo.secrets, "randbelow", return_value=99):
            self.call("skin_wish_draw", "2"*32, count=5)
            self.call("skin_wish_draw", "3"*32, count=5)
        with self.assertRaises(AssertionError):
            self.call("skin_wish_draw", "4"*32, count=1)
        self.assertEqual(self.call("profile")["wish"]["rare"],2)
        self.assertEqual(self.call("profile")["money"],0)
        with ranks31.db() as conn:
            ranks31.execute(conn,"UPDATE matgo_wallet SET money=30000 WHERE id=?",(self.key,))
        with patch.object(matgo.secrets,"randbelow",side_effect=[99,2]):
            r=self.call("skin_buy","5"*32)
        self.assertEqual(r["skin"],35)
        self.assertEqual(r["profile"]["money"],0)
        self.assertEqual(r["profile"]["wish"]["rare"],2)

if __name__ == "__main__":
    unittest.main()
