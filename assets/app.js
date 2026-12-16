'use strict';
const $=id=>document.getElementById(id), panel=$('tool');
$('theme')?.addEventListener('click',()=>{document.documentElement.classList.toggle('dark');try{localStorage.setItem('hp-theme',document.documentElement.classList.contains('dark')?'dark':'light')}catch{}});try{if(localStorage.getItem('hp-theme')==='dark')document.documentElement.classList.add('dark')}catch{}
if(panel){
let tool='humanize', previous=[], future=[], controller=null, worker=null, busy=false, serial=0;const src=$('source'),out=$('output'),engine=$('engine'),mode=$('mode');const wc=s=>(s.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
const status=s=>$('status').textContent=s;function counts(){ $('sourceCount').textContent=`${wc(src.value)} / ${panel.dataset.limit} words`; $('outputCount').textContent=`${wc(out.value)} words`; for(const id of ['copy','download','print'])$(id).disabled=!out.value; $('undo').disabled=!previous.length; $('redo').disabled=!future.length; }
function engineUI(){const ai=engine.value==='browser';mode.querySelector('[value=deep]').disabled=!ai;mode.querySelector('[value=custom]').disabled=false;if(!ai&&mode.value==='deep')mode.value='advanced';$('engineNote').textContent=ai?'Experimental local AI: first use downloads the selected model once (light ~0.4 GB, quality ~1 GB) and caches it in your browser. Long text is processed in sections automatically, up to 10,000 words. Processing stays on your device.':'Instant rules are English-focused. Deep rewriting and multilingual generation require the optional browser model.';}
engine.addEventListener('change',engineUI);engineUI();
setTimeout(()=>{if(engine.value==='browser'&&!worker){worker=new Worker('assets/ai-worker.js?v=3',{type:'module'});
 worker.onmessage=e=>{const d=e.data;if(d.type==='progress')$('modelStatus').textContent=d.message;
  if(d.type==='loaded')$('modelStatus').textContent='Model loaded and cached — ready, works offline.';};
 $('modelStatus').textContent='Preloading AI model in background…';
 worker.postMessage({action:'load',model:$('model').value});}},1500);
(function(){const gpu=!!navigator.gpu,mem=navigator.deviceMemory||0;
 const rec=gpu&&(!mem||mem>=4)?'quality':'light';
 if(rec==='quality')$('model').value='quality';
 $('hwNote').textContent='Your device: '+(gpu?'WebGPU available':'no WebGPU (CPU/WASM fallback)')+(mem?', ~'+mem+' GB RAM reported':'')+'. Recommended AI model: '+(rec==='quality'?'Quality Qwen 1.5B':'Light Qwen 0.5B')+'. Models download once and are cached in your browser; your text never leaves this device.';})();src.addEventListener('input',counts);out.addEventListener('input',counts);counts();
$('loadModel').onclick=()=>{if(!worker)worker=new Worker('assets/ai-worker.js?v=3',{type:'module'});
 worker.onmessage=e=>{const d=e.data;if(d.type==='progress')$('modelStatus').textContent=d.message;
  if(d.type==='loaded')$('modelStatus').textContent='Model loaded and cached — ready, works offline.';
  if(d.type==='error')$('modelStatus').textContent=d.message;};
 $('modelStatus').textContent='Downloading model…';worker.postMessage({action:'load',model:$('model').value});};
$('clearCache').onclick=async()=>{try{const keys=await caches.keys();
 await Promise.all(keys.map(k=>caches.delete(k)));worker?.terminate();worker=null;
 $('modelStatus').textContent='Cached model deleted. It will download again on next AI use.';}
 catch{$('modelStatus').textContent='Cache could not be cleared in this browser.';}};
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;$('loadModel').onclick=()=>{if(!worker)worker=new Worker('assets/ai-worker.js?v=3',{type:'module'});
 worker.onmessage=e=>{const d=e.data;if(d.type==='progress')$('modelStatus').textContent=d.message;
  if(d.type==='loaded')$('modelStatus').textContent='Model loaded and cached — ready, works offline.';
  if(d.type==='error')$('modelStatus').textContent=d.message;};
 $('modelStatus').textContent='Downloading model…';worker.postMessage({action:'load',model:$('model').value});};
$('clearCache').onclick=async()=>{try{const keys=await caches.keys();
 await Promise.all(keys.map(k=>caches.delete(k)));worker?.terminate();worker=null;
 $('modelStatus').textContent='Cached model deleted. It will download again on next AI use.';}
 catch{$('modelStatus').textContent='Cache could not be cleared in this browser.';}};
document.querySelectorAll('.tab').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$('run').textContent='✦ '+({humanize:'Humanize text',grammar:'Correct grammar',paraphrase:'Paraphrase text',summarize:'Summarize text',expand:'Expand text',shorten:'Shorten text',simplify:'Simplify text'}[tool]||'Humanize text');}));
$('paste').onclick=async()=>{try{src.value=await navigator.clipboard.readText();counts()}catch{status('Clipboard unavailable. Paste with Ctrl+V.')}};
$('sample').onclick=()=>{src.value='In today’s rapidly evolving digital landscape, businesses must utilize technology in order to improve their operations. Furthermore, it is important to note that teams are able to collaborate on a daily basis. The company invested £2,500 in 2026.';counts()};
$('clear').onclick=()=>{src.value='';counts()};$('upload').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{
 if(f.size>5000000)throw Error('File too large (5 MB maximum).');
 const name=f.name.toLowerCase();
 if(name.endsWith('.docx')){
   status('Reading DOCX locally…');
   if(!window.mammoth)await new Promise((res,rej)=>{const s=document.createElement('script');
     s.src='https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';s.onload=res;s.onerror=rej;document.head.append(s);});
   const r=await window.mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});
   src.value=r.value;
 }else if(name.endsWith('.pdf')){
   status('Reading PDF locally…');
   const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.min.mjs');
   pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.worker.min.mjs';
   const doc=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;let out='';
   for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);const tc=await page.getTextContent();
     out+=tc.items.map(it=>it.str).join(' ')+'\n\n';}
   if(!out.trim())throw Error('No extractable text — this looks like a scanned PDF (OCR not supported).');
   src.value=out.trim();
 }else src.value=await f.text();
 counts();status('File loaded locally. Nothing was uploaded.');
 }catch(ex){status(ex.message||'Could not read that file.')}finally{e.target.value=''}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(out.value);status('Copied.')}catch{out.select();status('Select and copy with Ctrl+C.')}};
$('download').onclick=()=>{const fmt=$('exportFmt').value;let content=out.value,type='text/plain;charset=utf-8',ext='txt';
 if(fmt==='md'){ext='md';type='text/markdown;charset=utf-8';}
 if(fmt==='html'){ext='html';type='text/html;charset=utf-8';
   content='<!doctype html><html><head><meta charset="utf-8"><title>ZeroAI output</title></head><body>'+
   out.value.split(/\n{2,}/).map(p=>'<p>'+p.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>').join('')+'</body></html>';}
 if(fmt==='doc'){ext='doc';type='application/msword';
   content='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>'+
   out.value.split(/\n{2,}/).map(p=>'<p>'+p.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>').join('')+'</body></html>';}
 const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');
 a.href=u;a.download='zeroai-output.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('print').onclick=()=>{const d=document.createElement('div');d.id='printContent';d.style.display='none';d.textContent=out.value;panel.append(d);window.print();d.remove()};
$('undo').onclick=()=>{future.push(out.value);out.value=previous.pop()??'';counts();status('Previous result restored.')};
$('redo').onclick=()=>{previous.push(out.value);out.value=future.pop()??'';counts();status('Result restored.')};
function compare(a,b){const el=$('diff');el.replaceChildren();const x=a.split(/(\s+)/),y=b.split(/(\s+)/);let l=0,r=0;while(l<x.length&&l<y.length&&x[l]===y[l])l++;while(r<x.length-l&&r<y.length-l&&x[x.length-1-r]===y[y.length-1-r])r++;el.append(document.createTextNode(x.slice(0,l).join('')));if(x.length-l-r){const d=document.createElement('del');d.textContent=x.slice(l,x.length-r).join('');el.append(d)}if(y.length-l-r){const i=document.createElement('ins');i.textContent=y.slice(l,y.length-r).join('');el.append(i)}if(r)el.append(document.createTextNode(x.slice(x.length-r).join('')));if(a===b)el.textContent='No changes were necessary or supported by this engine.';}
function detectLang(t){
 if(/[\u0600-\u06FF]/.test(t))return /[ٹڈڑےھ]/.test(t)?'Urdu':'Arabic / Urdu script';
 if(/[\u0900-\u097F]/.test(t))return 'Hindi';
 if(/\b(hai|hain|karna|kya|aur|nahi|mera|tum|aap)\b/i.test(t)&&!/\b(the|and|is|of)\b/i.test(t))return 'Roman Urdu';
 if(/\b(el|la|los|una|para|con)\b/i.test(t))return 'Spanish';
 if(/\b(le|la|les|une|pour|avec)\b/i.test(t))return 'French';
 if(/\b(der|die|das|und|für|mit)\b/i.test(t))return 'German';
 return 'English';}
function finish(r,text){try{const q=qualityCheck(r.text);$('quality').hidden=false;
$('qRead').textContent=q.flesch+'/100';$('qDiv').textContent=q.diversity+'%';
$('qAvg').textContent=q.avgSent+' words';$('qLong').textContent=String(q.longSent);
const rep=$('qRep');if(q.repeated.length){rep.hidden=false;
rep.textContent='Repeated words: '+q.repeated.map(([w,c])=>w+' ×'+c).join(', ')+'. Writing-quality analysis only — not an AI detection score.';}
else rep.hidden=true;}catch{}previous.push(out.value);if(previous.length>10)previous.shift();out.value=r.text;counts();$('before').textContent=wc(text);$('after').textContent=wc(r.text);$('reading').textContent=(wc(r.text)/200).toFixed(1)+' min';$('checks').textContent=String(r.edits??'Review');
const bw=wc(text),aw=wc(r.text);$('lenChange').textContent=bw?((aw-bw>=0?'+':'')+Math.round((aw-bw)/bw*100)+'%'):'—';
$('langOut').textContent=detectLang(text);
(function(){const bag=s=>{const m={};(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).forEach(w=>m[w]=(m[w]||0)+1);return m;};
const A=bag(text),B=bag(r.text);let dot=0,na=0,nb=0;
for(const k in A){na+=A[k]*A[k];if(B[k])dot+=A[k]*B[k];}
for(const k in B)nb+=B[k]*B[k];
$('simOut').textContent=(na&&nb?Math.round(dot/Math.sqrt(na*nb)*100):0)+'% word overlap';})();
try{const h=JSON.parse(localStorage.getItem('zeroai-history')||'[]');h.unshift({at:Date.now(),tool,before:bw,after:aw});localStorage.setItem('zeroai-history',JSON.stringify(h.slice(0,20)));}catch{}compare(text,r.text);status(r.warning||'Complete. Review your result.');}
function setBusy(v){busy=v;$('run').disabled=v;$('cancel').disabled=!v;$('progress').hidden=!v;for(const id of ['engine','mode','tone','locale','terms'])$(id).disabled=v;}
$('cancel').onclick=()=>{serial++;controller?.abort();worker?.terminate();worker=null;setBusy(false);status('Cancelled. No new result saved.');};
$('run').onclick=async()=>{if(busy)return;const text=src.value;const words=wc(text);if(!text.trim()){status('Enter text first.');return}if(words>Number(panel.dataset.limit)||new TextEncoder().encode(text).length>120000){status('Text exceeds configured limit.');return}const terms=$('terms').value.split(/[,\n]/).map(t=>t.trim()).filter(Boolean);if(terms.length>50||terms.some(t=>new TextEncoder().encode(t).length>200)){status('Use at most 50 protected terms, each under 200 bytes.');return}const p={text,terms,tool,mode:mode.value,tone:$('tone').value,locale:$('locale').value,length:$('length').value,style:$('style').value,model:$('model').value};const current=++serial;setBusy(true);status('Processing…');try{if(engine.value==='browser'){if(words>10000)throw Error('Browser AI supports up to 10,000 words per run.');if(!window.Worker)throw Error('Browser workers not supported. Use instant rules.');if(!worker)worker=new Worker('assets/ai-worker.js?v=3',{type:'module'});const r=await new Promise((resolve,reject)=>{worker.onmessage=e=>{if(current!==serial)return;const d=e.data;if(d.type==='progress')status(d.message);else if(d.type==='error')reject(Error(d.message));else if(d.type==='result')resolve(d.result)};worker.onerror=()=>reject(Error('Browser AI failed to load. Try instant rules.'));worker.postMessage(p);});if(current===serial)finish(r,text);}else{let r;
 if(tool==='summarize'||tool==='shorten'){const sents=text.split(/(?<=[.!?])\s+/).filter(Boolean);
   const keep=tool==='summarize'?Math.max(1,Math.ceil(sents.length/3)):Math.max(1,Math.ceil(sents.length*0.6));
   const freq={};text.toLowerCase().match(/[a-z]{4,}/g)?.forEach(w=>freq[w]=(freq[w]||0)+1);
   const scored=sents.map((s,i)=>[s,i,(s.toLowerCase().match(/[a-z]{4,}/g)||[]).reduce((a,w)=>a+(freq[w]||0),0)]);
   const picked=scored.sort((a,b)=>b[2]-a[2]).slice(0,keep).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
   r={text:picked.join(' '),edits:sents.length-picked.length+' sentences removed',
      warning:'Extractive '+(tool==='summarize'?'summary':'shortening')+' by instant rules. For AI summarising, select the browser AI engine.'};}
 else r=transformLocal(p);
 if(current===serial)finish(r,text);}}catch(ex){if(current===serial)status(ex.message||'Processing failed.');}finally{if(current===serial)setBusy(false);}};
}
