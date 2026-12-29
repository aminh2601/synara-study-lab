const M=(latex,display=false)=>katex.renderToString(latex,{displayMode:display,throwOnError:false,strict:'ignore',trust:false});
const E=latex=>'<div class="equation" tabindex="0">'+M(latex,true)+'</div>';
const I=latex=>M(latex,false);
const safeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const renderFormula=s=>formulaMap[s]?E(formulaMap[s]):'<div class="formula-text">'+s+'</div>';
function highlightPython(code){
  const re=/(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:def|return|if|elif|else|for|in|while|import|from|as|raise|assert|pass|continue|break|None|True|False|and|or|not|with|class|lambda|try|except)\b|\b\d+(?:\.\d+)?\b)/g;
  let out='',last=0;for(const m of code.matchAll(re)){out+=safeText(code.slice(last,m.index));const t=m[0],cl=t[0]==='#'?'comment':t[0]==='"'||t[0]==="'"?'string':/^\d/.test(t)?'number':'keyword';out+='<span class="tok-'+cl+'">'+safeText(t)+'</span>';last=m.index+t.length}return out+safeText(code.slice(last));
}


const inlineMap={"θₜ₊₁": "\\theta_{t+1}", "θₜ": "\\theta_t", "θ̂_a": "\\hat\\theta_a", "xₜ": "x_t", "aₜ": "a_t", "rₜ": "r_t", "μ_a": "\\mu_a", "Q̂_a": "\\hat Q_a", "N_a": "N_a", "S_a": "S_a", "A_a⁻¹": "A_a^{-1}", "A_a": "A_a", "b_a": "b_a", "p_y": "p_y", "xᵢ": "x_i", "yᵢ": "y_i", "zᵢ": "z_i", "pᵢ": "p_i", "xᵀ": "x^\\top", "Σ⁻¹": "\\Sigma^{-1}", "N_B": "N_B", "N_A": "N_A", "ℝᵈ": "\\mathbb R^d", "ℝ⁴⁰⁹⁶": "\\mathbb R^{4096}", "√(.1²+.2²)": "\\sqrt{0.1^2+0.2^2}", "√((z−μ)ᵀΣ⁻¹(z−μ))": "\\sqrt{(z-\\mu)^\\top\\Sigma^{-1}(z-\\mu)}", "√(ln(1/δ)/(2N))": "\\sqrt{\\frac{\\ln(1/\\delta)}{2N}}", "√(2 ln t/N)": "\\sqrt{\\frac{2\\ln t}{N}}", "√N_a": "\\sqrt{N_a}", "θ̂": "\\hat\\theta", "x₀=1": "x_0=1", ".9¹⁰": "0.9^{10}", "H×W×3": "H\\times W\\times 3", "θₜ₊₁ = θₜ − ηgₜ": "\\theta_{t+1}=\\theta_t-\\eta g_t", "p_true": "p_{\\rm true}", "Δval loss": "\\Delta L_{\\rm val}"};
function enhanceInlineMath(root){
 if(!root||!document.createTreeWalker)return;
 const keys=Object.keys(inlineMap).sort((a,b)=>b.length-a.length);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let nodes=[],n;while(n=walker.nextNode()){if(!n.parentElement.closest('pre,code,textarea,input,script,style,.katex,.equation,.formula-text,.code-panel,button')&&keys.some(k=>n.nodeValue.includes(k)))nodes.push(n)}
 for(const node of nodes){let s=node.nodeValue,out=document.createDocumentFragment();while(s){let pos=Infinity,key='';for(const k of keys){const x=s.indexOf(k);if(x>=0&&x<pos){pos=x;key=k}}if(!key){out.append(document.createTextNode(s));break}out.append(document.createTextNode(s.slice(0,pos)));let span=document.createElement('span');span.innerHTML=I(inlineMap[key]);out.append(span);s=s.slice(pos+key.length)}node.replaceWith(out)}
}
