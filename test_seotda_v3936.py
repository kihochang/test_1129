import os, tempfile, unittest
tmp=tempfile.TemporaryDirectory()
os.environ.pop('DATABASE_URL',None)
os.environ['RANK_DB']=os.path.join(tmp.name,'test.sqlite')
import seotda_server as sd
import matgo_server as mg
class SeotdaTest(unittest.TestCase):
    def test_mixed_and_wallet(self):
        a='a'*64;b='b'*64
        with sd.LOCK:
            r=sd.api(dict(action='create',account=a,count=5,human=2,difficulty=1,room=1))
            v=sd.api(dict(action='state',**r));self.assertEqual(v['phase'],'wait')
            q=sd.api(dict(action='join',account=b,code=r['code']))
            self.assertEqual(sd.api(dict(action='state',**r))['phase'],'wait')
            with self.assertRaises(AssertionError):sd.api(dict(action='launch',**r))
            sd.api(dict(action='ready',**q))
            sd.api(dict(action='launch',**r))
            g=sd.ROOMS[r['code']]
            self.assertEqual(len(g['players']),5)
            self.assertTrue(mg.active(g['accounts'][0]))
            self.assertEqual(g['pot'],2500)
            for i in range(2):
                v=sd.view(g,i)
                self.assertTrue(all(x['hand']==[2] for j,x in enumerate(v['players']) if i!=j))
            for _ in range(40):
                if g['phase'] in ('ended','replay'):break
                i=g['actor'];o=sd.options(g,i)[0];sd.move(g,i,o['name'])
            self.assertIn(g['phase'],('ended','replay'))
            while g['phase']=='replay':
                sd.start(g,True)
                for _ in range(40):
                    if g['phase'] in ('ended','replay'):break
                    i=g['actor'];sd.move(g,i,sd.options(g,i)[0]['name'])
            self.assertEqual(g['phase'],'ended')
            for i in range(2):
                self.assertEqual(mg.wallet(g['accounts'][i])['money'],g['players'][i]['money'])
            sd.api(dict(action='leave',**r))
            self.assertFalse(mg.active(g['accounts'][0]))
    def test_ranks(self):
        self.assertEqual(sd.judge([6,16]),(27,'38광땡'))
        self.assertEqual(sd.judge([8,14])[1],'암행어사')
        self.assertEqual(sd.judge([6,14])[1],'땡잡이')
        self.assertEqual(sd.judge([8,18])[1],'멍텅구리 구사')
if __name__=='__main__':unittest.main()
