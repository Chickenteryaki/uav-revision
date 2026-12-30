// The background of the home page and of each topic's front page: small 3D objects of the subject, drifting slowly.
// It is switched off everywhere else, so nothing moves behind a question, a lesson, a flashcard or a paper.
// The objects of a subject are in objects.js. Each is a list of balls, rods and flat faces, drawn from the back to the front.
const Sky=(()=>{
 const TAU=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let KINDS={},SETS={0:''},HUE={dark:{bg:'#0b0f16'},light:{bg:'#f3f5f9'}};
 // ---- light on a ball, worked out for each pixel, then copied
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,srg=c=>c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055;
 const L=nrm([-.5,-.66,.62]),HV=nrm(add(L,[0,0,1])),L2=nrm([.75,.6,.25]);let th='dark',C=HUE.dark;
 function lit(n,b){const k=dot(n,L)*.5+.5,h=Math.max(0,dot(n,HV)),f=(1-cl(n[2],0,1))**2.4,back=Math.max(0,dot(n,L2)),dk=th==='dark',s=h**70*.62+h**14*.1;return b.map((c,i)=>{let v=c*(.07+k*k*1.12)+s+c*back*.18;v=dk?v+[.35,.75,.9][i]*f*(.1+back*.38):v*(1-f*.3);return srg(cl(v,0,1))})}
 let spr=new Map();const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},SZ=[16,32,64,128,256];
 function ball(e,fog,soft,px){let i=0;while(i<4&&SZ[i]-2<px)i++;const key=e+'|'+fog+'|'+soft+'|'+i;let c=spr.get(key);if(c)return c;const N=SZ[i],R=N/2-1,b=hex(C[e]||'#888888').map(lin),bg=hex(C.bg);c=cvs(N,N);const x=c.getContext('2d'),d=x.createImageData(N,N);
  for(let y=0,p=0;y<N;y++)for(let X=0;X<N;X++,p+=4){const u=(X+.5-N/2)/R,v=(y+.5-N/2)/R,l=Math.hypot(u,v);let a=soft?cl((1-l)/soft,0,1):cl((1-l)*R+.5,0,1);if(!a)continue;if(soft)a=a*a*(3-2*a);const k=l>1?1/l:1,n=[u*k,v*k,Math.sqrt(Math.max(0,1-l*l))],o=lit(n,b);for(let j=0;j<3;j++)d.data[p+j]=255*(o[j]+(bg[j]-o[j])*fog);d.data[p+3]=255*a}
  x.putImageData(d,0,0);spr.set(key,c);return c}
 const rot=(ax,a)=>{const[x,y,z]=ax,c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]},mul=(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[j+3]+a[i*3+2]*b[j+6]);return o};
 const DIM={},dim=(e,fog,k,a)=>{k=Math.round(k*25)/25;const n=th+e+fog+k;const c=DIM[n]??=hex(C[e]||'#888888').map((v,i)=>{const w=Math.min(1,v*k+(k>1?(k-1)*.7:0));return 255*(w+(hex(C.bg)[i]-w)*fog)|0}).join();return`rgba(${c},${a})`};
 const put=(cx,e,x,y,r,fog,soft,dp)=>{if(r<.3)return;const im=ball(e,fog,soft,r*2*dp),k=im.width/(im.width-2)*r;cx.drawImage(im,x-k,y-k,k*2,k*2)};
 const rod=(cx,x,y,X,Y,w,e,fog,al=1)=>{cx.lineCap='round';cx.beginPath();cx.moveTo(x,y);cx.lineTo(X,Y);cx.strokeStyle=dim(e,fog,.72,al);cx.lineWidth=w;cx.stroke();if(w<1.6)return;cx.beginPath();cx.moveTo(x-w*.1,y-w*.12);cx.lineTo(X-w*.1,Y-w*.12);cx.strokeStyle=dim(e,fog,1.08,al);cx.lineWidth=w*.55;cx.stroke()};
 // ---- the toolkit an object is made with. pr puts a point on the screen: [x, y, depth, size there]
 function kit(cx,pr,s,fog,soft,dp,t){const Q=[],K={t,TAU,
  // a ball at p, a rod from a to b, and a line through many points
  B(p,r,e){const q=pr(p);Q.push([q[2],()=>put(cx,e,q[0],q[1],s*r*q[3],fog,soft,dp)])},
  T(a,b,w,e,al){const p=pr(a),q=pr(b);Q.push([(p[2]+q[2])/2,()=>rod(cx,p[0],p[1],q[0],q[1],Math.max(.8,s*w*(p[3]+q[3])/2),e,fog,al)])},
  P(q,w,e,al){for(let i=1;i<q.length;i++)K.T(q[i-1],q[i],w,e,al)},
  // a flat face. It is lit by the way it points, from both sides. o: a (how solid), z (moved to the front), line (an edge)
  F(q,e,o={}){const P=q.map(p=>pr(p)),u=add(P[1].slice(0,3),P[0].slice(0,3),-1),v=add(P[P.length-1].slice(0,3),P[0].slice(0,3),-1);u[2]*=s;v[2]*=s;let n=nrm(crs(u,v));if(n[2]<0)n=n.map(x=>-x);const k=.52+.62*Math.max(0,dot(n,L))+.12*n[2],m=P.reduce((a,p)=>a+p[2],0)/P.length;
   Q.push([m+(o.z||0),()=>{cx.beginPath();P.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=dim(e,fog,k,o.a??1);cx.fill();if(o.line!==0){cx.strokeStyle=dim(o.line||e,fog,o.line?1:k*.86,o.a??1);cx.lineWidth=Math.max(.6,s*(o.w||.018));cx.lineJoin='round';cx.stroke()}}])},
  // a box between two corners
  box([x,y,z],[X,Y,Z],e,o){const c=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]];for(const f of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]])K.F(f.map(i=>c[i]),e,o)},
  // a round disc of thickness h whose middle is at p. ax: the way its face points
  disc(p,r,h,e,ax=[0,1,0],o={}){const n=nrm(ax),u=nrm(crs(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),v=crs(n,u),N=o.n||26,ring=(d,q=r)=>Array.from({length:N},(_,i)=>{const a=i/N*TAU;return[0,1,2].map(j=>p[j]+n[j]*d+q*(u[j]*Math.cos(a)+v[j]*Math.sin(a)))}),A=ring(-h/2),B=ring(h/2),face=pr(add(p,n))[2]>pr(p)[2];
   if(h>0)for(let i=0;i<N;i++){const j=(i+1)%N;const m=[0,1,2].map(k=>(A[i][k]+A[j][k]+B[i][k]+B[j][k])/4),out=pr(m)[2]>=pr(p)[2]-1e-6;if(out)K.F([A[i],A[j],B[j],B[i]],o.rim||e,{line:0,z:-.001})}
   K.F(face?B:A,e,{z:h/2+.004,...o});if(o.in){const q=ring((face?1:-1)*(h/2+.002),r*.76);K.F(q,o.in,{z:h/2+.012})}},
  // words painted on a face are only used on large objects
  far:fog>.4,pr};K.done=()=>{Q.sort((a,b)=>a[0]-b[0]);for(const q of Q)q[1]()};return K}
 function draw(cx,m,X,Y,s,R,fog,o){const dp=o.dp;cx.setTransform(dp,0,0,dp,0,0);cx.lineCap=cx.lineJoin='round';const pr=p=>[X+(R[0]*p[0]+R[1]*p[1]+R[2]*p[2])*s,Y+(R[3]*p[0]+R[4]*p[1]+R[5]*p[2])*s,R[6]*p[0]+R[7]*p[1]+R[8]*p[2],1],K=kit(cx,pr,s,fog,o.soft||0,dp,o.t||0);m.f(K);K.done()}
 // ---- the background. A place depends only on the clock, so the next page carries on where this one stopped
 const R1=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)},wrap=x=>x-Math.floor(x);
 const LAY=[{n:3,s:34,fog:.08,soft:0,vx:1/150,vy:-1/900,par:.14},{n:5,s:21,fog:.32,soft:0,vx:-1/210,vy:1/1100,par:.08},{n:7,s:12,fog:.58,soft:.32,vx:1/320,vy:1/1500,par:.035}];
 let cv,cx,W=0,H=0,dp=1,all=[],on=false,id=0,mx=-1e4,my=-1e4,prev=0,hz=[],tick0=0,heroes=[],spent=0;
 function plan(){const set=(SETS[document.body.dataset.g||0]||SETS[0]).split(' ').filter(k=>KINDS[k]);let k=0;all=[];if(!set.length)return;LAY.forEach((l,j)=>{for(let i=0;i<l.n;i++,k++){const a=k+j*50+1,m=KINDS[set[k%set.length]];all.push({m,l,x:(i+.5+(R1(a)-.5)*.5)/l.n,y:wrap(i*.618034+.2+j*.31+(R1(a+7)-.5)*.1),ax:nrm([(R1(a+1)-.5)*(m.up?.35:1),R1(a+2)-.5+(m.up?1:.3),(R1(a+3)-.5)*(m.up?.35:1)]),w:(.14+R1(a+4)*.16)*(R1(a+5)<.5?-1:1),ph:R1(a+6)*TAU,ox:0,oy:0,vx:0,vy:0})}});all.reverse()}
 // words that sit straight on the background get a soft clear patch behind them, so that they stay easy to read
 const SEL='main h1,main h2,main .lead,main .foot,.lb>span,.lb em,.prog .days,.prog .stn,.prog .stp,.prog .wk,.prog .plan,.fsay',PANEL='.th,.card,.part,.v-grid,dialog,.cheer';
 function zones(){hz=[];const r=document.createRange();for(const e of document.querySelectorAll(SEL)){if(e.closest(PANEL)||!e.offsetParent)continue;r.selectNodeContents(e);const b=r.getBoundingClientRect();if(b.width&&b.height)hz.push([b.x,b.y+scrollY,b.width,b.height,e.closest('.prog')?15:37])}
  for(const h of heroes){const b=h.c.getBoundingClientRect(),r=Math.min(b.width,b.height);hz.push([b.x+(b.width-r)/2,b.y+scrollY+(b.height-r)/2,r,r,37])}const f=document.querySelector('.field');if(f){const b=f.getBoundingClientRect(),l=b.x+b.width*(+f.dataset.from||.45);hz.push([l,b.y+scrollY+10,b.right-l-20,b.height-20,60])}}
 let blob=null;const BL=64;function soft(){if(blob)return blob;blob=cvs(BL,BL);const x=blob.getContext('2d'),d=x.createImageData(BL,BL),e=t=>{t=cl(t,0,1);return t*t*(3-2*t)};for(let y=0;y<BL;y++)for(let X=0;X<BL;X++)d.data[(y*BL+X)*4+3]=255*.93*e(Math.min(X,BL-1-X)/28)*e(Math.min(y,BL-1-y)/28);x.putImageData(d,0,0);return blob}
 function clear(){const b=soft();cx.globalCompositeOperation='destination-out';cx.setTransform(dp,0,0,dp,0,0);for(const z of hz){const p=z[4],g=p+1,x=z[0]-g,y=z[1]-scrollY-g,w=z[2]+2*g,h=z[3]+2*g;if(y>H||y+h<0)continue;const q=Math.min(p,w/2,h/2),xs=[x,x+q,x+w-q,x+w],ys=[y,y+q,y+h-q,y+h],s=[0,31,33,64];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(xs[i+1]>xs[i]&&ys[j+1]>ys[j])cx.drawImage(b,s[i],s[j],s[i+1]-s[i],s[j+1]-s[j],xs[i],ys[j],xs[i+1]-xs[i],ys[j+1]-ys[j])}cx.globalCompositeOperation='source-over'}
 function frame(d){if(!W||!on)return;const far=Math.min(1,Math.max(0,scrollY/(H*.42)));cv.style.opacity=1-far;if(far===1)return;const t=CALM?1e6:Date.now()/1000,z=cl(Math.sqrt(W*H/1049600),.8,1.35),sy=CALM?0:scrollY;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
  for(const q of all){const l=q.l,s=l.s*z,g=q.m.R*s+14,x=wrap(q.x+t*l.vx)*(W+2*g)-g,y=wrap(q.y+t*l.vy+Math.sin(t*.17+q.ph)*.012-sy*l.par/H)*(H+2*g)-g;
   if(d){const dx=x+q.ox-mx,dy=y+q.oy-my,r=Math.hypot(dx,dy),far=120+g;let ax=-q.ox*.012,ay=-q.oy*.012;if(r<far){const f=(1-r/far)**2*1.1*(1-l.fog)/(r||1);ax+=dx*f;ay+=dy*f}const m=.93**d;q.vx=(q.vx+ax*d)*m;q.vy=(q.vy+ay*d)*m;q.ox+=q.vx*d;q.oy+=q.vy*d}
   let T=rot(q.ax,q.ph+t*q.w);if(q.m.up)T=mul(rot([1,0,0],-.42),T);draw(cx,q.m,x+q.ox,y+q.oy,s,T,Math.round(l.fog*12)/12,{dp,soft:l.soft,t:t+q.ph})}
  cx.globalAlpha=1;if(hz.length)clear()}
 const step=now=>{id=0;const a=performance.now(),d=cl((now-(prev||now))/16.7,0,3);prev=now;if(cv&&on){if(now-tick0>400){tick0=now;zones()}frame(d)}for(const h of heroes)h.step(now,d);spent=spent*.95+(performance.now()-a)*.05;go()};
 const go=()=>{if(!id&&!CALM&&(on&&cv||heroes.some(h=>h.vis)))id=requestAnimationFrame(step);if(!id)prev=0},still=()=>{if(cv&&on&&!id){zones();frame(0)}};
 function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;W=w;H=h;dp=Math.min(devicePixelRatio||1,2);cv.width=W*dp;cv.height=H*dp;zones();frame(0)}
 const tint=()=>{const n=document.documentElement.dataset.theme==='dark'?'dark':'light';if(n===th&&spr.size)return;th=n;C=HUE[n];spr=new Map()};
 function begin(){cv=document.querySelector('.sky canvas');if(!cv)return;cx=cv.getContext('2d');th='';tint();plan();size();new ResizeObserver(size).observe(cv);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}},{passive:true});document.documentElement.addEventListener('pointerleave',()=>{mx=my=-1e4});addEventListener('scroll',still,{passive:true});document.fonts?.ready.then(()=>{zones();still()});go()}
 addEventListener('u-theme',()=>{tint();if(cv){zones();frame(0)}heroes.forEach(h=>h.paint())});
 function show(x){on=x;document.documentElement.classList.toggle('flying',x);if(!cv)return;if(!x){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);return}zones();frame(0);go()}
 // ---- a large object on the home page that can be turned by hand. f(K, now) draws it. o.R: how many units fit in the space
 function hero(c,f,o={}){const x=c.getContext('2d'),h={vis:true,c};let w=0,ht=0,r=1,yaw=o.yaw??.5,tilt=o.tilt??.32,vy=0,hold=null,now0=0;const PER=o.per||14;
  h.paint=()=>{if(!w)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(r,0,0,r,0,0);x.lineCap=x.lineJoin='round';const s=Math.min(w,ht*1.25)/(2*(o.R||3)),cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),oy=o.y||0,
   pr=p=>{const X=cy*p[0]+sy*p[2],Z=-sy*p[0]+cy*p[2],Y=p[1]-oy,y=ct*Y+st*Z,z=-st*Y+ct*Z,k=PER/(PER-z);return[w/2+X*s*k,ht/2+y*s*k,z,k]},K=kit(x,pr,s,0,0,r,now0/1e3);f(K);K.done();o.after?.(x,pr,s)};
  h.step=(now,d)=>{if(!h.vis)return;now0=now;if(!hold){yaw+=vy*d;vy*=.95**d;if(o.sway)yaw+=((o.yaw??.5)+Math.sin(now/5200)*o.sway-yaw)*.012*d}h.paint()};
  new ResizeObserver(()=>{w=c.clientWidth;ht=c.clientHeight;r=Math.min(devicePixelRatio||1,2);c.width=w*r;c.height=ht*r;h.paint()}).observe(c);new IntersectionObserver(e=>{h.vis=e[0].isIntersecting;go()}).observe(c);
  c.addEventListener('pointerdown',e=>{if(e.button)return;hold=[e.clientX,e.clientY];try{c.setPointerCapture(e.pointerId)}catch(_){}c.classList.add('held')});c.addEventListener('pointermove',e=>{if(!hold)return;const X=e.clientX-hold[0],Y=e.clientY-hold[1];hold=[e.clientX,e.clientY];yaw+=X*.008;tilt=cl(tilt+Y*.005,-.1,1.1);vy=cl(X*.004,-.08,.08);if(CALM)h.paint()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>c.addEventListener(n,()=>{hold=null;c.classList.remove('held')}));tint();heroes.push(h);go();return h}
 document.addEventListener('DOMContentLoaded',begin);
 // objects.js calls this once. kinds: name -> {R: half its size, up: 1 if it stays upright, f(K)}
 return{kinds(k,sets,hue){KINDS=k;SETS=sets;HUE=hue;C=hue.dark},show,hero,names:()=>Object.keys(KINDS),draw,get:k=>KINDS[k],cost:()=>spent,tint}
})();
