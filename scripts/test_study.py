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
        return self.client.post('/api/'+path,json=data,base_url=study.origin,headers={'Origin':study.origin,'X-Learner':getattr(self,'user','local')})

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
                self.assertEqual(self.post('progress').status_code,409)
                self.user=study.accounts[sid]['id']
                self.assertIsNone(self.post('progress').json['data'])
                self.post('progress',data={'done':[1]})

    def test_ai_consent_quota(self):
        with patch.object(study,'ai',True),patch.dict(os.environ,{'TUTOR_DAILY_LIMIT':'1'}),patch.object(integrations,'tutor',return_value='hint') as tutor:
            self.assertEqual(self.post('tutor',consent=False).status_code,403)
            tutor.assert_not_called()
            self.assertEqual(self.post('tutor',consent=True,material='question',mode='Give Hint').json['output'],'hint')
            self.assertEqual(self.post('tutor',consent=True).status_code,429)
            tutor.assert_called_once()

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

    @unittest.skipUnless(os.getenv('RUN_DOCKER'),'needs Docker runner')
    def test_journey(self):
        account=dict(id='7',target='student/work:main',policy='all',login='student',token='stub',email='learner@example.org')
        mock=[dict(owner=dict(id=7),fork=False,full_name='student/work'),dict(commit=dict(sha='base')),
              [],dict(truncated=False,tree=[],sha='original-tree'),dict(sha='tree'),dict(sha='new'),{}]
        with patch.dict(study.accounts,{'A':account}),patch.object(integrations,'github',side_effect=mock) as github:
            with self.client.session_transaction(base_url=study.origin) as session:
                session['sid']='A'
            with self.client.get('/#lecture-9',base_url=study.origin) as response:
                self.assertEqual(response.status_code,200)
            starter=self.post('10/load').json['code']
            source=starter.replace('TBD','toy').replace('= None','= 2')
            files={'main.py':source}
            self.assertEqual(self.post('10/check',files=files).json['score'],100)
            github.assert_not_called()
            result=self.post('10/submit',files=files,target=account['target']).json
            self.assertEqual(result['sha'],'new')
            self.assertEqual(self.post('history').json['accepted'],1)
            self.assertEqual(self.post('progress',data={'lectureDone':[9]}).json['data']['lectureDone'],[9])

    def test_review_response(self):
        with patch.dict(os.environ,OPENAI_API_KEY='fake',TUTOR_MODEL='fixture'),patch.object(
                integrations.requests,'post') as send:
            payload=dict(status='completed',output=[dict(content=[dict(type='output_text',text='review')])])
            send.return_value.json.return_value=payload
            self.assertEqual(integrations.tutor('Review Submission','example'),'review')
            self.assertFalse(send.call_args.kwargs['json']['store'])
            payload['status']='incomplete'
            with self.assertRaises(ValueError):
                integrations.tutor('Review Submission','example')

    def test_identity(self):
        with patch.object(integrations.requests,'post') as exchange, patch.object(
                integrations,'github',side_effect=[dict(id=7,login='student'),
                [dict(primary=True,verified=True,email='private@example.org')]]):
            exchange.return_value.json.return_value={'access_token':'fake'}
            self.assertEqual(integrations.identity('code')['email'],'7+student@users.noreply.github.com')

    def test_github_contract(self):
        account=dict(id='7',token='fake',login='student',email='verified@example.org')
        record=dict(target='student/work:main',lab=1,files='{"main.py":"pass"}',id='id',
                    created='timestamp',score=100,version='test',status='Accepted',report='unpublished')
        replies=[dict(owner=dict(id=7),fork=False,full_name='student/work'),dict(commit=dict(sha='base'))]
        with patch.object(integrations,'github',side_effect=replies+[[],dict(truncated=False,tree=[],sha='original-tree'),dict(sha='tree'),dict(sha='new'),{}]) as api:
            self.assertEqual(integrations.sync(account,record),'new')
            self.assertEqual(api.call_args.args[1],'repos/student/work/git/refs/heads/main')
            self.assertEqual(api.call_args_list[-2].kwargs['author'],dict(name='student',email=account['email']))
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

    @unittest.skipUnless(os.getenv('RUN_LIMITS'),'slower resource checks')
    def test_limits(self):
        for source,status in [('while True: pass','Time Limit Exceeded'),
                              ('x=bytearray(1200*1024**2)','Memory Limit Exceeded')]:
            self.assertEqual(self.post('1/run',files={'main.py':source}).json['status'],status)

    @unittest.skipUnless(os.getenv('RUN_PRIVATE'),'local instructor files')
    def test_private(self):
        for n in range(1,11):
            code=(study.ROOT/f'reference-solutions/lab{n:02}.py').read_text('utf8')
            with self.subTest(lab=n):
                result=self.post(f'{n}/submit',files={'main.py':code}).json
                self.assertEqual(result['score'],100,result)


if __name__=='__main__':
    unittest.main()
