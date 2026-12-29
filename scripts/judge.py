"""Only data crosses the container boundary. Expected answers stay here."""
import json
import math
import random
import re
import subprocess

import threading
import uuid


VERSION = "2026.12.2"
slots = threading.BoundedSemaphore(2)
active = {}
BOOT = """
import json,sys,runpy,io,base64
payload=json.load(sys.stdin)
for name,source in payload['files'].items():
    open(name,'w',encoding='utf8').write(source)
sys.stdin=io.StringIO(payload['stdin'])
ns=runpy.run_path('main.py',run_name='__main__' if not payload['queries'] else '__lab_check__')
def convert(v):
    return v.tolist() if hasattr(v,'tolist') else list(v)
for query in payload['queries']:
    try:
        exec(query,ns)
        print('\\nRESULT',json.dumps(ns['out'],default=convert,allow_nan=False))
    except Exception as err:
        print('\\nRESULT',json.dumps({'error':type(err).__name__+': '+str(err)[:300]}))
if not payload['queries'] and 'matplotlib.pyplot' in sys.modules:
    buf=io.BytesIO()
    sys.modules['matplotlib.pyplot'].savefig(buf,format='png')
    print('\\nPLOT',base64.b64encode(buf.getvalue()).decode())
"""


def validate(files):
    if (not isinstance(files, dict) or not 1 <= len(files) <= 12 or 'main.py' not in files
            or not all(re.fullmatch(r'[A-Za-z_]\w{0,47}\.py', k, re.ASCII)
                       and isinstance(v, str) for k, v in files.items())
            or not files['main.py'].strip()):
        raise ValueError("Cần main.py và tối đa 11 module Python, không dùng đường dẫn.")


def cases(n, seed):
    r = random.Random(f'{seed}-{VERSION}-{n}')
    a = r.randint(2, 90)
    x = a/100
    return {
        1: [('out=grad(np.zeros(1),np.array([[2.]]),np.array([1.]))', [-1]),
            ('out=grad(np.zeros(1),np.zeros((1,1)),np.ones(1))', [0]),
            (f'out=grad(np.zeros(1),np.array([[{a}],[0]]),np.array([0.,1.]))',[a/4])],
        2: [('out=single',[.02,math.sqrt(4.04),math.sqrt(4.04),2,4]),
            ('out=nearest',[math.sqrt(4.0004),.2,.2,math.sqrt(8),2]),
            (f'out=np.asarray(nearest)[{a%5}]-np.asarray(single)[{a%5}]',
             [math.sqrt(4.0004)-.02,.2-math.sqrt(4.04),.2-math.sqrt(4.04),math.sqrt(8)-2,-2][a%5])],
        3: [('out=len(random_samples),len(stratified_samples)',[60,60]),
            ('out=len(set(stratified_samples))',60),
            ('out=pool,random_samples,stratified_samples',a%60)],
        4: [('out=normalize([2.,3.])',[.4,.6]),('out=kl([.8,.2],[.8,.2]),fid1d([-1,0,1],[0,1,2])',[0,1]),
            (f'out=rankscale([{a},{a}])',[.5,.5])],
        5: [('out=select([4.,1.],[5,5],0.)',0),('out=select([1,0],[1,0],2)',1),
            (f'out=sum(run({a},"ucb",2.,{a})[1])',a)],
        6: [('out=scores(("x",0,[1,2,3,4],.2))',[7/3,5]),
            ('out=len(set(top_by_class(rows,0,1)))',2),
            (f'out=scores(("x",0,[1,1,{a},2],{x}))',[(a+2)/2,1/x])],
        7: [('out=recent_stats([(0,.8),(1,.3),(0,.2)],window=1)',[[1,0,0],[.2,0,0]]),
            ('out=recent_stats([],window=1)',[[0]*3,[0]*3]),
            (f'out=recent_stats([(2,.4),(1,.2)],gamma={x})',[[0,1,x],[0,.2,.4*x]])],
        8: [('out=indices(np.stack([np.eye(2)]*3),np.zeros((3,2)),np.array([1.,0]),.5)',[.5]*3),
            ('out=indices(np.stack([np.eye(2)]*3),np.zeros((3,2)),np.zeros(2),1.)',[0]*3),
            (f'u=np.stack([np.eye(2)]*3);v=np.zeros((3,2));update(u,v,1,np.ones(2),{x});out=u[1],v[1],v[0]',[[[2,1],[1,2]],[x,x],[0,0]])],
        9: [('out=values("start",2,.9)',[.1,"B"]),('out=values("start",1,.9)',[.04,"A"]),
            (f'out=values("start",2,{x})[0]',max(.04,.01+.1*x))],
        10: [('out=all(isinstance(s,str) and s.strip().upper() not in ("","TBD") for s in (dataset,model))',True),
             ('out=type(optimizer_steps_per_action)==int and optimizer_steps_per_action>0',True),
             ('out=seeds',None)]
    }[n]


def match(got, expected):
    if isinstance(expected,list):
        return isinstance(got,list) and len(got)==len(expected) and all(map(match,got,expected))
    if type(expected) in (float,int):
        return type(got) in (float,int) and abs(got)<1e100 and math.isclose(got,expected,rel_tol=1e-5,abs_tol=1e-7)
    return type(got)==type(expected) and got==expected


def stop(user):
    if name := active.get(user):
        subprocess.run(['docker','rm','-f',name],capture_output=True,timeout=8)


def execute(user, files, stdin, tests):
    validate(files)
    name = 'synara-'+uuid.uuid4().hex
    command = ['docker','run','--init','-i','--pull=never','--name',name,'--network=none',
               '--read-only','--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777',
               '--memory=1g','--memory-swap=1g','--cpus=1','--pids-limit=48',
               '--ulimit','cpu=15:16','--ulimit','fsize=4194304:4194304',
               '--cap-drop=ALL','--security-opt=no-new-privileges','--user=65534:65534',
               '--log-driver=none','synara-cpu',BOOT]
    with slots:
        if active.setdefault(user,name)!=name:
            raise ValueError("Đang có phiên chạy.")
        try:
            payload = json.dumps(dict(files=files,stdin=stdin,queries=[q for q,_ in tests])).encode()
            with subprocess.Popen(command,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT) as proc:
                timer=threading.Timer(25,proc.kill)
                timer.start()
                try:
                    try:
                        proc.stdin.write(payload)
                        proc.stdin.close()
                    except BrokenPipeError:
                        pass
                    raw=proc.stdout.read(700001)
                    if len(raw)>700000 or not timer.is_alive():
                        proc.kill()
                        return ("Runtime Error","Output >700 KB") if len(raw)>700000 else ("Time Limit Exceeded","25s")
                    proc.wait(timeout=3)
                finally:
                    timer.cancel()
            output=raw.decode('utf8','replace')
            if proc.returncode in (125,126,127):
                raise ValueError("Docker chưa sẵn sàng. Kiểm tra image synara-cpu.")
            if proc.returncode in (137,152):
                info=subprocess.run(['docker','inspect','-f','{{.State.OOMKilled}}',name],
                                    capture_output=True,text=True,timeout=5)
                if info.returncode:
                    return 'Runtime Error','Đã dừng'
                if info.stdout.strip()=='true':
                    return 'Memory Limit Exceeded','RAM 1 GiB'
                return 'Time Limit Exceeded','CPU 15s'
            if proc.returncode:
                return ("Compilation or Syntax Error" if re.search('SyntaxError|IndentationError',output) else "Runtime Error"),output[-4000:]
            return "OK",output
        finally:
            try:
                stop(user)
            finally:
                active.pop(user,None)


def verify_private(n,observed,expected):
    if n==3:
        pool,random_rows,stratified=observed
        domain={tuple(row) for row in pool}
        return (len(domain)==60 and pool[expected] in stratified and len(random_rows)==60
                and all(tuple(row) in domain for row in random_rows)
                and {tuple(row) for row in stratified}==domain)
    if n==10:
        return (isinstance(observed,list) and all(type(i)==int for i in observed)
                and len(set(observed))>=5)
    return match(observed,expected)


def grade(user,n,files,stdin,seed,submit):
    tests=cases(n,seed)
    public=tests[:2]
    status,output=execute(user,files,stdin,public)
    if status!='OK':
        return dict(status=status,score=0,output=output)
    def parse(log):
        return [json.loads(line[7:]) for line in log.splitlines() if line.startswith('RESULT ')]
    try:
        got=parse(output)
        passed=0
        feedback=[]
        for i,(q,want) in enumerate(public):
            actual=got[i] if i<len(got) else None
            if isinstance(actual,dict) and 'error' in actual:
                status='Runtime Error'
            ok=match(actual,want)
            passed+=ok
            feedback.append(f"{q} → {str(actual)[:250]} / {want} {'✓' if ok else '✗'}")
        if submit:
            hidden_status,log=execute(user,files,stdin,tests[2:])
            if hidden_status=='OK':
                observed=parse(log)[0]
                if isinstance(observed,dict) and 'error' in observed:
                    status='Runtime Error'
                else:
                    passed+=verify_private(n,observed,tests[2][1])
            else:
                status=hidden_status
            feedback.append('Test kín: '+('đã chấm' if status=='OK' else status))
        score=round(100*passed/(3 if submit else 2))
    except (IndexError,ValueError,TypeError,KeyError,RecursionError):
        return dict(status='Runtime Error',score=0,output='Thiếu kết quả hợp lệ.')
    return dict(score=score,status=status if status!='OK' else 'Accepted' if score==100 else
                'Partially Accepted' if score else 'Wrong Answer',output='\n'.join(feedback))
