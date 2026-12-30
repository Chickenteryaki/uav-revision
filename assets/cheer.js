// Celebrations for finished sets, topics, tutorials and big totals. One at a time, the largest one reached.
// A click, any key or a few seconds closes it.
const Cheer=(()=>{
 const MILE=[25,50,100,250,500,750,1000,1500,2000,2500,3000,3500],num=n=>n.toLocaleString('en-GB');
 let box=null,timer=0,run=0,off=null;try{run=+sessionStorage.getItem(SITE.pre+'.run')||0}catch(e){}
 const keep=n=>{run=n;try{sessionStorage.setItem(SITE.pre+'.run',n)}catch(e){}};
 const count=m=>Object.values(m).filter(v=>v===1).length;
 // everything that is finished in b and was not finished in a, largest first
 function gains(a,b){const out=[],new1=Object.keys(b).filter(i=>b[i]===1&&a[i]!==1);if(!new1.length)return out;const rows=[...new Set(new1.map(i=>i.slice(0,-2)))].map(p=>U.pre[p]),full=(m,r)=>U.rowIds(r).every(i=>m[i]===1),T=[...new Set(rows.map(r=>r.t))],top=(m,n)=>U.topics[n-1].rows.every(r=>full(m,r)),all=m=>count(m)>=U.total();
  if(all(b)&&!all(a))out.push({k:'all'});T.forEach(n=>{if(top(b,n)&&!top(a,n))out.push({k:'topic',n})});rows.forEach(r=>{if(full(b,r)&&!full(a,r))out.push({k:'set',r})});
  const x=count(a),y=count(b),m=MILE.filter(v=>x<v&&y>=v).pop();if(m)out.push({k:'mile',m});return out}
 function about(o){const T=U.topics,m=U.marks(),openR=r=>U.rowIds(r).find(i=>m[i]!==1),t=T[(o.n||o.r?.t)-1];
  if(o.k==='deck')return{h:'Flashcards done',p:o.p,s:Art.score(o.c,o.g),g:t.n,t:9e3,n:0};
  if(o.k==='paper')return{h:o.h,p:o.p,s:Art.score(40,o.g),g:'',t:12e3,n:o.g>=28?8:0};
  if(o.k==='set'){const i=t.rows.indexOf(o.r),nx=[...t.rows.slice(i+1),...t.rows.slice(0,i)].find(openR);return{h:`${o.r.w||LV[o.r.l]} set done`,p:`All ${o.r.n} ${(o.r.w||LV[o.r.l]).toLowerCase()} questions on ${t.short.toLowerCase()}${o.r.s===2?', set 2':''}.`,s:Art.level(o.r.l,t.n,o.r.n),g:t.n,go:nx&&[U.link(openR(nx)),`${nx.w||LV[nx.l]} questions next`],t:10e3,n:o.r.l>=4?6:0}}
  if(o.k==='topic'){const x=[...T.slice(o.n),...T.slice(0,o.n-1)].find(t=>t.rows.some(openR));return{h:'Topic done',p:`All ${num(t.q)} questions on ${t.short.toLowerCase()}.`,s:Art.whole(o.n),g:t.n,go:x&&[U.page(x.n),`Next topic: ${x.short}`],t:12e3,n:10}}
  if(o.k==='tut'){const f=t.rows.map(openR).find(Boolean);return{h:'Lessons finished',p:`All ${t.c} lessons on ${t.short.toLowerCase()}.`,s:Art.whole(o.n),g:t.n,go:f&&[U.link(f),'Start the questions'],t:12e3,n:4}}
  if(o.k==='all')return{h:'Every question done',p:`${num(U.total())} questions on ${T.length} topics. You finished all of it.`,s:Art.finale,g:'',go:['mixed.html','Mixed practice'],t:3e4,n:30};
  return{h:`${num(o.m)} questions done`,p:`${num(U.total()-o.m)} left.`,s:Art.score(40,Math.max(1,Math.round(40*o.m/U.total()))),g:'',t:6e3,n:3}}
 function shut(){if(!box)return;const b=box;box=null;clearTimeout(timer);off?.();if(CALM)return b.remove();b.style.pointerEvents='none';b.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease',fill:'forwards'});setTimeout(()=>b.remove(),200)}
 function show(list){if(!list.length)return;shut();const o=list[0],d=about(o),born=performance.now(),b=box=document.createElement('div');b.className='cheer';b.setAttribute('role','dialog');b.setAttribute('aria-label',d.h);if(d.g)b.dataset.g=d.g;
  b.innerHTML=`<div class="cbox"><canvas aria-hidden="true"></canvas><h2></h2><p></p><div class="row">${d.go?'<a class="btn"></a>':''}<button class="btn alt" type="button">Carry on</button></div></div>`;$('h2',b).textContent=d.h;$('p',b).textContent=d.p;if(d.go){const a=$('a',b);a.href=d.go[0];a.textContent=d.go[1];a.onclick=()=>setTimeout(shut)}document.body.append(b);tell(`${d.h}. ${d.p}`);
  Art.mount($('canvas',b),d.s,{mode:'play',now:1});Motion.go(b,[{opacity:0},{opacity:1}],{duration:260,easing:'ease'});const late=o.k==='mile'?500:1050;Motion.lines([$('h2',b),$('p',b),$('.row',b)],{wait:late,gap:90,t:520,y:18});
  if(!CALM)setTimeout(()=>{if(box!==b)return;const c=$('canvas',b).getBoundingClientRect(),x=c.x+c.width/2,y=c.y+c.height/2;Motion.burst(x,y,o.k==='set'?46:70,15,Math.PI*2);if(d.n)Motion.fireworks(d.n);else Motion.party()},late+80);
  const wait=ms=>{clearTimeout(timer);timer=setTimeout(shut,ms)};wait(d.t);const row=$('.row',b);row.onpointerenter=()=>clearTimeout(timer);row.onpointerleave=()=>wait(4e3);row.addEventListener('focusin',()=>clearTimeout(timer));
  b.onclick=e=>{if(!e.target.closest('a'))shut()};const key=e=>{if(performance.now()-born<500||/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key))return;if(e.key==='Escape'||!b.contains(e.target))shut()};addEventListener('keydown',key,true);off=()=>removeEventListener('keydown',key,true)}
 function hit(a,b){keep(run+1);const g=gains(a,b);if(g.length)setTimeout(()=>show(g),CALM?0:650);else if(run%5===0){const e=toast(`${run} in a row`);e.classList.add('hot');setTimeout(()=>Motion.from(e,24+Math.min(run,40),9),180)}}
 return{hit,miss:()=>keep(0),undo:()=>keep(Math.max(0,run-1)),gains,show,shut}
})();
addEventListener('pageshow',e=>{if(e.persisted)Cheer.shut()});
