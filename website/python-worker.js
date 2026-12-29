importScripts('/runtime/pyodide.js')
onmessage = async ({data}) => {
  try {
    const lines = data.stdin.split('\n')
    const py = await loadPyodide({indexURL:location.origin+'/runtime/',stdin:()=>lines.shift()??null})
    if (Object.values(data.files).some(code=>code.includes('numpy'))) await py.loadPackage('numpy')
    for (const [name,code] of Object.entries(data.files)) py.FS.writeFile(name,code)
    const output=[]
    let size=0
    const write=line=>{if ((size+=line.length+1)<64000) output.push(line)}
    py.setStdout({batched:write})
    py.setStderr({batched:write})
    await py.runPythonAsync("import runpy; _ = runpy.run_path('main.py',run_name='__main__')")
    postMessage(output.join('\n')||'Hoàn tất')
  } catch (err) { postMessage(String(err)) }
}
