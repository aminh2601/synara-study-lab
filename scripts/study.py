"""Single-machine learning service. Only the CPU runner interprets learner Python."""
import json
import os
import secrets
import sqlite3
from contextlib import closing
import uuid
from urllib.parse import urlencode

import requests
from flask import Flask, abort, g, redirect, request, send_from_directory, session
from check_lab import ROOT, CONTRACT
if __name__=='__main__':
    from dotenv import load_dotenv
    load_dotenv(ROOT/'.env',encoding='utf-8-sig',interpolate=False)
import integrations as ext
import judge

app=Flask(__name__,static_folder=None)
origin=os.getenv('LAB_ORIGIN','http://localhost:'+os.getenv('LAB_PORT','8000'))
app.config.update(SECRET_KEY=secrets.token_hex(32),MAX_CONTENT_LENGTH=512000,
                  SESSION_COOKIE_SAMESITE='Lax',SESSION_COOKIE_SECURE=origin.startswith('https:'),
                  TRUSTED_HOSTS=[origin.split('//')[1].split(':')[0]])
private=ROOT/'private'
private.mkdir(exist_ok=True)
dbfile=private/'study.sqlite'
accounts={}
ai=bool(os.getenv('OPENAI_API_KEY') and os.getenv('TUTOR_MODEL') and os.getenv('ENABLE_TUTOR')=='1')
oauth=bool(ext.CLIENT and ext.SECRET)
if bool(ext.CLIENT)!=bool(ext.SECRET):
    raise RuntimeError('Thiếu thông tin GitHub App')
if not oauth and origin not in ('http://localhost:'+os.getenv('LAB_PORT','8000'),
                                'http://127.0.0.1:'+os.getenv('LAB_PORT','8000')):
    raise RuntimeError('Chỉ cho phép profile cục bộ trên loopback')


def initialize():
    with closing(sqlite3.connect(dbfile)) as db, db:
        db.executescript((ROOT/'scripts/schema.sql').read_text())
        for table in ('attempts','grades','events'):
            for op in ('UPDATE','DELETE'):
                db.execute(f"""CREATE TRIGGER IF NOT EXISTS immutable_{table}_{op}
                    BEFORE {op} ON {table} BEGIN SELECT RAISE(ABORT,'immutable'); END""")
        db.execute('CREATE TABLE IF NOT EXISTS config(seed TEXT)')
        if not db.execute('SELECT * FROM config').fetchone():
            db.execute('INSERT INTO config VALUES(?)',(secrets.token_hex(32),))


@app.before_request
def guard():
    if request.host!=origin.split('//')[1] or (request.method=='POST' and
            (request.headers.get('Origin')!=origin or not request.is_json)):
        abort(403)
    if request.path.startswith('/api/'):
        g.account=accounts.get(session.get('sid'))
        if oauth and not g.account and request.path!='/api/profile':
            abort(401)
        g.user=g.account['id'] if g.account else 'local'
        if oauth and request.path!='/api/profile' and request.headers.get('X-Learner')!=g.user:
            abort(409)
        g.db=sqlite3.connect(dbfile,isolation_level=None)
        g.db.row_factory=sqlite3.Row


@app.teardown_request
def close(_):
    if 'db' in g:
        g.db.close()


@app.after_request
def headers(res):
    res.headers.update({'Cache-Control':'no-store','X-Frame-Options':'DENY',
                        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
    return res


@app.errorhandler(ValueError)
@app.errorhandler(KeyError)
@app.errorhandler(requests.RequestException)
@app.errorhandler(OSError)
def error(exc):
    return dict(error=str(exc) if type(exc)==ValueError else 'Lỗi dịch vụ. Kiểm tra kết nối và cấu hình.'),400


@app.get('/login')
def login():
    if not oauth:
        abort(404)
    session['state']=secrets.token_urlsafe()
    return redirect('https://github.com/login/oauth/authorize?'+urlencode(
        dict(client_id=ext.CLIENT,state=session['state'],redirect_uri=origin+'/callback')))


@app.get('/callback')
def callback():
    if not oauth or not secrets.compare_digest(session.pop('state',secrets.token_urlsafe()),request.args.get('state','')):
        abort(403)
    account=ext.identity(request.args['code'])
    session.clear()
    session['sid']=secrets.token_urlsafe()
    accounts[session['sid']]=account
    return redirect('/#tracks')


def event(key,msg,sha=''):
    g.db.execute('INSERT INTO events(user,id,event,sha) VALUES(?,?,?,?)',(g.user,key,msg,sha))


@app.post('/api/profile')
def profile():
    account=g.account or {}
    return dict(user=None if oauth and not account else g.user,login=account.get('login'),
                target=account.get('target'),policy=account.get('policy'),ai=ai,modes=ext.MODES)


@app.post('/api/connect')
def connect():
    if not g.account:
        abort(401)
    data=request.json
    if data.get('revoke'):
        res=requests.delete('https://api.github.com/applications/'+ext.CLIENT+'/token',
            auth=(ext.CLIENT,ext.SECRET),json={'access_token':g.account['token']},timeout=12)
        accounts.pop(session['sid'])
        session.clear()
        event('github','disconnect')
        return dict(revoked=res.ok)
    target=''
    if data.get('enabled'):
        repo,branch=data['repo'],data['branch']
        ext.destination(g.account,repo,branch)
        target=repo+':'+branch
    g.account.update(target=target,policy='accepted' if data.get('accepted') else 'all')
    event('github','target '+target)
    return dict(target=target)


@app.post('/api/progress')
def progress():
    if 'data' in request.json:
        g.db.execute('INSERT OR REPLACE INTO progress VALUES(?,?)',(g.user,json.dumps(request.json['data'])))
    row=g.db.execute('SELECT data FROM progress WHERE user=?',(g.user,)).fetchone()
    return dict(data=json.loads(row[0]) if row else None)


@app.post('/api/tutor')
def tutor():
    if not ai or request.json.get('consent') is not True:
        abort(403)
    g.db.execute('BEGIN IMMEDIATE')
    count=g.db.execute("SELECT count(*) FROM events WHERE user=? AND id='ai' AND created>=date('now')",(g.user,)).fetchone()[0]
    if count>=int(os.getenv('TUTOR_DAILY_LIMIT','5')):
        abort(429)
    event('ai','request')
    g.db.commit()
    return dict(output=ext.tutor(request.json['mode'],request.json['material']))


QUERY="""SELECT a.*,score,status,output,
 (SELECT event FROM events WHERE id=a.id ORDER BY rowid DESC LIMIT 1) sync,
 (SELECT sha FROM events WHERE id=a.id ORDER BY rowid DESC LIMIT 1) sha
 FROM attempts a LEFT JOIN grades USING(id) WHERE user=?"""


@app.post('/api/history')
def history():
    lab=request.json.get('lab')
    sql=QUERY.replace('a.*','a.*' if lab else 'a.id,a.created,a.lab,a.target')
    args=(g.user,lab) if lab else (g.user,)
    rows=g.db.execute(sql+(' AND lab=?' if lab else '')+' ORDER BY a.rowid DESC LIMIT 100',args)
    totals=g.db.execute("SELECT count(*),count(CASE WHEN status='Accepted' THEN 1 END) FROM attempts LEFT JOIN grades USING(id) WHERE user=?", (g.user,)).fetchone()
    return dict(rows=[dict(row) for row in rows],attempted=totals[0],accepted=totals[1])


def upload(key):
    row=g.db.execute(QUERY+' AND a.id=?',(g.user,key)).fetchone()
    if not row or not row['status'] or not row['target'] or not g.account or row['target']!=g.account.get('target'):
        abort(403)
    if row['sha']:
        return dict(sync=row['sync'],sha=row['sha'])
    if g.account['policy']=='accepted' and row['status']!='Accepted':
        event(key,'Không thuộc chính sách')
        return dict(sync='Không thuộc chính sách')
    event(key,'Đang đồng bộ')
    try:
        sha=ext.sync(g.account,row)
    except (ValueError,requests.RequestException,KeyError) as exc:
        msg='Chờ thử lại · '+(str(exc) if type(exc)==ValueError else 'GitHub không phản hồi')
        event(key,msg)
        return dict(sync=msg)
    event(key,'Đã đồng bộ',sha)
    return dict(sync='Đã đồng bộ',sha=sha)


@app.post('/api/retry')
def retry():
    return upload(request.json['id'])


@app.post('/api/<int:n>/<action>')
def work(n,action):
    if n not in range(1,11):
        abort(404)
    if action=='load':
        return dict(code=(ROOT/f'website/starters/{n}.py').read_text('utf8'),
                    contract=CONTRACT.get(n,'Giữ tên hàm và tham số.'),
                    examples=judge.cases(n,'public')[:2])
    if action=='stop':
        judge.stop(g.user)
        return dict(output='Đã yêu cầu dừng.')
    data=request.json
    files=data['files']
    judge.validate(files)
    stdin,report=data.get('stdin',''),data.get('report','')
    if not isinstance(stdin,str) or not isinstance(report,str):
        abort(400)
    if action=='run':
        status,output=judge.execute(g.user,files,stdin,[])
        return dict(status=status,output=output)
    if action not in ('submit','check'):
        abort(404)
    submit=action=='submit'
    target=(g.account or {}).get('target','')
    if submit:
        if target and data.get('target')!=target:
            abort(409)
        key=uuid.uuid4().hex
        g.db.execute('INSERT INTO attempts(id,user,lab,files,report,input,version,target) VALUES(?,?,?,?,?,?,?,?)',
                     (key,g.user,n,json.dumps(files,sort_keys=True),report,stdin,judge.VERSION,target))
    seed=g.db.execute('SELECT seed FROM config').fetchone()[0]
    result=judge.grade(g.user,n,files,stdin,seed,submit)
    if submit:
        g.db.execute('INSERT INTO grades VALUES(?,?,?,?)',(key,result['score'],result['status'],result['output']))
        result.update(id=key,review='Pending Manual Review')
        if target:
            result.update(upload(key))
    return result


@app.get('/')
def home():
    return send_from_directory(ROOT/'website','index.html')


@app.get('/<path:name>')
def assets(name):
    if name=='python-worker.js':
        res=send_from_directory(ROOT/'website',name)
        res.headers['Content-Security-Policy']=("default-src 'none'; script-src 'wasm-unsafe-eval' 'unsafe-eval' "
            +origin+"/runtime/; connect-src "+origin+"/runtime/; worker-src 'none'")
        return res
    if name.startswith('runtime/') and '/' not in name[8:]:
        return send_from_directory(ROOT/'node_modules/pyodide',name[8:])
    if name.startswith('ace/') and name[4:] in ('ace.js','mode-python.js','ext-language_tools.js','theme-textmate.js'):
        return send_from_directory(ROOT/'node_modules/ace-builds/src-min-noconflict',name[4:])
    if name in ('research/pilot.py','research/vision.py','references/TRACE.md','research/protocol.md','labs/ASSESSMENT.md') or name in [
            f'labs/lab{i:02}/README.md' for i in range(1,11)]:
        return send_from_directory(ROOT,name,mimetype='text/plain')
    return send_from_directory(ROOT/'website',name)


if __name__=='__main__':
    initialize()
    app.run(host='127.0.0.1',port=int(os.getenv("LAB_PORT","8000")),debug=False)
