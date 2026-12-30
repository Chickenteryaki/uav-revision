// Flashcards for one topic. A card you know moves up a box and comes back later: after 1, 3, 7, 14, then 30 days.
// A card you did not know goes back to box 1 and comes round again a few cards later.
function flash(box,n){
 const D=U.decks[n],T=U.topics[n-1],GAP=[0,1,3,7,14,30,30],NEW=15;let Q=[],at=null,back=false,right=0,seen=0,again=new Set();
 box.innerHTML=`<a class="back" href="${U.page(n)}">${T.short}</a><div class="fh"><h1>Flashcards</h1><p class="fs"></p></div><div class="fstage"></div>`;
 const st=$('.fstage',box),state=()=>{const d=U.deck(),t=U.cday();return{d,t,due:D.filter(c=>d[c.i]&&d[c.i][1]<=t),fresh:D.filter(c=>!d[c.i]),known:D.filter(c=>d[c.i]?.[0]>=3)}};
 function bars(){const s=state();$('.fs',box).textContent=`${s.due.length} due, ${s.fresh.length} new, ${s.known.length} of ${D.length} well known`}
 // the start screen
 function open(){at=null;bars();const s=state(),k=s.due.length+Math.min(NEW,s.fresh.length);const next=Math.min(...D.map(c=>s.d[c.i]?s.d[c.i][1]-s.t:0));
  st.innerHTML=`<div class="fstart"><canvas aria-hidden="true"></canvas><div><h2>${k?`${plural(k,'card')} for today`:'Nothing due today'}</h2><p>${k?'Say or write the answer before you turn the card. Then choose how it went.':`The next cards come back in ${plural(next,'day')}.`}</p><div class="act">${k?'<button class="btn go1" type="button">Start</button>':''}<button class="btn alt all1" type="button">Go through all ${D.length}</button></div><p class="hint">Cards you know come back after 1, 3, 7, 14 and 30 days. Cards you miss come back in a few cards.</p></div></div>`;
  Art.mount($('canvas',st),'cards',{mode:'play',now:1});const go=$('.go1',st);if(go){go.onclick=()=>begin([...shuffle([...s.due]),...s.fresh.slice(0,NEW)]);go.focus({preventScroll:true})}$('.all1',st).onclick=()=>begin(shuffle([...D]))}
 function begin(L){Q=L.map(c=>c);right=0;seen=L.length;again=new Set();next()}
 function next(){const c=Q.shift();if(!c)return end();at=c;back=false;const left=Q.length+1;
  st.innerHTML=`<div class="fcw"><p class="fleft">${plural(left,'card')} left</p><div class="fc" tabindex="0" role="button" aria-label="Turn the card"><div class="ff"><span class="fk">Question</span><div class="ft">${c.a}</div><span class="fk">Click, or press space, to turn</span></div><div class="ff bk1" aria-hidden="true"><span class="fk">Answer</span><div class="ft">${c.b}</div></div></div><div class="act fb" hidden><button class="btn alt no1" type="button">Not yet</button><button class="btn yes1" type="button">I knew it</button></div></div>`;
  const f=$('.fc',st);tex(f);f.onclick=turn;$('.no1',st).onclick=()=>rate(false);$('.yes1',st).onclick=()=>rate(true);Motion.go($('.fcw',st),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:260});f.focus({preventScroll:true})}
 function turn(){if(!at)return;back=!back;const f=$('.fc',st),[a,b]=$$('.ff',f);f.classList.toggle('over',back);a.setAttribute('aria-hidden',back);b.setAttribute('aria-hidden',!back);if(back){$('.fb',st).hidden=false;tell($('.ft',b).textContent)}}
 function rate(ok){if(!at||$('.fb',st).hidden)return;U.did();const c=at,d=obj(U.json('cards',{})),t=U.cday(),old=d[c.i],was=old?old[0]:0,early=old&&old[1]>t;
  // a card that is not due yet keeps its place when it is known
  if(!ok){again.add(c.i);d[c.i]=[1,t];Q.splice(Math.min(3,Q.length),0,c)}else if(!early||was===0){const k=again.has(c.i)?1:Math.min(6,was+1);d[c.i]=[k,t+GAP[k]]}
  if(ok&&!again.has(c.i))right++;U.set('cards',JSON.stringify(d));bars();if(ok&&!CALM)Motion.from($('.yes1',st),8,5);const w=$('.fcw',st);at=null;if(CALM)return next();w.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${ok?70:-70}px) rotate(${ok?3:-3}deg)`}],{duration:170,easing:'ease-in',fill:'forwards'});setTimeout(next,165)}
 function end(){open();Cheer.show([{k:'deck',n,c:seen,g:right,p:`You knew ${right} of ${seen} the first time.`}])}
 addEventListener('keydown',e=>{if(box.hidden||!at||e.target.matches?.('input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key===' '||e.key==='Enter'){if(e.target.matches('button,a'))return;e.preventDefault();turn()}else if(!$('.fb',st)?.hidden&&(e.key==='ArrowLeft'||e.key==='1'))rate(false);else if(!$('.fb',st)?.hidden&&(e.key==='ArrowRight'||e.key==='2'))rate(true)});
 return{open:()=>{if(!at)open()},bars}}
