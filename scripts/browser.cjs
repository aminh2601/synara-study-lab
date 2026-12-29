const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const origin='http://localhost:8017'
const python=process.env.PYTHON||'python'
const folder=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'synara-'))
const env={...process.env,LAB_ORIGIN:origin,TEST_FOLDER:folder,LAB_PORT:'8017',GITHUB_CLIENT_ID:'',GITHUB_CLIENT_SECRET:'',ENABLE_TUTOR:'0'}
let server,logs
async function start(){
  logs=''
  server=spawn(python,['-c',`import sys,os,pathlib
sys.path.insert(0,'scripts')
import study
study.dbfile=pathlib.Path(os.environ['TEST_FOLDER'])/'test.db'
study.initialize()
study.app.run(port=8017)`],{env})
  server.stderr.on('data',d=>logs+=d)
  for(let i=0;i<100&&!logs.includes('Running on');i++)await new Promise(r=>setTimeout(r,100))
  assert(logs.includes('Running on'),logs)
}
async function test(){
  let browser
  try{
    await start()
    browser=await chromium.launch({channel:'chrome',headless:true})
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
    page.setDefaultTimeout(9000)
    await page.goto(origin)
    await page.waitForSelector('.hero')
    await page.evaluate(()=>localStorage.setItem('synara-study-v1',JSON.stringify({lectureDone:[0]})))
    await page.reload()
    await page.waitForSelector('.hero')
    assert(await page.evaluate(()=>lectureCompleted(0)))
    const audit=await page.evaluate(()=>{
      const problems=[]
      for(const [key,items] of [['lesson',lessons],['lecture',lectures]]){
        items.forEach((_,i)=>{
          page=key+'-'+i;render()
          if(!document.querySelector('h1')||document.querySelector('.katex-error')||document.body.innerText.includes('�'))problems.push(page)
        })
      }
      return problems
    })
    assert.deepEqual(audit,[])
    for(const width of [390,1366]){
      await page.setViewportSize({width,height:860})
      for(const route of ['tracks','lecture-0','assignment-0']){
        await page.goto(origin+'/#'+route)
        await page.waitForSelector(({tracks:'.module','lecture-0':'.katex','assignment-0':'.ace_editor'})[route])
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' overflow '+width)
        assert.equal(await page.locator('.katex-error').count(),0)
      }
    }
    const edit=code=>page.evaluate(c=>ace.edit('ace').setValue(c,-1),code)
    await edit("import numpy as np;print(np.arange(3).sum())")
    await page.selectOption('#engine',{index:1})
    await page.click('[data-action=run]')
    await page.waitForFunction(()=>document.querySelector('#console').innerText!=='Đang chạy…',null,{timeout:30000})
    assert.equal((await page.innerText('#console')).trim(),'3')
    await page.selectOption('#engine',{index:0})
    await edit("print('hello lab')")
    const download=page.waitForEvent('download')
    await page.click('#book')
    const exported=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'))
    assert.equal(exported.cells[2].source,"%%writefile main.py\nprint('hello lab')")
    exported.cells.splice(3,0,{...exported.cells[2],source:['%%writefile helper.py\n','a=2']})
    exported.cells.at(-1).outputs=[{output_type:'stream',name:'stdout',text:['hello lab\n']}]
    const book=JSON.stringify(exported)
    page.once('dialog',dialog=>dialog.accept())
    await page.setInputFiles('#upload',{name:'colab.ipynb',mimeType:'application/json',buffer:Buffer.from(book)})
    await page.waitForFunction(()=>document.querySelector('#files').options.length===2)
    assert.match(await page.inputValue('#lab-report'),/hello lab/)
    await page.click('[data-action=run]')
    await page.waitForSelector('#console:text("hello lab")')
    await page.goto(origin+'/#assignment-9')
    await page.waitForSelector('#contract:text("dataset")')
    await edit("dataset='toy'; model='linear'; seeds=list(range(5)); optimizer_steps_per_action=2")
    await page.click('[data-action=check]')
    await page.waitForSelector('#grade:text("100/100")')
    await page.click('[data-action=submit]')
    await page.waitForSelector('#history:has-text("Accepted")')
    await page.waitForFunction(async()=>JSON.stringify((await api('progress')).data).includes('linear'))
    await page.evaluate(()=>localStorage.clear())
    const stopped=require('node:events').once(server,'exit')
    server.kill()
    await stopped
    await start()
    await page.reload()
    await page.waitForSelector('#versions')
    assert(await page.evaluate(()=>lectureCompleted(0)))
    const history=await page.evaluate(()=>api('history',{lab:10}))
    assert.equal(history.rows[0].score,100)
    assert.match(history.rows[0].files,/linear/)
    assert((await page.evaluate(()=>ace.edit('ace').getValue())).includes('linear'))
    await page.goto(origin+'/#tracks')
    await page.waitForSelector('#activity:has-text("Accepted")')
    assert.equal(await page.locator('.module').count(),14)
    assert.deepEqual(await page.evaluate(()=>traceRows([60,61],2,true).map(x=>x.used)),[0,0])
    assert.deepEqual(await page.evaluate(()=>traceRows([60,61],2,false).map(x=>x.used)),[0,1])
    const nb=await page.evaluate(()=>JSON.parse(notebook({'main.py':'print(2)','a.py':'x=1'})))
    assert.equal(nb.nbformat,4)
    assert.equal(nb.cells.length,5)
    const href=await page.evaluate(()=>{
      const box=document.createElement('div')
      box.innerHTML=historyHtml([{lab:10,status:'Accepted',target:'aminh2601/synara-study-lab:main',sha:'fixture'}])
      return box.querySelector('a').href
    })
    assert.equal(href,'https://github.com/aminh2601/synara-study-lab/commit/fixture')
    assert.deepEqual(errors,[])
    console.log('Browser OK · responsive lecture, migration, IDE, Pyodide, Docker, submit, history')
  }finally{
    await browser?.close()
    server.kill()
  }
}
test().catch(e=>{console.error(e);process.exitCode=1})
