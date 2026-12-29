import os
import sqlite3
from contextlib import closing
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import study
import judge
import integrations


class StudyTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        study.dbfile=Path(tmp.name)/'test.sqlite'
        study.initialize()
        self.client=study.app.test_client()

    def post(self,path,**data):
        return self.client.post('/api/'+path,json=data,base_url=study.origin,headers={'Origin':study.origin})

    def test_boundaries(self):
        for path in ('private/study.sqlite','scripts/judge.py','.env','reference-solutions/lab01.py','../PROGRESS.md'):
            self.assertEqual(self.client.get('/'+path,base_url=study.origin).status_code,404)
        self.assertEqual(self.client.post('/api/history',json={},base_url=study.origin).status_code,403)
        self.assertEqual(self.post('tutor',consent=False).status_code,403)
        self.assertEqual(self.post('1/run',files={'main.py':'pass','../x.py':''}).status_code,400)
        self.assertFalse(judge.match(True,1))
        self.assertTrue(judge.match(.10000001,.1))

    def test_profiles(self):
        with patch.object(study,'oauth',True),patch.dict(study.accounts,{'A':{'id':'1'},'B':{'id':'2'}}):
            self.assertEqual(self.post('history').status_code,401)
            for sid in ('A','B'):
                with self.client.session_transaction(base_url=study.origin) as session:
                    session['sid']=sid
                self.assertIsNone(self.post('progress').json['data'])
                self.post('progress',data={'done':[1]})

    def test_submit_and_retry(self):
        account=dict(id='7',target='student/work:main',policy='all')
        with patch.dict(study.accounts,{'A':account}),patch.object(judge,'grade',return_value=dict(
                status='Wrong Answer',score=0,output='feedback')),patch.object(integrations,'sync',side_effect=[ValueError('409'),'abc']) as sync:
            with self.client.session_transaction(base_url=study.origin) as session:
                session['sid']='A'
            result=self.post('5/submit',files={'main.py':'pass'},target=account['target']).json
            for _ in range(2):
                self.assertEqual(self.post('retry',id=result['id']).json['sha'],'abc')
            self.assertEqual(sync.call_count,2)
            with closing(sqlite3.connect(study.dbfile)) as db,self.assertRaises(sqlite3.IntegrityError):
                db.execute("UPDATE grades SET score=100")

    def test_github_contract(self):
        account=dict(id='7',token='fake',login='student',email='verified@example.org')
        record=dict(target='student/work:main',lab=1,files='{"main.py":"pass"}',id='id',
                    created='timestamp',score=100,version='test',status='Accepted',report='unpublished')
        replies=[dict(owner=dict(id=7),fork=False,full_name='student/work'),dict(commit=dict(sha='base'))]
        with patch.object(integrations,'github',side_effect=replies+[[],dict(truncated=False,tree=[]),dict(sha='tree'),dict(sha='new'),{}]) as api:
            self.assertEqual(integrations.sync(account,record),'new')
            self.assertFalse(api.call_args.kwargs['force'])
            self.assertNotIn('unpublished',str(api.call_args_list))
            message=api.call_args_list[-2].kwargs['message']
        with patch.object(integrations,'github',side_effect=replies+[[dict(commit=dict(message=message),sha='new')]]):
            self.assertEqual(integrations.sync(account,record),'new')

    @unittest.skipUnless(os.getenv('RUN_DOCKER'),'needs Docker runner')
    def test_runner(self):
        def run(code):
            return self.post('1/run',files={'main.py':code,'helper.py':'x=4'},stdin='ok').json
        self.assertEqual(run("from helper import x;print(x,input())")['output'].strip(),'4 ok')
        self.assertEqual(run('def bad(')['status'],'Compilation or Syntax Error')
        self.assertEqual(run("open('/etc/hosts2','w')")['status'],'Runtime Error')
        self.assertEqual(run("import socket;socket.create_connection(('192.0.2.1',80),1)")['status'],'Runtime Error')
        self.assertEqual(run('print("x"*710000)')['status'],'Runtime Error')
        self.assertIn('PLOT ',run('import matplotlib.pyplot as p;p.plot([1,2])')['output'])
        result=self.post('10/submit',files={'main.py':"dataset='test';model='toy';seeds=[];optimizer_steps_per_action=1"})
        self.assertEqual(result.json['status'],'Partially Accepted')
        self.assertEqual(len(self.post('history').json['rows']),1)

    @unittest.skipUnless(os.getenv('RUN_PRIVATE'),'local instructor files')
    def test_private(self):
        for n in range(1,11):
            code=(study.ROOT/f'reference-solutions/lab{n:02}.py').read_text('utf8')
            with self.subTest(lab=n):
                result=self.post(f'{n}/submit',files={'main.py':code}).json
                self.assertEqual(result['score'],100,result)


if __name__=='__main__':
    unittest.main()
