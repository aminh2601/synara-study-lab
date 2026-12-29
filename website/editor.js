async function openEditor(i) {
  const editor = $('#editor'), report = $('#lab-report'), output = $('#console');
  const buttons = document.querySelectorAll('button[data-action]');
  const work = labWork(i);
  function busy(on) {
    editor.disabled = report.disabled = on;
    buttons.forEach(button => button.disabled = on);
  }
  async function request(action) {
    const response = await fetch('/api/' + (i + 1) + '/' + action, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({code:editor.value, report:report.value})
    });
    if (!response.ok) throw Error('Mở http://localhost:8000 sau khi chạy python scripts/study.py');
    const data = await response.json();
    if (data.error) throw Error(data.error);
    return data;
  }
  busy(true);
  try {
    const data = await request('load');
    if (!editor.isConnected) return;
    editor.value = work.code ?? data.code;
    report.value = work.report || data.report;
    $('#contract').textContent = data.contract;
    output.textContent = 'Python local · 20 giây · Chỉ chạy code bạn tin tưởng. Test không chấm báo cáo.';
  } catch (error) {
    editor.value = lectures[i].exercise.starter;
    report.disabled = false;
    output.textContent = error.message;
    return;
  }
  busy(false);
  editor.oninput = () => { work.code = editor.value; save(); };
  editor.onkeydown = event => {
    if (event.ctrlKey && event.key === 'Enter') buttons[0].click();
  };
  buttons.forEach(button => button.onclick = async () => {
    const action = button.dataset.action;
    busy(true);
    output.textContent = button.textContent + '…';
    try {
      const data = await request(action);
      output.textContent = data.output;
      if (action === 'submit' && !labCompleted(i)) {
        state.labDone.push(i);
        save();
        if (editor.isConnected) {
          render();
          $('#console').textContent = data.output;
        }
      }
    } catch (error) {
      output.textContent = 'Chưa thành công\n' + error.message;
    } finally {
      busy(false);
    }
  });
}
