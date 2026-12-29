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
function workspace(){
  return researchView()+`<div class="row"><a href="/references/TRACE.md">Paper ↔ code</a><a href="/research/protocol.md">Hồ sơ nghiên cứu</a><a href="#sources">Tài liệu và nguồn</a></div>
    <h2>Sổ nghiên cứu</h2>
    ${['Câu hỏi','Đối chứng','Giao thức','Chạy lại','Phản biện'].map(k=>`<label><input type="checkbox" ${state.milestones?.[k]?'checked':''} onchange="(state.milestones??={})['${k}']=this.checked;save()">${k}</label> `).join('')}
    <textarea class="notearea" aria-label="Nhật ký" placeholder="Run ID · seed · checkpoint · kết quả · quyết định" oninput="state.log=this.value;save()">${esc(state.log)}</textarea>
    <h2>Thuật ngữ</h2><input type="search" placeholder="Tìm thuật ngữ" oninput="$('#terms').innerHTML=glossary(this.value)"><dl id="terms">${glossary()}</dl>
    `
}
function settings(){
  return `<h1>Cài đặt</h1>
    <label>Cỡ chữ bài học <select onchange="state.large=this.selectedIndex===1;save();render()"><option>Tiêu chuẩn</option><option ${state.large?'selected':''}>Lớn</option></select></label>
    <h2>AI Tutor</h2><p>${profile.ai?'Đã bật':'Đã tắt trên máy chủ'} · Chỉ gửi nội dung sau khi bạn xác nhận trong lab.</p>
    <label>Chế độ mặc định <select onchange="state.tutor=this.value;save()">${profile.modes.map(m=>`<option ${state.tutor===m?'selected':''}>${esc(m)}</option>`).join('')}</select></label>
    <h2>GitHub · ${esc(profile.login||'cục bộ')}</h2>
    ${profile.login?`<p>Quyền cần có: đọc email, đọc metadata, đọc và ghi Contents tại repo đã chọn. Chỉ đồng bộ mã Python và điểm khi nộp. Không đưa dữ liệu riêng vào mã.</p>
    <form id="connect"><input required name="repo" value="${esc(profile.target?.split(':')[0]||(profile.login==='aminh2601'?'aminh2601/synara-study-lab':''))}" placeholder="chủ/repo"><input required name="branch" value="${esc(profile.target?.split(':')[1]||'main')}"  placeholder="nhánh"><label><input type="checkbox" name="accepted" ${profile.policy==="accepted"?"checked":""}> Chỉ Accepted</label>
    <button>Bật đồng bộ</button></form>
    <button onclick="connection({enabled:false})">Tắt đồng bộ</button> <button onclick="connection({revoke:true})">Thu hồi token</button>
    <a href="https://github.com/settings/installations">Quản lý quyền App</a>`:profile.user?'Chưa cấu hình GitHub App.':'<a href="/login">Đăng nhập GitHub</a>'}
    <p>${esc(profile.target||'Đồng bộ tắt')}</p>`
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

  const panel=$('#activity')
  if($('#connect')) $('#connect').onsubmit=e=>{
    e.preventDefault()
    connection({...Object.fromEntries(new FormData(e.target)),enabled:true})
  }
  if(!panel||!profile.user||!connected)return
  try{const data=await api('history')
    panel.innerHTML='<b>Tổng lượt nộp '+data.attempted+' · Accepted '+data.accepted+'</b>'+historyHtml(data.rows)}catch(e){panel.textContent=e.message}
}
