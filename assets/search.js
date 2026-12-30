// Search every question, lesson and flashcard. The search text of all of them is in data/find.js
document.addEventListener('DOMContentLoaded',()=>{
 const f=$('.find'),out=$('.hits'),say=$('.found'),kb=$$('.kinds button'),F=FIND.map(([k,id,t,s])=>({k,id,t,s,z:(t+' '+s).toLowerCase().replace(/[$\\{}^_]/g,' ')}));let w=0,kind='';
 const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),KN={l:'Lesson',c:'Flashcard',q:'Question'};
 const href=x=>x.k==='q'?U.link(x.id):x.k==='l'?`${U.page(+x.id.split('.')[0])}#learn-${x.id.split('.')[1]}`:`${U.page(+x.id)}#cards`,sub=x=>x.k==='q'?`${U.topics[U.info(x.id).t-1].short}, ${U.name(x.id).toLowerCase()}`:`${KN[x.k]}, ${U.topics[+x.id.split('.')[0]-1].short}`;
 function go(){const raw=f.value.trim(),k=raw.toLowerCase().split(/\s+/).filter(Boolean);history.replaceState(null,'',k.length?'#'+encodeURIComponent(raw):location.pathname);if(!k.length){say.textContent=`Search ${plural(U.total(),'question')}, every lesson and every flashcard.`;out.replaceChildren();return}
  if(U.isId(raw.toUpperCase())){location.href=U.link(raw.toUpperCase());return}
  const look=K=>F.filter(x=>(!kind||x.k===kind)&&K.every(z=>x.z.includes(z)));let r=look(k);if(!r.length)r=look(k.map(z=>z.length>6?z.replace(/iz(?=ing|ed|e|ation)/,'is').replace(/(ation|ing|ed|es|s|e)$/,''):z));const o={l:0,c:1,q:2};r.sort((a,b)=>o[a.k]-o[b.k]);const by=kind?r:[...r.filter(x=>x.k==='l').slice(0,8),...r.filter(x=>x.k==='c').slice(0,8),...r.filter(x=>x.k==='q')];
  say.textContent=r.length?`${plural(r.length,'result')}${by.length>60?', showing the first 60':''}`:'Nothing found. Try a shorter word.';
  out.innerHTML=by.slice(0,60).map(x=>`<li><a href="${href(x)}"><div class="w">${sub(x)}</div><p>${esc(x.t)}</p></a></li>`).join('');tex(out);Motion.lines($$('li',out).slice(0,8),{y:6,gap:20,t:220})}
 kb.forEach(b=>b.onclick=()=>{kind=b.dataset.k;press(b,kb);go()});f.oninput=()=>{clearTimeout(w);w=setTimeout(go,140)};try{f.value=decodeURIComponent(location.hash.slice(1))}catch(e){}go();f.focus();
});
