// Movement used on every page. Nothing here runs when the computer asks for reduced motion.
const Motion=(()=>{
 const OUT='cubic-bezier(.23,1,.32,1)',IN='cubic-bezier(.77,0,.175,1)',css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
 const go=(e,k,o)=>CALM||!e?.animate?null:e.animate(k,{easing:OUT,...o});
 // ---- a burst of shapes
 let cv=null,cx=null,bits=[],raf=0,last=0;
 function tick(t){const d=Math.min((t-last)/16.7,3);last=t;cx.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>(b.age+=d)<b.life);
  for(const b of bits){if(b.age<0)continue;b.vx*=.965**d;b.vy=b.vy*.965**d+.2*d;b.x+=b.vx*d;b.y+=b.vy*d;b.a+=b.w*d;b.f+=b.vf*d;cx.save();cx.globalAlpha=Math.min(1,(b.life-b.age)/18);cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle=cx.strokeStyle=b.c;
   {const z=Math.cos(b.f);cx.beginPath();if(b.n<0){cx.moveTo(-b.r*1.7,b.r*.9*z);cx.bezierCurveTo(-b.r*.5,-b.r*1.5*z,b.r*.5,b.r*1.5*z,b.r*1.7,-b.r*.9*z);cx.lineWidth=b.r*.62;cx.lineCap='round';cx.stroke();cx.restore();continue}cx.scale(1,z);if(b.n===0)cx.arc(0,0,b.r*.72,0,7);else for(let i=0;i<b.n;i++){const a=i/b.n*2*Math.PI;cx.lineTo(Math.cos(a)*b.r,Math.sin(a)*b.r)}cx.closePath();if(b.o){cx.lineWidth=2.2;cx.stroke()}else cx.fill()}cx.restore()}
  if(bits.length)raf=requestAnimationFrame(tick);else{cv.remove();cv=null;raf=0}}
 function burst(x,y,n=16,power=7,spread=Math.PI*1.1){if(CALM)return;if(!cv){cv=document.createElement('canvas');cv.className='burst';cv.setAttribute('aria-hidden','true');document.body.append(cv);const r=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*r;cv.height=innerHeight*r;cx=cv.getContext('2d');cx.scale(r,r)}
  const C=['--e','--m','--x','--h','--v'].map(css);
  for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*spread,p=power*(.45+Math.random()*.75);bits.push({x,y,vx:Math.cos(a)*p,vy:Math.sin(a)*p,a:Math.random()*6,w:(Math.random()-.5)*.22,f:Math.random()*6,vf:.05+Math.random()*.12,r:5+Math.random()*5,n:i%4===0?-1:i%4===1?0:3+(Math.random()*4|0),o:Math.random()<.35,c:C[i%5],age:0,life:62+Math.random()*44})}
  if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
 const from=(e,n,p)=>{const b=e.getBoundingClientRect();if(b.width&&b.bottom>0&&b.top<innerHeight)burst(b.x+b.width/2,b.y+b.height/2,n,p)};
 // finishing a level, a topic or a good paper
 function party(){if(CALM)return;const w=innerWidth,h=innerHeight;[[.2,.75],[.8,.75],[.5,.6],[.32,.55],[.68,.55]].forEach(([a,b],i)=>setTimeout(()=>burst(w*a,h*b,34,17,1.5),i*170))}
 // ---- rockets that open into circles of shapes
 function fireworks(n){if(CALM)return;for(let i=0;i<n;i++)setTimeout(()=>{if(document.hidden)return;const x=innerWidth*(.12+Math.random()*.76),y=innerHeight*(.12+Math.random()*.4);burst(x,y,30,9+Math.random()*5,Math.PI*2)},i*260)}
 // ---- picking a topic. The card gives way under the click, the rest steps back, and the next page is there at once.
 // Then the page zooms in on that card: its drawing grows and glides to the top of the topic, and goes on playing there from the same moment.
 // This uses view transitions. A browser without them shows the heading sliding in (.arriving in air.css)
 let left=[],pic=null,came=null;const H=document.documentElement,keep=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}},take=k=>{try{const v=JSON.parse(sessionStorage.getItem(k));sessionStorage.removeItem(k);return v&&typeof v==='object'&&Date.now()-v.at<6e3?v:null}catch(e){return null}},zoom=(v,c)=>{H.style.setProperty('--vx',(+v.x||0)+'px');H.style.setProperty('--vy',(+v.y||0)+'px');H.classList.add(...c,'hold');
  // the new page first does its heavy work. Only then does the picture start to move, so that nothing is skipped
  let gone=0;const free=()=>{if(gone)return;gone=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{H.classList.remove('hold');setTimeout(()=>H.classList.remove(...c),1300)}))};addEventListener('DOMContentLoaded',()=>setTimeout(free,30));setTimeout(free,1500)};
 function leave(e,n,rest,then){const b=e.getBoundingClientRect(),c=e.querySelector('canvas'),q=Art.get(c),v={n,at:Date.now(),x:b.x+b.width/2,y:b.y+b.height*.4};if(q)try{const s=q.s;v.t=!s.cyc&&q.t>s.pose*.7?s.pose-.02:q.t;v.pic=Art.still({...q,cv:c,t:v.t},384,198)}catch(x){}keep(SITE.pre+'.pick',v);if(v.pic?.length>4e5)delete v.pic;c.style.viewTransitionName='pick';pic=c;left=[go(e,[{scale:1},{scale:1.02}],{duration:110,fill:'forwards'}),...rest.map(x=>go(x,[{opacity:1},{opacity:.4}],{duration:110,fill:'forwards'}))];setTimeout(then,80)}
 // back on the page that was left: everything stands as before
 addEventListener('pageshow',e=>{if(!e.persisted)return;left.forEach(a=>a?.cancel());left=[];if(pic)pic.style.viewTransitionName='';pic=null});
 if(!CALM){const p=location.pathname.match(/t(\d\d)(\.html)?$/),v=p&&take(SITE.pre+'.pick');if(v&&!location.hash&&v.n===+p[1]){came=v;zoom(v,['arriving','zoomed']);if(/^data:image\/png;base64,[\w+/=]+$/.test(v.pic||''))H.style.setProperty('--pic',`url(${v.pic})`)}
  // from the card of a subject on the hub
  else if(!p){const z=take('aero.zoom');if(z)zoom(z,['zoomed'])}}
 // the first visit: the words of the home page wait for their opening instead of showing, vanishing and coming back
 try{if(!CALM&&/(\/|index(\.html)?)$/.test(location.pathname)&&!sessionStorage.getItem(SITE.pre+'.been')){const h=document.documentElement;h.classList.add('first');setTimeout(()=>h.classList.remove('first'),2500)}}catch(e){}
 // the panel under the welcome waits for its own opening, so it is never seen twice
 if(!CALM&&/(^|\/)(index(\.html)?)?$/.test(location.pathname)){const h=document.documentElement;h.classList.add('unveil');setTimeout(()=>h.classList.remove('unveil'),2500)}
 // ---- answers
 const right=(ins,b)=>{ins.forEach((e,i)=>go(e,[{transform:'scale(1)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:320,delay:i*50}));from(b,16,7)};
 const wrong=es=>es.forEach(e=>go(e,[0,-7,6,-4,3,0].map(x=>({transform:`translateX(${x}px)`})),{duration:340,easing:'ease-out'}));
 // ---- a diagram draws itself: lines first, then the labels
 function draw(root,wait=0){if(CALM)return;$$('svg.fg',root).forEach(s=>{const L=$$('.ln,.cv',s).filter(e=>e.getTotalLength&&!e.matches('.da,.bg'));const each=Math.min(90,500/Math.max(1,L.length));
   L.forEach((e,i)=>{let n=0;try{n=e.getTotalLength()}catch(x){}if(!n)return;const D=`${n+1} ${n+1}`;go(e,[{strokeDasharray:D,strokeDashoffset:n+1,opacity:0},{opacity:1,offset:.05},{strokeDasharray:D,strokeDashoffset:0,opacity:1}],{duration:e.matches('.cv')?1000:620,delay:wait+i*each,easing:IN,fill:'backwards'})});
   $$('text,.pt,.fgr,.op,.sh,.da',s).forEach((e,i)=>go(e,[{opacity:0},{opacity:1}],{duration:260,delay:wait+320+Math.min(i*18,400),fill:'backwards'}))})}
 // ---- lists arrive one after another
 const lines=(es,o={})=>es.forEach((e,i)=>go(e,[{opacity:0,transform:`translateY(${o.y??10}px)`},{opacity:1,transform:'none'}],{duration:o.t||380,delay:(o.wait||0)+Math.min(i*(o.gap||45),o.max||700),fill:'backwards'}));
 const slide=(e,x)=>go(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],{duration:260});
 // ---- the chosen button's background slides across
 function pill(a,b){if(CALM||!a||!b||a===b||!b.parentElement.matches('.seg'))return;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();if(!p.width||!q.width||Math.abs(p.top-q.top)>4)return;$$('.pill',b.parentElement).forEach(e=>e.remove());const e=document.createElement('i');e.className='pill';b.append(e);
  const m=e.animate([{transform:`translateX(${p.x-q.x}px) scaleX(${p.width/q.width})`},{transform:'none'}],{duration:260,easing:OUT});m.onfinish=()=>e.remove()}
 // ---- numbers count up
 const seen=new WeakMap();
 function count(e,to,text=n=>n.toLocaleString('en-GB'),ms=900){const a=seen.get(e)?.to??0;if(seen.get(e)?.to===to&&e.textContent)return;const me={to};seen.set(e,me);if(CALM||a===to||document.hidden){e.textContent=text(to);return}const t0=performance.now(),f=t=>{if(seen.get(e)!==me)return;const k=Math.min(1,Math.max(0,(t-t0)/ms)),v=1-(1-k)**4;e.textContent=text(k<1?Math.round(a+(to-a)*v):to);if(k<1)requestAnimationFrame(f)};e.textContent=text(a);requestAnimationFrame(f)}
 // ---- things further down the page arrive when they are scrolled to
 function reveal(groups){if(CALM||!('IntersectionObserver'in window))return;const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);const k=x.target.kids;k.forEach(e=>e.classList.remove('wait'));lines(k,{y:22,gap:45,t:480,max:270})}),{rootMargin:'0px 0px 22% 0px'});
  groups.forEach(([box,kids])=>{if(box.getBoundingClientRect().bottom<0)return;box.kids=kids;kids.forEach(e=>e.classList.add('wait'));io.observe(box)})}
 // ---- cards lean towards the pointer
 function tilt(es){if(CALM||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;es.forEach(e=>{e.onpointermove=v=>{const b=e.getBoundingClientRect(),x=(v.clientX-b.x)/b.width,y=(v.clientY-b.y)/b.height;e.style.transform=`perspective(700px) translateY(-4px) rotateX(${(.5-y)*3.6}deg) rotateY(${(x-.5)*4.2}deg)`;e.style.setProperty('--x',x*100+'%');e.style.setProperty('--y',y*100+'%')};e.onpointerleave=()=>{e.style.transform=''}})}
 // ---- light and dark: the new colours open out from the button
 function swap(b,f){if(CALM||!document.startViewTransition){f();return}const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),h=document.documentElement;h.classList.add('sw');const v=document.startViewTransition(f);
  v.ready.then(()=>h.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:620,easing:IN,pseudoElement:'::view-transition-new(root)'})).catch(()=>{});v.finished.finally(()=>h.classList.remove('sw'))}
 return{came,go,burst,from,party,fireworks,leave,right,wrong,draw,lines,slide,pill,count,reveal,tilt,swap}
})();

// printing shows every drawing finished, even if it was still being drawn
addEventListener('beforeprint',()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}}));
