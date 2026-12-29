let dispose=()=>{}
function download(name,content){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content]))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function notebook(files){
  const code=source=>({cell_type:'code',source,metadata:{},outputs:[],execution_count:null})
  return JSON.stringify({nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3'}},cells:[
    {cell_type:'markdown',metadata:{},source:'SYNARA Research Lab · Runtime → Change runtime type → GPU nếu có. Lab toy tự tạo dữ liệu. Với dữ liệu thật, kiểm giấy phép, tải riêng từ README tác giả, ghi hash và tách train/validation/test trước khi chọn ảnh. Không ghi khóa vào notebook. Tải lại .ipynb có output và log CSV/JSON.'},
    {...code('%pip install numpy matplotlib torch\nimport torch\nprint(torch.__version__, torch.cuda.is_available())'),metadata:{setup:true}},
    ...Object.entries(files).map(([name,src])=>code('%%writefile '+name+'\n'+src)),
    {...code('%run main.py'),metadata:{setup:true}}
  ]},null,2)
}
async function openEditor(i){
  const n=i+1, work=labWork(i), text=$('#editor'), out=$('#console'), report=$('#lab-report')
  const article=text.closest('article')
  article.classList.add('studio')
  const show=e=>out.textContent=e.message||String(e)
  if (!profile.user) {out.innerHTML='<a href="/login">Đăng nhập GitHub để mở IDE</a>';return}
  let initial
  try{initial=await api(n+'/load')}catch(e){show(e);return}
  if(!text.isConnected)return
  work.files??={'main.py':work.code??initial.code}
  let current='main.py', worker, aceEditor, watchdog
  $('#contract').textContent=initial.contract
  text.insertAdjacentHTML('beforebegin',`<div class="row"><select aria-label="Tệp" id="files"></select><button id="add">+ Module</button><button id="reset">Khôi phục starter</button>
    <button id="script">↓ .py</button><button id="book">↓ Colab .ipynb</button>
    <input aria-label="Nhập mã hoặc log" id="upload" type="file" accept=".py,.ipynb,.json,.csv"></div><div id="ace"></div>`)
  out.closest('details').insertAdjacentHTML('beforebegin',`<textarea id="stdin" placeholder="stdin · mỗi dòng một giá trị" aria-label="stdin"></textarea>
    <div class="row"><select id="engine" aria-label="Môi trường"><option>Docker CPU</option><option>Pyodide · mã tin cậy</option></select>
    <button id="stop">Dừng</button><a href="/labs/lab${nfmt(i)}/README.md">Đề gốc</a><a href="/labs/ASSESSMENT.md">Rubric</a></div>
    <details><summary>Ví dụ công khai</summary><pre>${esc(initial.examples.map(([q,a])=>q+' → '+JSON.stringify(a)).join('\n'))}</pre></details>`)
  out.insertAdjacentHTML('afterend',`<div id="plot"></div><h3>Kết quả chấm</h3><div id="grade"></div><div id="history"></div>
    <details><summary>AI Tutor · ${profile.ai?'bật':'tắt'}</summary>
    <select id="mode" aria-label="Chế độ">${profile.modes.map(m=>`<option ${state.tutor===m?'selected':''}>${esc(m)}</option>`).join('')}</select>
    <textarea class="notearea" id="question" placeholder="Câu hỏi, lời giải toán hoặc yêu cầu tạo quiz"></textarea>
    <label><input type="checkbox" id="attach"> Kèm file đang mở và báo cáo</label>
    <button id="ask" ${profile.ai?'':'disabled'}>Xem trước và gửi OpenAI</button><pre id="advice"></pre></details>`)
  const select=$('#files'), input=$('#stdin'), actions=article.querySelectorAll('[data-action]')
  const change=value=>{work.files[current]=value;work.code=work.files['main.py'];save()}
  if(window.ace){
    text.hidden=true
    aceEditor=ace.edit('ace',{mode:'ace/mode/python',fontSize:15,enableBasicAutocompletion:true,enableLiveAutocompletion:true})
    aceEditor.session.setUseWorker(false)
    aceEditor.on('change',()=>change(aceEditor.getValue()))
  }else{
    text.disabled=false
    text.oninput=()=>change(text.value)
  }
  function open(name){
    current=name
    select.replaceChildren(...Object.keys(work.files).map(k=>new Option(k,k)))
    select.value=current
    const value=work.files[name]
    if(aceEditor)aceEditor.setValue(value,-1)
    else text.value=value
  }
  const valid=k=>/^[a-zA-Z_]\w{0,47}\.py$/.test(k)
  open(current)
  select.onchange=()=>open(select.value)
  $('#add').onclick=()=>{
    const k=prompt('Tên module','helper.py')
    if(!valid(k)||k in work.files||Object.keys(work.files).length>=12)return
    work.files[k]='';open(k);save()
  }
  $('#reset').onclick=()=>{
    if(confirm('Thay nội dung file hiện tại bằng starter? Module phụ sẽ trống.')){
      change(current==='main.py'?initial.code:'');open(current)
    }
  }
  $('#script').onclick=()=>download(current,work.files[current])
  $('#book').onclick=()=>download('lab'+n+'.ipynb',notebook(work.files))
  $('#upload').onchange=async e=>{
    try{
      const file=e.target.files[0]
      if(!file||file.size>2000000)throw Error('Tối đa 2 MB')
      const raw=await file.text()
      let files={},log=''
      if(file.name.endsWith('.ipynb')){
        for(const cell of JSON.parse(raw).cells){
          if(cell.cell_type!=='code')continue
          for(const o of cell.outputs||[])log+=[o.text||o.data?.['text/plain']||o.traceback||''].flat().join('')
          if(cell.metadata?.setup)continue
          const src=[cell.source].flat().join('')
          const m=src.match(/^%%writefile (\w+\.py)\r?\n/)
          const key=m?.[1]||'main.py'
          files[key]=(key in files?files[key]+'\n':'')+src.slice(m?.[0].length||0)
        }
      }else if(valid(file.name))files[file.name]=raw
      else if(/\.(csv|json)$/.test(file.name))log=raw
      else throw Error('Tên file không hợp lệ')
      if(!Object.keys(files).every(valid)||JSON.stringify(files).length+log.length>180000)throw Error('Kiểm tra tên và dung lượng mã / log')
      if(!confirm('Nhập '+Object.keys(files).join(', ')+' và nối log vào báo cáo? File trùng tên sẽ được thay.'))return
      Object.assign(work.files,files)
      if(log){report.value+='\n'+log;work.report=report.value}
      open(Object.keys(files)[0]||current);save()
    }catch(err){show(err)}
  }
  $('#ask').onclick=async()=>{
    const material='Lab '+n+' · '+initial.contract+'\n'+$('#question').value+($('#attach').checked?'\n'+work.files[current]+'\n'+report.value:'')
    if((!$('#question').value.trim()&&!$('#attach').checked)||!confirm('Đồng ý gửi nội dung sau đến OpenAI? Có thể phát sinh phí.\n'+material))return
    try{$('#advice').textContent=(await api('tutor',{material,mode:$('#mode').value,consent:true})).output}
    catch(e){show(e)}
  }
  async function history(){
    const box=article.querySelector('#history')
    const rows=(await api('history',{lab:n})).rows.filter(r=>r.lab===n)
    if(!box||!rows.length)return
    box.innerHTML=historyHtml(rows)+'<label>So với bản nháp <select id="versions"></select></label><pre id="diff"></pre>'
    const versions=box.querySelector('select')
    rows.forEach((r,j)=>versions.add(new Option(r.created+' UTC',j)))
    versions.onchange=()=>{
      const before=JSON.parse(rows[versions.value].files)
      box.querySelector('#diff').textContent=[...new Set([...Object.keys(before),...Object.keys(work.files)])].map(k=>{
        const a=before[k]?.split('\n')||[],b=work.files[k]?.split('\n')||[]
        return k+'\n'+Array.from({length:Math.max(a.length,b.length)},(_,j)=>a[j]===b[j]?'':`${j+1} − ${a[j]??''}\n  + ${b[j]??''}\n`).join('')
      }).join('\n')
    }
    versions.onchange()
  }
  history().catch(show)
  const busy=value=>actions.forEach(b=>b.disabled=value)
  const finish=()=>{clearTimeout(watchdog);worker?.terminate();worker=null;busy(false)}
  dispose=()=>{finish();aceEditor?.destroy()}
  $('#stop').onclick=()=>{if(worker)finish();else api(n+'/stop').catch(show);show('Đã yêu cầu dừng')}
  out.textContent='Ctrl + Enter · Chấm và nộp luôn dùng Docker. Chỉ dùng Pyodide cho mã bạn tin tưởng.'
  busy(false)
  article.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='Enter')actions[0].click()})
  actions.forEach(b=>b.onclick=async()=>{
    const action=b.dataset.action
    if(action==='submit'&&profile.target&&!confirm('Đồng bộ các file .py và điểm tới '+profile.target+'? Kiểm tra bí mật trước khi tiếp tục.'))return
    out.closest('details').open=true
    $('#grade').textContent=''
    busy(true);show('Đang chạy…');$('#plot').replaceChildren()
    const data={files:work.files,stdin:input.value,report:report.value,target:profile.target}
    try{
      if(action==='run'&&$('#engine').selectedIndex){
        worker=new Worker('python-worker.js')
        worker.onmessage=e=>{show(String(e.data));finish()}
        worker.onerror=e=>{show(e);finish()}
        watchdog=setTimeout(()=>{show('Time Limit Exceeded');finish()},25000)
        worker.postMessage({files:data.files,stdin:data.stdin})
        return
      }
      const result=await api(n+'/'+action,data)
      if(!out.isConnected)return
      const [log,png]=result.output.split('\nPLOT ')
      show(result.status+'\n'+log)
      if(png&&/^[a-zA-Z0-9+/=]+$/.test(png.trim())){
        const img=new Image();img.alt='Matplotlib · bấm để phóng to';img.src='data:image/png;base64,'+png.trim()
        img.onclick=()=>img.classList.toggle('zoom');$('#plot').append(img)
      }
      if(action!=='run')$('#grade').textContent=[result.score+'/100',result.status,result.review,result.sync,result.sha].filter(Boolean).join(' · ')
      if(action==='submit')await history()
    }catch(e){show(e)}finally{if(!worker)busy(false)}
  })
}
