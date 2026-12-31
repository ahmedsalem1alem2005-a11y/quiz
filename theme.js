
(()=>{
const $=id=>document.getElementById(id);
const defaults={dark:{accent:'#9654ff',background:'#0b0b18',sidebar:'#101020',text:'#f7f6ff'},light:{accent:'#7139db',background:'#f4f3fb',sidebar:'#ffffff',text:'#201d35'}};
const presets={purple:defaults.dark,ocean:{accent:'#268bff',background:'#071c30',sidebar:'#0c2944',text:'#eef8ff'},forest:{accent:'#32b879',background:'#10231b',sidebar:'#173326',text:'#effff4'},sunset:{accent:'#ee7850',background:'#29171b',sidebar:'#3b2228',text:'#fff3e9'},light:defaults.light};
let saved={};try{saved=JSON.parse(localStorage.getItem('sq_colors')||'{}')}catch{}
let mode=saved.mode==='light'?'light':'dark', palettes={...defaults,...saved.palettes},current={...palettes[mode]};
const store=()=>{try{localStorage.setItem('sq_colors',JSON.stringify({mode,palettes}))}catch{}};
const hex=v=>/^#[0-9a-f]{6}$/i.test(v);
function lum(h){const a=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}
function apply(){const r=document.documentElement.style,c=current;const on=lum(c.accent)>.45?'#171124':'#ffffff';const tokens={bg:c.background,sidebar:c.sidebar,text:c.text,muted:mix(c.text,c.background,.35),panel:mix(c.background,c.text,.055),panel2:mix(c.background,c.text,.1),line:mix(c.background,c.text,.17),purple:c.accent,purple2:mix(c.accent,c.background,.22),'accent-text':c.accent,'on-accent':on};Object.entries(tokens).forEach(([k,v])=>r.setProperty('--'+k,v));document.body.classList.toggle('light',mode==='light');r.setProperty('--scheme',mode);$('themeToggle').setAttribute('aria-pressed',String(mode==='light'));for(const [key,id] of Object.entries({accent:'accent',background:'background',sidebar:'sidebar',text:'text'})){$(id+'Color').value=c[key];$(id+'Hex').value=c[key]}const contrast=(Math.max(lum(c.background),lum(c.text))+.05)/(Math.min(lum(c.background),lum(c.text))+.05);$('themeContrast').textContent='Text contrast: '+contrast.toFixed(1)+':1 — '+(contrast>=4.5?'Good for normal text.':'Low contrast; consider more separation.');const meta=$('theme-color');if(meta)meta.content=c.background}
for(const id of ['accent','background','sidebar','text']){const color=$(id+'Color'),text=$(id+'Hex');color.addEventListener('input',()=>{current[id]=color.value;text.value=color.value;apply()});text.addEventListener('input',()=>{if(hex(text.value)){current[id]=text.value;color.value=text.value;const raw=text.value;apply();text.value=raw}})}
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{const p=b.dataset.preset;if(p==='light'){mode='light'}else if(p==='purple'){mode='dark'}current={...presets[p]};apply();$('themeStatus').textContent='Preset previewed. Save to keep it.'});
$('themeForm').onsubmit=e=>{e.preventDefault();palettes[mode]={...current};store();$('themeStatus').textContent='Colors saved on this browser.';window.skillToast?.('Colors saved!')};
$('resetColors').onclick=()=>{current={...defaults[mode]};palettes[mode]={...current};store();apply();$('themeStatus').textContent='Default colors restored.'};
$('themeToggle').onclick=()=>{mode=mode==='dark'?'light':'dark';current={...palettes[mode]};apply();store()};
apply();
})();
