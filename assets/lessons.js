// The Lessons page: every lesson of the subject in one list, with what is done, what comes next, and a filter.
document.addEventListener('DOMContentLoaded',()=>{
 const R=$$('.lrow'),G=$$('.lgrp'),box=$('.lfind'),kinds=$$('.lkind button'),none=$('.lnone');let kind='all';skyUp('band');R.forEach(r=>{r.key=r.textContent.toLowerCase().replace(/[$\\{}^_]/g,' ')});
 function paint(){const m=U.learnt(),done=R.filter(r=>m[r.dataset.l]),next=R.find(r=>!m[r.dataset.l]),k=done.length,left=R.filter(r=>!m[r.dataset.l]).reduce((s,r)=>s+ +r.dataset.m,0);
  R.forEach(r=>{const on=!!m[r.dataset.l];r.classList.toggle('ok',on);r.classList.toggle('nextup',r===next);$('.vh',r).textContent=on?', done':''});
  G.forEach(g=>{const L=$$('.lrow',g),d=L.filter(r=>m[r.dataset.l]).length;$('.lcnt',g).textContent=d===L.length?'Finished':d?`${d} of ${L.length} done`:plural(L.length,'lesson');$('.tr i',g).style.setProperty('--p',d/L.length)});
  Motion.count($('.lnum'),k,x=>''+x,600);$('.lof').textContent=`of ${R.length} lessons done`;$('.lbar i').style.setProperty('--p',k/R.length);const b=$('.lgo');b.hidden=!next;if(next){b.href=next.href;b.textContent=k?'Continue':'Start with lesson 1';$('.lup').innerHTML=`Next: <b>${$('.lt',next).innerHTML}</b>. About ${left<90?plural(left,'minute'):plural(Math.round(left/60),'hour')} of lessons left.`}else $('.lup').textContent='Every lesson is done. Use the questions and papers now, and come back for the ones you forget.'}
 function sift(){const q=box.value.trim().toLowerCase().split(/\s+/).filter(Boolean),m=U.learnt();let n=0;R.forEach(r=>{const on=q.every(w=>r.key.includes(w))&&(kind==='all'||kind==='todo'&&!m[r.dataset.l]||kind==='exam'&&r.matches('.ex1'));r.hidden=!on;n+=on});G.forEach(g=>{g.hidden=$$('.lrow',g).every(r=>r.hidden)});none.hidden=n>0}
 box.oninput=sift;kinds.forEach(b=>b.onclick=()=>{kind=b.dataset.k;press(b,kinds);sift()});addEventListener('storage',()=>{paint();sift()});addEventListener('pageshow',e=>{if(e.persisted)paint()});paint();tex($('.lall'));
 // a drawing for each topic: it rests on its finished picture and plays under the mouse
 $$('.lpic').forEach(c=>{const q=Art.mount(c,+c.dataset.a,{mode:'rest',t:Art.S[c.dataset.a]?.pose,q:1.4}),g=c.closest('.lgrp');if(q){q.draw();g.addEventListener('pointerenter',()=>q.play());g.addEventListener('pointerleave',()=>q.settle())}});
 Motion.reveal(G.map(g=>[g,$$('.lrow',g)]));
});
