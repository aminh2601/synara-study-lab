const menu={home:'Tổng quan',tracks:'Lộ trình học',assignments:'Bài tập & Labs',research:'Research Workspace',settings:'Cài đặt'}
const sequence=tracks.flatMap(([id,,,,,ids])=>[
  'module-'+id,...ids.flatMap(n=>['lecture-'+(n-1),...lectures[n-1].items.map(j=>'lesson-'+j)])
])
function owner(route){
  const index=sequence.indexOf(route)
  return index<0?'':sequence.slice(0,index+1).findLast(x=>x.startsWith('module-')).slice(7)
}
function side(){
  const current=Object.hasOwn(menu,page)?page:page.startsWith('assignment-')?'assignments':'tracks'
  return `<aside class="${mobile?'open':''}"><div class="brand"><div class="logo">Σ</div><div><b>SYNARA</b><small>Research Lab</small></div>
    <button class="mobile-toggle ghost" onclick="mobile=false;this.closest('aside').classList.remove('open')">Đóng</button></div>
    <nav>${Object.entries(menu).map(([id,label])=>`<a class="navbtn ${current===id?'active':''}" ${current===id?'aria-current="page"':''} href="#${id}" onclick="mobile=false;this.closest('aside').classList.remove('open')">${label}</a>`).join('')}</nav>
    <a class="account" href="#settings">GitHub · ${esc(profile.login|| (profile.user?'Cục bộ':'Chưa đăng nhập'))}</a></aside>`
}
function moduleList(rows){
  return rows.map(([id,title,a,b])=>`<a class="module" href="#module-${id}"><b>${id}</b><span>${title}</span><small>${state.modules?.[id]?'Đã xong':(a+b)+' giờ'}</small></a>`).join('')
}
function tracksView(){
  return '<h1>Lộ trình học</h1>'+coreList()
}
function coreList(){
  return `<h2>Core · 60 giờ</h2><p>Học lần lượt từ A1 đến A7. Thời lượng đã bao gồm bài giảng và thực hành.</p>
    ${moduleList(tracks.slice(0,7))}
    <details><summary>Advanced · 40 giờ tự chọn</summary>${moduleList(tracks.slice(7))}</details>`
}
function home(){
  const core=tracks.slice(0,7), done=t=>state.modules?.[t[0]]
  const hours=core.reduce((sum,t)=>sum+(done(t)?t[2]+t[3]:0),0)
  const current=core.find(t=>!done(t))
  const last='lesson-'+state.last
  const resume=owner(last)===current?.[0]&&!seen(state.last)?last:sequence.find(route=>{
    const [kind,key]=route.split('-')
    return owner(route)===current?.[0] && (kind==='lecture'?!lectureCompleted(+key):kind==='lesson'&&!seen(+key))
  })
  const guest=profile.user===null
  return `<h1>${guest?'SYNARA Research Lab':'Tổng quan'}</h1>
    <section class="overview"><small>${guest?'Core · 60 giờ':current?'Core · '+current[0]:'Core · Đã hoàn thành'}</small>
    <h2>${guest?'Từ dữ liệu tổng hợp đến nghiên cứu SYNARA':current?.[1]||'Research Workspace'}</h2>
    <p>${guest?'Đăng nhập để lưu tiến độ, chạy Python và nhận kết quả chấm bài.':hours+'/60 giờ theo các mô-đun đã hoàn thành · '+state.labDone.length+'/10 lab'}</p>
    ${guest?'':`<div class="segments">${core.map(t=>`<a href="#module-${t[0]}" class="${done(t)?'finished':''}" style="flex:${t[2]+t[3]}">${t[0]}</a>`).join('')}</div>`}
    <a class="primary" href="${guest?'/login':'#'+(current?resume||'module-'+current[0]:'research')}">${guest?'Đăng nhập GitHub':current?'Tiếp tục học':'Mở sổ nghiên cứu'}</a></section>
    ${guest?coreList():`<h2>Hoạt động gần đây</h2><div id="activity"></div>${mastery()}`}`
}
const goals=['Tính và kiểm tra gradient, KL và khoảng cách giữa các phân phối','So sánh đặc trưng ảnh trước và sau huấn luyện','Ước lượng độ phủ và nhận diện dịch chuyển phân phối','So sánh UCB, drift và LinUCB','Đối chiếu DPS, FCS và thuật toán chọn loader với mã nguồn','Thiết kế phép so sánh ghép cặp có thể tái lập','Xây dựng giả thuyết và tiêu chí bác bỏ','Suy ra bonus và đánh giá giới hạn regret','Cập nhật posterior và so sánh chính sách','Tính giá trị Shapley cho từng nhóm ảnh','Phân biệt gain, level và ảnh hưởng của discount','Lập khoảng bootstrap theo cặp','Đối chiếu kết quả trên cùng giao thức']
function moduleView(t){
  const [id,title,a,b,pre,ids,body,task,q,why,source]=t
  const done=state.modules?.[id]
  const labs=ids.length?ids:[{B1:5,B2:5,B3:6,B4:1,B5:10,B6:10}[id]]
  return `<a href="#tracks">← Lộ trình học</a><h1>${id} · ${title}</h1>
    <p>${a} giờ hướng dẫn · ${b} giờ thực hành · Cần biết ${pre}</p>
    <h2>Mục tiêu</h2><p>${goals[tracks.indexOf(t)]}</p>
    ${ids.map(n=>`<a class="module" href="#lecture-${n-1}"><b>${nfmt(n-1)}</b><span>${esc(lectures[n-1].title)}</span><small>${lectureCompleted(n-1)?'Đã học':'Mở bài'}</small></a>`).join('')}
    <article class="article"><h2>Ví dụ và lập luận</h2><p>${esc(body)}</p>
    <details><summary>${esc(q)}</summary><p>${esc(why)}</p></details>
    ${id==='A5'?traceDemo():''}
    <h2>Bài tập và thực hành</h2><p>${esc(task)}</p>
    <div class="row">${labs.map(n=>`<a href="#assignment-${n-1}">Lab ${nfmt(n-1)}${labCompleted(n-1)?' ✓':''}</a>`).join('')}
    <a href="/labs/ASSESSMENT.md">Rubric</a><a href="${source}">Nguồn chính</a>
    ${id==='A2'?'<a href="/research/vision.py">CNN</a>':id==='A6'?'<a href="/research/pilot.py">Pilot</a>':id==='A7'?'<a href="#exam">Kiểm tra tổng hợp</a>':''}</div></article>
    <p>${ids.length?ids.filter(n=>lectureCompleted(n-1)).length+'/'+ids.length+' bài giảng · '+ids.filter(n=>labCompleted(n-1)).length+'/'+ids.length+' lab · ':''}${done?'Đã hoàn thành':'Chưa hoàn thành'}</p>
    <label><input type="checkbox" ${done?'checked':''} onchange="(state.modules??={})['${id}']=this.checked;save();render()"> Đánh dấu hoàn thành sau khi giải thích ví dụ, trả lời câu hỏi và hoàn tất minh chứng theo rubric</label>`
}
function readingNav(){
  const i=sequence.indexOf(page), id=owner(page)
  const previous=page==='module-B1'?'tracks':sequence[i-1]||'tracks'
  return `<div class="footer-nav"><a href="#${previous}">← ${previous==='tracks'?'Lộ trình':'Bài trước'}</a><a href="#module-${id}">${id}</a>
    <a href="#${id==='A7'||!sequence[i+1]?'research':sequence[i+1]}">${id==='A7'||!sequence[i+1]?'Research Workspace':'Bài tiếp theo →'}</a></div>`
}
function review(i){
  const topics=[0,3,2,10,10,4,4,6,5,5,11,7,8,8,9,9,13,15,10,12,13,2,14,15,3]
  return `<details><summary>Thẻ ôn tập và tài liệu</summary>
    ${flashcards.map(([term,definition],j)=>topics[j]===i?`<details><summary>${esc(term)}</summary><p>${esc(definition)}</p><button class="secondary" onclick="flashIndex=${j};markKnown();this.textContent='Đã nhớ'">${state.flashKnown.includes(j)?'Đã nhớ':'Đánh dấu đã nhớ'}</button></details>`:'').join('')}
    <div class="row"><a href="#flash">Ôn tất cả thẻ</a><a href="#sources">Tài liệu và nguồn</a></div></details>`
}
