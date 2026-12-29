let profile={user:'local',modes:[]}, connected=false, timer, pending=Promise.resolve()
async function api(path,data={}) {
  const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Learner':profile.user||''},body:JSON.stringify(data)})
  const body=await res.json().catch(()=>({}))
  if (!res.ok) throw Error(body.error||'HTTP '+res.status+' · Kiểm tra phiên đăng nhập hoặc hạn mức.')
  return body
}
function persist(){
  if(!profile.user)return
  if(profile.user==='local'&&(connected||location.protocol==='file:')) {
    try {localStorage.setItem(KEY,JSON.stringify(state))} catch {notifySave('Bộ nhớ trình duyệt đầy')}
  }
  if(!connected) return
  clearTimeout(timer)
  timer=setTimeout(()=>{
    const data=structuredClone(state)
    pending=pending.then(()=>api('progress',{data})).catch(e=>notifySave(e.message))
  },250)
}
function notifySave(msg){
  let bar=$('#save-error')
  if(!bar){bar=document.createElement('div');bar.id='save-error';bar.role='alert';document.body.prepend(bar)}
  bar.textContent=msg
}
async function boot(){
  try{
    profile=await api('profile')
    if(profile.user){
      const remote=(await api('progress')).data
      connected=true
      if(profile.user==='local'){
        let old; try{old=JSON.parse(localStorage.getItem(KEY))}catch{}
        if(old||remote) Object.assign(state,old||remote)
        if(old&&!remote) save()
      }else if(remote)Object.assign(state,remote)
    }
  }catch{
    if(location.protocol==='file:') Object.assign(state,JSON.parse(localStorage.getItem(KEY)||'{}'))
    else notifySave('Không kết nối được máy chủ. Mở bằng python scripts/study.py.')
  }
  page=location.hash.slice(1)||'home'
  render()
}
const terms={
  'Arm':'Một lựa chọn. Trong vòng học có thể là loader chứa tập ảnh xếp theo DPS.',
  'Context':'Thông tin quan sát trước khi chọn arm, ví dụ loss ở checkpoint trước.',
  'DPS · Ψ':'Diversity and Photorealism Score, so sánh đặc trưng trung gian với các nhóm ảnh.',
  'FCS · Φ':'Feature Cohesion Score, nghịch đảo KL giữa prototype thật và ảnh tổng hợp.',
  'UCB':'Upper Confidence Bound, điểm trung bình cộng phần thưởng khám phá.',
  'Regret':'Tổng chênh lệch kỳ vọng so với policy đối chiếu được định nghĩa trước.',
  'Domain shift':'Phân phối lúc triển khai khác phân phối dùng để huấn luyện.',
  'Ablation':'Thay một thành phần và giữ các điều kiện còn lại để kiểm tra vai trò của nó.',
  'Leakage':'Thông tin ngoài giao thức lọt vào quyết định, chẳng hạn dùng test để chọn β.',
  'Reward':'Phản hồi sau hành động, ở Algorithm 2 là validation accuracy trên dữ liệu thật.'}
function glossary(q=''){
  return [...Object.entries(terms),...flashcards].filter(t=>t.join(' ').toLowerCase().includes(q.toLowerCase())).map(([k,v])=>`<dt><b>${k}</b></dt><dd>${v}</dd>`).join('')
}
function mastery(){
  return '<details class="card"><summary>Tự kiểm tra theo chủ đề</summary>'+lessons.map((l,i)=>{
    const score=l.quiz.filter((q,j)=>state.answers[i+'-'+j]===q.a).length
    return '<p><a href="#lesson-'+i+'">'+esc(l.title)+'</a> · '+score+'/'+l.quiz.length+' câu đúng</p>'
  }).join('')+'</details>'
}
function tracksView(){
  const done=state.modules||{}
  const section=(track,title,total)=> {
    const items=tracks.filter(t=>t[0][0]===track)
    const hours=items.reduce((sum,[id,,a,b])=>sum+(done[id]?a+b:0),0)
    return `<h2>${title} · ${hours}/${total} giờ</h2><progress value="${hours}" max="${total}"></progress>`+
    items.map(([id,name,a,b,pre,ids,lesson,task,q,why,source])=>`<details class="card module">
      <summary>${done[id]?'✓ ':''}${id} · ${name} · ${a+b}h</summary>
      <p>Cần biết ${pre} · ${a}h hướng dẫn + ${b}h thực hành</p>
      ${ids.map(i=>`<p><a href="#lecture-${i-1}">${lectureCompleted(i-1)?'✓ ':''}Buổi ${i} · ${lectures[i-1].minutes} phút</a> / <a href="#assignment-${i-1}">${labCompleted(i-1)?'✓ ':''}Lab ${i} · ${lectures[i-1].lab} phút đầu</a></p>`).join('')}
      <p>${lesson}</p><div class="key">${task}</div>
      <details><summary>${q}</summary><p>${why}</p></details>
      <a href="${source}" target="_blank" rel="noopener">Nguồn chính ↗</a>
      <label><input type="checkbox" ${done[id]?'checked':''} onchange="(state.modules??={})['${id}']=this.checked;save();render()"> Tôi đã giải thích ví dụ, trả lời câu hỏi và hoàn tất minh chứng theo rubric.</label>
      </details>`).join('')
  }
  return `<h1>SYNARA Research Lab</h1>
    <p>60 giờ cốt lõi và 40 giờ tự chọn là dự toán gồm tự học, thực nghiệm và viết báo cáo. Thanh tiến độ cộng số giờ dự kiến của mô-đun đã đánh dấu, không đo thời gian học thực tế. Học A1 → A7 rồi bắt đầu nghiên cứu. Chọn từng B theo câu hỏi của bạn. Thời gian buổi và lab cũ đã nằm trong ngân sách mô-đun. Dấu ✓ là tự đánh giá.</p>
    <div class="row"><a href="/references/TRACE.md">Paper ↔ code</a><a href="/labs/ASSESSMENT.md">Rubric</a><a href="/research/protocol.md">Hồ sơ nghiên cứu</a><a href="#research">Research Canvas</a><a href="/research/vision.py">A2 · Kiểm soát CNN</a><a href="/research/pilot.py">A6 · Pilot</a></div>
    <p>${state.lectureDone.length}/10 buổi · ${state.labDone.length}/10 lab · Còn lại ${tracks.filter(t=>!done[t[0]]).map(t=>t[0]).join(', ')||'—'}</p>
    <div id="activity"></div>${mastery()}${traceDemo()}
    ${section('A','Core',60)}${section('B','Advanced · tự chọn',40)}
    <h2>Sổ nghiên cứu</h2>
    ${['Câu hỏi','Đối chứng','Giao thức','Chạy lại','Phản biện'].map(k=>`<label><input type="checkbox" ${state.milestones?.[k]?'checked':''} onchange="(state.milestones??={})['${k}']=this.checked;save()">${k}</label> `).join('')}
    <textarea class="notearea" aria-label="Nhật ký" placeholder="Run ID · seed · checkpoint · kết quả · quyết định" oninput="state.log=this.value;save()">${esc(state.log)}</textarea>
    <h2>Thuật ngữ</h2><input type="search" placeholder="Tìm thuật ngữ" oninput="$('#terms').innerHTML=glossary(this.value)"><dl id="terms">${glossary()}</dl>
    <h2>GitHub · ${esc(profile.login||'cục bộ')}</h2>
    ${profile.login?`<p>Quyền cần có: đọc email, đọc metadata, đọc và ghi Contents tại repo đã chọn. Chỉ đồng bộ mã Python và điểm khi nộp. Không đưa dữ liệu riêng vào mã.</p>
    <form id="connect"><input required name="repo" value="${profile.login==='aminh2601'?'aminh2601/synara-study-lab':''}" placeholder="chủ/repo"><input required name="branch" value="main" placeholder="nhánh"><label><input type="checkbox" name="accepted"> Chỉ Accepted</label>
    <button>Bật đồng bộ</button></form>
    <button onclick="connection({enabled:false})">Tắt đồng bộ</button> <button onclick="connection({revoke:true})">Thu hồi token</button>
    <a href="https://github.com/settings/installations">Quản lý quyền App</a>`:profile.user?'Chưa cấu hình GitHub App.':'<a href="/login">Đăng nhập GitHub</a>'}
    <p>${esc(profile.target||'Đồng bộ tắt')} · AI ${profile.ai?'bật':'tắt'}</p>`
}
async function connection(data){
  try{
    const result=await api('connect',data)
    if(result.revoked===false) alert('Đã xóa phiên. Thu hồi quyền còn lại tại GitHub Settings.')
    location.reload()
  }catch(e){alert(e.message)}
}
function historyHtml(rows){
  return `<p>${rows.length} lượt gần nhất · ${rows.filter(r=>r.status==='Accepted').length} Accepted · Báo cáo cần mentor đánh giá</p>`+
  rows.map(r=>`<details><summary>Lab ${r.lab} · ${r.created} UTC · ${esc(r.status||'Chờ chấm')} ${r.score??'—'} · ${esc(r.sync||'Không đồng bộ')}</summary>
    <pre>${esc(r.output)}</pre>${r.sha?`<a href="https://github.com/${esc(r.target.split(':')[0])}/commit/${esc(r.sha)}">${esc(r.sha)}</a>`:
    r.target&&r.target===profile.target?`<button onclick="api('retry',{id:'${r.id}'}).then(()=>render()).catch(alert)">Thử lại</button>`:''}
    <pre>${esc(r.report)}</pre></details>`).join('')
}
async function activity(){
  drawTrace()
  const panel=$('#activity')
  if($('#connect')) $('#connect').onsubmit=e=>{
    e.preventDefault()
    connection({...Object.fromEntries(new FormData(e.target)),enabled:true})
  }
  if(!profile.user||!connected)return
  try{const data=await api('history')
    panel.innerHTML='<b>Tổng lượt nộp '+data.attempted+' · Accepted '+data.accepted+'</b>'+historyHtml(data.rows)}catch(e){panel.textContent=e.message}
}
