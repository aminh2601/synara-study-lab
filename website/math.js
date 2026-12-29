const M=(latex,display=false)=>katex.renderToString(latex,{displayMode:display,throwOnError:false,strict:'ignore',trust:false});
const E=latex=>'<div class="equation" tabindex="0">'+M(latex,true)+'</div>';
const I=latex=>M(latex,false);
const safeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function renderFormula(s){
  if(formulaMap[s])return E(formulaMap[s])
  if(s.startsWith('best ='))return '<pre><code>'+safeText(s)+'</code></pre>'
  return '<div class="formula-text">'+safeText(s)+'</div>'
}
function highlightPython(code){
  const re=/(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:def|return|if|elif|else|for|in|while|import|from|as|raise|assert|pass|continue|break|None|True|False|and|or|not|with|class|lambda|try|except)\b|\b\d+(?:\.\d+)?\b)/g;
  let out='',last=0;for(const m of code.matchAll(re)){out+=safeText(code.slice(last,m.index));const t=m[0],cl=t[0]==='#'?'comment':t[0]==='"'||t[0]==="'"?'string':/^\d/.test(t)?'number':'keyword';out+='<span class="tok-'+cl+'">'+safeText(t)+'</span>';last=m.index+t.length}return out+safeText(code.slice(last));
}


const inlineMap={"θₜ₊₁": "\\theta_{t+1}", "θₜ": "\\theta_t", "θ̂_a": "\\hat\\theta_a", "xₜ": "x_t", "aₜ": "a_t", "rₜ": "r_t", "μ_a": "\\mu_a", "Q̂_a": "\\hat Q_a", "N_a": "N_a", "S_a": "S_a", "A_a⁻¹": "A_a^{-1}", "A_a": "A_a", "b_a": "b_a", "p_y": "p_y", "xᵢ": "x_i", "yᵢ": "y_i", "zᵢ": "z_i", "pᵢ": "p_i", "xᵀ": "x^\\top", "Σ⁻¹": "\\Sigma^{-1}", "N_B": "N_B", "N_A": "N_A", "ℝᵈ": "\\mathbb R^d", "ℝ⁴⁰⁹⁶": "\\mathbb R^{4096}", "√(.1²+.2²)": "\\sqrt{0.1^2+0.2^2}", "√((z−μ)ᵀΣ⁻¹(z−μ))": "\\sqrt{(z-\\mu)^\\top\\Sigma^{-1}(z-\\mu)}", "√(ln(1/δ)/(2N))": "\\sqrt{\\frac{\\ln(1/\\delta)}{2N}}", "√(2 ln t/N)": "\\sqrt{\\frac{2\\ln t}{N}}", "√N_a": "\\sqrt{N_a}", "θ̂": "\\hat\\theta", "x₀=1": "x_0=1", ".9¹⁰": "0.9^{10}", "H×W×3": "H\\times W\\times 3", "θₜ₊₁ = θₜ − ηgₜ": "\\theta_{t+1}=\\theta_t-\\eta g_t", "p_true": "p_{\\rm true}", "Δval loss": "\\Delta L_{\\rm val}"};
Object.assign(inlineMap,{
  'KL(P‖Q)=0':'\\mathrm{KL}(P\\Vert Q)=0','1/√N_a':'\\frac1{\\sqrt{N_a}}','A^{-1}':'A^{-1}',
  'γ=1':'\\gamma=1','γ=.9':'\\gamma=.9','1/.12≈8.33 > 1/.4=2.5':'\\frac1{.12}\\approx8.33>\\frac1{.4}=2.5',
  '10/73≈13.7%':'\\frac{10}{73}\\approx13.7\\%','z=[2,0,−1]':'z=[2,0,-1]',
  'p_s(x,y)':'p_s(x,y)','p_r(x,y)':'p_r(x,y)','qᵢ=0':'q_i=0',
  'FCS=1/KL':'\\mathrm{FCS}=\\frac1{\\mathrm{KL}}',
  'pᵢ=(zᵢ+ε)/Σ(zⱼ+ε)':'p_i=\\frac{z_i+\\varepsilon}{\\sum_j(z_j+\\varepsilon)}',
  'exp(E_x KL(p(y|x)‖p(y)))':'\\exp(\\mathbb E_x\\,\\mathrm{KL}(p(y\\mid x)\\Vert p(y)))',
  'μ_r=0, μ_s=1, σ_r=2, σ_s=1':'\\mu_r=0,\\ \\mu_s=1,\\ \\sigma_r=2,\\ \\sigma_s=1',
  '(0−1)²+(2−1)²=2':'(0-1)^2+(2-1)^2=2','μ*=.8':'\\mu^*=.8','μ=.6':'\\mu=.6',
  'T=ΣN_a':'T=\\sum N_a','β=2':'\\beta=2','ε=10⁻⁵':'\\varepsilon=10^{-5}','β=√2':'\\beta=\\sqrt2',
  'β=.5':'\\beta=.5','β=0':'\\beta=0','A_a+=xxᵀ':'A_a\\mathrel{+}=xx^\\top','b_a+=rx':'b_a\\mathrel{+}=rx',
  'x=[1, progress]':'x=[1,\\mathrm{progress}]','θ=[.08,−.06]':'\\theta=[.08,-.06]','θ=[.01,.08]':'\\theta=[.01,.08]',
  'A_val(final)−A_val(initial)':'A_{\\rm val}(\\text{final})-A_{\\rm val}(\\text{initial})',
  'Φ′=1/(KL+ε)':"\\Phi'=\\frac1{\\mathrm{KL}+\\varepsilon}",'g_s,g_val':'g_s,g_{\\rm val}',
  'L_val(θ−ηg_s)≈L_val(θ)−ηg_valᵀg_s':'L_{\\rm val}(\\theta-\\eta g_s)\\approx L_{\\rm val}(\\theta)-\\eta g_{\\rm val}^\\top g_s',

  'y ∈ {0,1}':'y\\in\\{0,1\\}', 'z=wᵀx':'z=w^\\top x','p=1/(1+exp(−z))':'p=\\frac1{1+\\exp(-z)}',
  'ℓ=−y log p−(1−y)log(1−p)':'\\ell=-y\\log p-(1-y)\\log(1-p)',
  '−y/p+(1−y)/(1−p)=(p−y)/(p(1−p))':'-\\frac yp+\\frac{1-y}{1-p}=\\frac{p-y}{p(1-p)}',
  'p′(z)=p(1−p)':"p'(z)=p(1-p)",'n‖u−m‖²':'n\\lVert u-m\\rVert^2',
  'm[1−(1−1/m)^n]':'m[1-(1-1/m)^n]','(1−1/m)^n':'(1-1/m)^n',
  '(r−xᵀθ)²':'(r-x^\\top\\theta)^2','λ‖θ‖²':'\\lambda\\lVert\\theta\\rVert^2',
  'Aθ=b':'A\\theta=b','A=λI+Σxxᵀ':'A=\\lambda I+\\sum xx^\\top','b=Σxr':'b=\\sum xr',
  '√(4/5)':'\\sqrt{4/5}','(3+4)/(1+2)=7/3':'\\frac{3+4}{1+2}=\\frac73',
  'dᵢ':'d_i','√(3/3)=1':'\\sqrt{3/3}=1','r+γV':'r+\\gamma V','γ<0,3':'\\gamma<0{,}3',
  'P(m−μ≥u)≤exp(−2nu²)':'P(m-\\mu\\ge u)\\le\\exp(-2nu^2)','t⁻⁴':'t^{-4}',
  'u=√(2 log t/n)':'u=\\sqrt{\\frac{2\\log t}{n}}','2u<Δ':'2u<\\Delta','n>8 log t/Δ²':'n>\\frac{8\\log t}{\\Delta^2}',
  'p^(a−1)(1−p)^(b−1)':'p^{a-1}(1-p)^{b-1}','Beta(a+s,b+f)':'\\mathrm{Beta}(a+s,b+f)',
  'v(S∪{i})−v(S)':'v(S\\cup\\{i\\})-v(S)','rₜ=Lₜ₋₁−Lₜ':'r_t=L_{t-1}-L_t','Lₜ':'L_t','L₀−L₂':'L_0-L_2','L₁':'L_1',
  'd=[−1,2,2]':'d=[-1,2,2]','5/70≈7,14%':'\\frac5{70}\\approx7{,}14\\%',
  'H₁: E[ΔA_val | state, arm]':'H_1:\\mathbb E[\\Delta A_{\\rm val}\\mid\\text{state},\\text{arm}]'
})
const tokens=Object.keys(inlineMap).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
const notation=new RegExp([/\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$\$[\s\S]+?\$\$|\$[^$\n]+\$/.source,...tokens].join('|'),'g')
function enhanceInlineMath(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  const nodes=[]
  while(walker.nextNode()){
    const node=walker.currentNode
    if(!node.parentElement.closest('pre,code,textarea,input,select,script,style,.katex,.katex-error,.equation,.code-panel,#ace,#contract,#grade,svg'))nodes.push(node)
  }
  for(const node of nodes){
    const text=node.data, parts=[]
    let end=0
    for(const match of text.matchAll(notation)){
      const raw=match[0], display=raw.startsWith('$$')||raw.startsWith('\\[')
      const trim=raw.startsWith('$')&&!display?1:2
      const span=document.createElement('span')
      span.innerHTML=M(inlineMap[raw]||raw.slice(trim,-trim),display)
      parts.push(text.slice(end,match.index),span)
      end=match.index+raw.length
    }
    if(end)node.replaceWith(...parts,text.slice(end))
  }
}
