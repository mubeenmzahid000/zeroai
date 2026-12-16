'use strict';
// ZeroAI instant rules — JS port of HumanizePro lib/engine.php (same rules).
function transformLocal(p){
  const original=p.text; let text=p.text, edits=0; const stash={};
  const nonce='ZXQ'+Math.random().toString(16).slice(2,14)+'QXZ';
  const protect=s=>{const k=nonce+Object.keys(stash).length+'END';stash[k]=s;return k;};
  const pattern=/```[\s\S]*?```|`[^`\n]+`|https?:\/\/[^\s<>]+|[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}|"[^"\n]+"|“[^”\n]+”|\[[0-9,; –-]+\]|(?<![\p{L}])(?:[£$€]\s*)?\d[\d,.]*(?:%|\/\d+|:\d+|[-–]\d+)?/gu;
  text=text.replace(pattern,m=>protect(m));
  const custom=[...(p.terms||[])].sort((a,b)=>b.length-a.length);
  for(const term of custom) if(term&&term.length<=200&&!term.includes(nonce)) text=text.split(term).join(protect(term));
  const nonLatin=/[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Han}\p{Script=Cyrillic}]/u.test(text);
  const rules={
    'in order to':'to','due to the fact that':'because','at this point in time':'now','at the present time':'now',
    'in the event that':'if','in spite of the fact that':'although','a large number of':'many','a small number of':'a few',
    'with regard to':'about','with respect to':'about','in relation to':'about','on a daily basis':'daily','on a regular basis':'regularly',
    'prior to':'before','subsequent to':'after','for the purpose of':'for','in close proximity to':'near',
    'is able to':'can','are able to':'can','has the ability to':'can','have the ability to':'can','make use of':'use',
    'utilize':'use','utilizes':'uses','utilizing':'using','utilization':'use','facilitate':'help enable','commence':'begin',
    'approximately':'about','sufficient':'enough','numerous':'many','ascertain':'determine','endeavor':'effort',
    'the vast majority of':'most','a wide range of':'many different','in a timely manner':'promptly',
    'each and every':'every','completely eliminate':'eliminate','past history':'history','future plans':'plans',
    'return back':'return','repeat again':'repeat','basic fundamentals':'fundamentals','end result':'result',
    'in conclusion,':'overall,','to summarize,':'in summary,',
    'furthermore,':'also,','moreover,':'in addition,','nevertheless,':'still,','consequently,':'as a result,',
    'it is important to note that ':'','it should be noted that ':'','it is worth noting that ':'',
    'in today’s rapidly evolving digital landscape, ':'',"in today's rapidly evolving digital landscape, ":'',
    'in today’s fast-paced world, ':'',"in today's fast-paced world, ":''
  };
  for(const k of ['facilitate','endeavor','sufficient','approximately','the vast majority of','a wide range of','in close proximity to','for the purpose of','subsequent to','utilization','in a timely manner','nevertheless,','future plans','return back','repeat again','completely eliminate']) delete rules[k];
  const basic=Object.fromEntries(Object.entries(rules).slice(0,12));
  const grammar={'teh':'the','recieve':'receive','seperate':'separate','definately':'definitely','occured':'occurred','wierd':'weird','untill':'until','acheive':'achieve','becuase':'because','enviroment':'environment','goverment':'government','adress':'address','occassion':'occasion','sucessful':'successful'};
  let map=p.tool==='grammar'?{...grammar}:{...(p.mode==='basic'?basic:rules),...grammar};
  if(p.tone==='academic'||p.tone==='professional') for(const k of ['furthermore,','moreover,','consequently,','numerous','ascertain','in conclusion,']) delete map[k];
  if(p.locale==='uk') Object.assign(map,{'color':'colour','colors':'colours','behavior':'behaviour','favorite':'favourite','center':'centre','organize':'organise','organization':'organisation'});
  if(p.locale==='us') Object.assign(map,{'colour':'color','colours':'colors','behaviour':'behavior','favourite':'favorite','centre':'center','organise':'organise','organization':'organization','organise':'organize','organisation':'organization'});
  if(p.tone==='casual'&&p.mode!=='basic'&&p.tool!=='grammar') Object.assign(map,{'do not':'don’t','does not':'doesn’t','cannot':'can’t','will not':'won’t','it is':'it’s','you are':'you’re','we are':'we’re'});
  if(p.tone==='academic'||p.tone==='professional') Object.assign(map,{'don’t':'do not','doesn’t':'does not','can’t':'cannot','won’t':'will not'});

  // v2: broader natural-writing swaps so real paragraphs actually change.
  const v2={
    'has become':'is now','have become':'are now','is used in':'is used across','are used in':'are used across',
    'various':'different','essential':'key','crucial':'key','significant':'major','important':'key',
    'improve':'boost','improves':'boosts','improving':'boosting','enhance':'improve','enhances':'improves',
    'demonstrate':'show','demonstrates':'shows','indicate':'suggest','indicates':'suggests',
    'require':'need','requires':'needs','required':'needed','provide':'give','provides':'gives',
    'obtain':'get','purchase':'buy','assist':'help','attempt':'try','attempts':'tries',
    'ensure':'make sure','ensures':'makes sure','contains':'has','consists of':'is made up of',
    'however,':'but','additionally,':'also,','in addition,':'also,','therefore,':'so,',
    'for example,':'for instance,','as a result,':'so,','in fact,':'actually,',
    'there are also concerns about':'people also worry about','there are concerns about':'people worry about',
    'because they believe':'hoping','in the market':'in their market','stay competitive':'stay ahead',
    'investing heavily':'putting serious money','heavily in':'a lot into',
    'dates back to':'goes back to','began developing':'started building','share information':'share data',
    'over the decades':'over the years','evolved rapidly':'changed fast','eventually became':'later became',
    'available to the general public':'open to everyone','general public':'public',
    'plays a crucial role':'plays a key role','play a crucial role':'play a key role',
    'a wide range of':'many different','the vast majority of':'most','in a timely manner':'promptly',
    'approximately':'about','sufficient':'enough','facilitate':'help','utilization':'use',
    'in close proximity to':'near','for the purpose of':'for','subsequent to':'after',
    'it is worth noting':'note','plays an important role':'matters a lot',
    'due to':'because of','owing to':'because of','in terms of':'when it comes to',
    'a lot of':'many','lots of':'many','kind of':'somewhat','sort of':'somewhat',
    'in order for':'so that','so as to':'to','with the aim of':'to',
    'is known for':'is famous for','are known for':'are famous for',
    'take into account':'consider','takes into account':'considers',
    'in spite of':'despite','regardless of':'no matter','in case of':'if there is',
    'as well as':'and','along with':'with','together with':'with',
    'first of all,':'first,','last but not least,':'finally,','in the end,':'finally,',
    'when it comes to':'for','in the world of':'in','in the field of':'in',
    'more and more':'increasingly','day by day':'every day','year after year':'every year',
    'make a decision':'decide','makes a decision':'decides','give an example':'show an example',
    'have an impact on':'affect','has an impact on':'affects','impact on':'effect on',
    'is able to':'can','are able to':'can','was able to':'could','were able to':'could'
  };
  if(p.mode!=='basic'&&p.tool!=='grammar') Object.assign(map,v2);
  if((p.tone==='natural'||p.tone==='casual')&&p.tool!=='grammar')
    Object.assign(map,{'do not':'don’t','does not':'doesn’t','cannot':'can’t','will not':'won’t','it is':'it’s','you are':'you’re','we are':'we’re','they are':'they’re','that is':'that’s','there is':'there’s'});
  if(!nonLatin){
    // Removal phrases end with a space; handle them before the word-boundary pass.
    for(const k of Object.keys(map)) if(k.endsWith(' ')&&map[k]===''){
      const rx2=new RegExp('(?<![\\p{L}\\p{N}_])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'giu');
      text=text.replace(rx2,()=>{edits++;return '';});
      delete map[k];
    }
    const keys=Object.keys(map).sort((a,b)=>b.length-a.length);
    const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const rx=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+keys.map(esc).join('|')+')(?![\\p{L}\\p{N}_])','giu');
    text=text.replace(rx,v=>{
      const k=v.toLowerCase(); if(!(k in map)) return v;
      let r=map[k];
      if(v===v.toUpperCase()&&v.length>1) return v;
      if(/^[A-Z]/.test(v)){ if(/[A-Z]/.test(v.slice(1))) return v; r=r.charAt(0).toUpperCase()+r.slice(1); }
      if(r!==v) edits++; return r;
    });
    text=text.replace(/(?<=\p{L}) +([,;!?])/gu,(m,c)=>{edits++;return c;});
    text=text.replace(/(^|[.!?][ \t]+|\n\n)([a-z])/gm,(m,a,b)=>a+b.toUpperCase());
    text=text.replace(/\ban (?=[bcdfgjklmnpqrstvwxz])/gi,m=>m[0]==='A'?'A ':'a ');
    text=text.replace(/\ba (?=[aeiou])/gi,m=>m[0]==='A'?'An ':'an ');
  }
  for(const [k,v] of Object.entries(stash)) text=text.split(k).join(v);
  if(!text.trim()){text=original;edits=0;}
  return {text,edits,protected:Object.keys(stash).length,
    warning:nonLatin?'Instant rules are English-focused; use optional browser AI for multilingual rewriting.':'Rule-based editing, not a generative AI model. Review meaning and wording.'};
}

// Writing quality checker — real local analysis, no fabricated AI scores.
function qualityCheck(text){
  const words=text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[];
  const sentences=text.split(/[.!?]+/).map(s=>s.trim()).filter(Boolean);
  const syll=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return 1;
    const m=w.replace(/e$/,'').match(/[aeiouy]{1,2}/g);return Math.max(1,m?m.length:1);};
  const totalSyll=words.reduce((a,w)=>a+syll(w),0);
  const flesch=words.length&&sentences.length?
    Math.max(0,Math.min(100,Math.round(206.835-1.015*(words.length/sentences.length)-84.6*(totalSyll/words.length)))):0;
  const freq={}; words.forEach(w=>{const k=w.toLowerCase();freq[k]=(freq[k]||0)+1;});
  const repeated=Object.entries(freq).filter(([w,c])=>c>=4&&w.length>3).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const diversity=words.length?Math.round(Object.keys(freq).length/words.length*100):0;
  const avgSent=sentences.length?Math.round(words.length/sentences.length):0;
  const longSent=sentences.filter(s=>(s.match(/\S+/g)||[]).length>30).length;
  return {flesch,diversity,avgSent,longSent,repeated,sentences:sentences.length};
}
