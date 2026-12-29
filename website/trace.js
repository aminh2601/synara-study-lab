// A teaching trace with one shared, fixed sequence. No counterfactual evaluation.
function traceRows(values,patience,paper){
  const counts=[0,0],sums=[0,0]
  let arm=0,best=0,stale=0
  function select(t){
    if(t<2)return t
    const score=counts.map((n,j)=>sums[j]/(n+1e-5)+2*Math.sqrt(Math.log(t)/(n+1e-5)))
    return Number(score[1]>score[0])
  }
  return values.map((r,t)=>{
    if(!paper)arm=select(t)
    const used=arm
    counts[used]++
    sums[used]+=r
    stale=r>best?0:stale+1
    best=Math.max(r,best)
    if(paper&&stale>patience)arm=select(t+1)
    if(!paper&&stale>=patience)stale=0
    return {used,stale}
  })
}
function traceDemo(){
  return `<details class="card module"><summary>Algorithm 2 và train.py · điều gì xảy ra khi accuracy đứng yên?</summary>
    <p>Ví dụ giả lập cùng chuỗi reward theo phần trăm. Cố định lần rút đầu bằng arm 0. Mỗi ô ghi arm đã dùng. Di chuột để xem counter sau cập nhật.</p>
    ${E(String.raw`I_a=\frac{S_a}{n_a+10^{-5}}+2\sqrt{\frac{\log N}{n_a+10^{-5}}}`)}
    <p>N là tổng lượt đã học, nₐ số lần chọn arm a và Sₐ tổng reward của nó. Khi N dưới 2, selector trả N. Paper chỉ gọi lại sau khi counter vượt ngưỡng. Code gọi ở mỗi epoch.</p>
    <label>Patience <input id="patience" type="range" min="0" max="6" value="2" oninput="drawTrace()"> <output id="threshold"></output></label>
    <div id="rows" aria-live="polite"></div>
    <p>Vì sao hai dòng có thể khác ngay ở epoch 2? Thử patience bằng 0. Chuỗi reward đã cố định nên không dùng demo để kết luận policy tốt hơn.</p>
    </details>`
}
function drawTrace(){
  const values=[60,61,61,61,61,62,62,60,60,60]
  const p=Number($('#patience').value)
  $('#threshold').value=p
  $('#rows').innerHTML=['PDF','Code'].map((label,i)=>`<p>${label}</p><div class="trace">${traceRows(values,p,!i).map(({used,stale},j)=>`<span title="Epoch ${j+1} · counter ${stale}" class="arm${used}">${used}<br><small>${values[j]}%</small></span>`).join('')}</div>`).join('')
}
