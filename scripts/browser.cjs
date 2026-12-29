const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const origin='http://localhost:8017'
const python=process.env.PYTHON||'python'
const folder=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'synara-'))
const env={...process.env,LAB_ORIGIN:origin,TEST_FOLDER:folder,GITHUB_CLIENT_ID:'',ENABLE_TUTOR:'0'}
const server=spawn(python,['-c',`import sys,os,pathlib
sys.path.insert(0,'scripts')
import study
study.dbfile=pathlib.Path(os.environ['TEST_FOLDER'])/'test.db'
study.initialize()
study.app.run(port=8017)`],{env})
let logs=''
server.stderr.on('data',d=>logs+=d)
async function test(){
  let browser
  try{
    for(let i=0;i<100&&!logs.includes('Running on');i++)await new Promise(r=>setTimeout(r,100))
    assert(logs.includes('Running on'),logs)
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
    await page.click('[data-action=run]')
    await page.waitForSelector('#console:text("hello lab")')
    await page.goto(origin+'/#assignment-9')
    await page.waitForSelector('#contract:text("dataset")')
    await edit("dataset='toy'; model='linear'; seeds=list(range(5)); optimizer_steps_per_action=2")
    await page.click('[data-action=check]')
    await page.waitForSelector('#grade:text("100/100")')
    await page.click('[data-action=submit]')
    await page.waitForSelector('#history:has-text("Accepted")')
    await page.reload()
    await page.waitForSelector('#versions')
    assert((await page.evaluate(()=>ace.edit('ace').getValue())).includes('linear'))
    await page.goto(origin+'/#tracks')
    await page.waitForSelector('#activity:has-text("Accepted")')
    assert.deepEqual(errors,[])
    console.log('Browser OK · responsive lecture, migration, IDE, Pyodide, Docker, submit, history')
  }finally{
    await browser?.close()
    server.kill()
  }
}
test().catch(e=>{console.error(e);process.exitCode=1})
