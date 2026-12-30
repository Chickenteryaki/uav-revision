// Drawings that move: one for every topic, many for the lessons, and a few for other pages. This file is the pen and the player.
// The drawings of a subject are in scenes.js. Each depends only on the time and on its sliders, so it can rest on a finished picture (pose) and play on from there.
// A drawing: {w,h,d: length in seconds,pose,cyc: 1 if it repeats without a break,f(p,t,ptr,st,v), v:{name:[label,min,max,step,start,unit]}, say(v,st): words under it, hit(v,x,y,st): a click, live: 1 if it has no clock}
const Art=(()=>{
 const TAU=Math.PI*2,D=Math.PI/180,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
 const out=k=>1-(1-k)**3,io=k=>k<.5?4*k*k*k:1-(2-2*k)**3/2,back=k=>k<=0?0:1+2.2*(k-1)**3+1.2*(k-1)**2,lin=k=>k;
 const at=(t,a,d=.5,e=out)=>e(cl((t-a)/d)),rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 const big=n=>n<1e4?''+n:Math.floor(n/1000)+' '+('00'+n%1000).slice(-3);
 // ---- a pen with the page's colours. s: line, f: fill, a: how solid, w: width, k: how much is drawn
 const ORB=new Map(),orb=f=>{let o=ORB.get(f);if(o)return o;o=document.createElement('canvas');o.width=o.height=64;const x=o.getContext('2d'),g=x.createRadialGradient(22,19,1,32,32,31),h=x.createRadialGradient(30,28,14,32,32,31);x.beginPath();x.arc(32,32,31,0,TAU);x.fillStyle=f;x.fill();h.addColorStop(0,'rgba(0,0,20,0)');h.addColorStop(1,'rgba(0,0,20,.26)');x.fillStyle=h;x.fill();g.addColorStop(0,'rgba(255,255,255,.78)');g.addColorStop(.3,'rgba(255,255,255,.24)');g.addColorStop(.62,'rgba(255,255,255,0)');x.fillStyle=g;x.fill();ORB.set(f,o);return o};
 // shade: a colour made lighter (k above 0) or darker (k below 0). Worked out once for each colour
 const RGB=new Map(),dot=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=v=>{let q=RGB.get(v);if(!q){dot.canvas.width=dot.canvas.height=1;dot.fillStyle='#000';dot.fillStyle=v;dot.fillRect(0,0,1,1);const d=dot.getImageData(0,0,1,1).data;RGB.set(v,q=[d[0],d[1],d[2]])}return q},SHD=new Map(),toward=(v,w,k)=>{const n=v+w+k;let s=SHD.get(n);if(!s){const a=rgb(v),b=rgb(w);SHD.set(n,s=`rgb(${a.map((x,i)=>Math.round(mix(x,b[i],k))).join()})`)}return s};
 function pen(c,C){const col=v=>C[v]||v,FLAT=new Set(['pan','line','soft','ink',C.pan,C.ink,C.line,C.soft]),P={C,c,k:1,bb:null,
  tint:f=>toward(col(f),toward(C.ink,'#3a2030',.35),.5),dim:f=>toward(col(f),'#1b1030',.22),
  lin(f,x,y,X,Y){const v=col(f),g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,v);g.addColorStop(1,toward(v,'#1b1030',.26));return g},
  rad(f,q){const v=col(f),g=c.createRadialGradient(q[0],q[1],q[2],q[3],q[4],q[5]);g.addColorStop(0,toward(v,'#ffffff',.3));g.addColorStop(.5,v);g.addColorStop(1,toward(v,'#1b1030',.2));return g},
  // a shape that is big enough is lit from the upper left. b: where it is
  lit(f,b){const[x,y,X,Y]=b,w=X-x,h=Y-y;if(w<9||h<5||w*h<90)return col(f);if(b[4]||w>3.4*h||h>3.4*w||w*h>11000){const v=col(f),g=w>3.4*h||w*h>11000||w>h*.6?c.createLinearGradient(x,y,x,Y):c.createLinearGradient(x,y,X,y);g.addColorStop(0,toward(v,'#ffffff',.16));g.addColorStop(1,toward(v,'#1b1030',.09));return g}return P.rad(f,[x+w*.34,y+h*.26,0,x+w*.42,y+h*.4,Math.max(w,h)*.8])},
  // a cell: lighter in the middle, with a deeper colour next to its membrane
  cyt(b){const[x,y,X,Y]=b,r=Math.max(X-x,Y-y)/2,a=(x+X)/2,e=(y+Y)/2,g=c.createRadialGradient(a-r*.22,e-r*.26,0,a,e,r*1.04);g.addColorStop(0,toward(col('soft'),C.pan,.55));g.addColorStop(.6,col('soft'));g.addColorStop(1,toward(col('soft'),C.hue,.34));return g},
  paint(o,b){const F=o.f&&!FLAT.has(o.f),Y=o.f==='soft'&&o.s==='ink'&&b&&!o.flat&&b[2]-b[0]>12&&b[3]-b[1]>8;if(o.f){c.fillStyle=Y?P.cyt(b):F&&b&&!o.flat?P.lit(o.f,b):col(o.f);c.globalAlpha=P.k*(o.a??1)*(o.fa??1);c.fill()}if(o.s){c.strokeStyle=o.s!=='ink'?col(o.s):F?P.tint(o.f):Y?toward(C.hue,C.ink,.3):toward(C.ink,C.pan,.2);c.lineWidth=o.w??2;c.globalAlpha=P.k*(o.a??1);c.setLineDash(o.da||[]);c.stroke();c.setLineDash([])}},
  poly(p,o,open){if(p.length<2)return;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(!open)c.closePath();let b;if(o.f){b=[1e9,1e9,-1e9,-1e9];for(const q of p){if(q[0]<b[0])b[0]=q[0];if(q[1]<b[1])b[1]=q[1];if(q[0]>b[2])b[2]=q[0];if(q[1]>b[3])b[3]=q[1]}}P.paint(o,b)},
  line(x,y,X,Y,o={}){const k=o.k??1;if(k<=0)return;c.beginPath();c.moveTo(x,y);c.lineTo(mix(x,X,k),mix(y,Y,k));P.paint({s:'ink',...o,f:0})},
  path(p,k,o={}){const n=(p.length-1)*cl(k),i=Math.floor(n);if(n<=0)return p[0];const q=p.slice(0,i+1);if(i<p.length-1)q.push([mix(p[i][0],p[i+1][0],n-i),mix(p[i][1],p[i+1][1],n-i)]);P.poly(q,{s:'hue',w:2.6,...o},1);return q[q.length-1]},
  circ(x,y,r,o){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);P.paint(o,[x-r,y-r,x+r,y+r])},
  // a ball lit from the upper left. It is drawn once for each colour and then copied
  ball(x,y,r,f,a=1){if(r<=0||a<=0)return;c.globalAlpha=P.k*a;c.drawImage(orb(col(f)),x-r*1.0323,y-r*1.0323,r*2.0645,r*2.0645)},
  arc(x,y,r,a,b,o){c.beginPath();c.arc(x,y,Math.max(0,r),a,b,b<a);P.paint(o)},
  pie(x,y,r,a,b,o){if(r<=0)return;c.beginPath();c.moveTo(x,y);c.arc(x,y,r,a,b,b<a);c.closePath();P.paint(o)},
  rect(x,y,w,h,r,o){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,r);P.paint(o,[x,y,x+w,y+h,1])},
  box(x,y,z,o){P.rect(x-z/2,y-z/2,z,z,z*.24,o)},
  text(s,x,y,o={}){c.font=`${o.b??600} ${o.z||12}px ${C.ui}`;c.textAlign=o.al||'center';c.textBaseline='middle';if(o.h){c.globalAlpha=P.k*(o.a??1);c.strokeStyle=C.pan;c.lineWidth=5;c.lineJoin='round';c.strokeText(s,x,y)}c.globalAlpha=P.k*(o.a??1);c.fillStyle=col(o.f||'ink');c.fillText(s,x,y)},
  arrow(x,y,X,Y,o={}){const k=o.k??1;if(k<=.02)return;const ex=mix(x,X,k),ey=mix(y,Y,k),a=Math.atan2(Y-y,X-x),h=o.hd||8,s=o.s||'hue';P.line(x,y,ex-Math.cos(a)*h*.6,ey-Math.sin(a)*h*.6,{w:3,...o,k:1});P.poly([[ex,ey],[ex-Math.cos(a-.45)*h,ey-Math.sin(a-.45)*h],[ex-Math.cos(a+.45)*h,ey-Math.sin(a+.45)*h]],{f:s,a:o.a})},
  axes(x,y,X,Y,o={}){P.line(x,y,X,y,{s:'mut',w:1.5,...o});P.line(x,y,x,Y,{s:'mut',w:1.5,...o})},
  on(x,y,r,z,fn){c.save();c.translate(x,y);if(r)c.rotate(r);if(z!==1)c.scale(z,z);fn();c.restore()},
  tick(x,y,z,k,o={}){P.path([[x-z*.42,y+z*.02],[x-z*.1,y+z*.34],[x+z*.46,y-z*.34]],k,{w:z*.16,...o})}};c.lineCap=c.lineJoin='round';return P}

 const smo=(t,a,d)=>{const k=cl((t-a)/d);return k*k*(3-2*k)};
 // values that go smoothly from one stop to the next: [time, a, b, ...]
 const kf=(t,K)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<K[i][0]){const u=(t-K[i-1][0])/(K[i][0]-K[i-1][0]),e=u*u*(3-2*u);return K[i].slice(1).map((v,j)=>mix(K[i-1][j+1],v,e))}return K[K.length-1].slice(1)};
 const way=(q,k)=>{const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const s=cl(k)*L[L.length-1];let i=1;while(i<q.length-1&&L[i]<s)i++;const f=(s-L[i-1])/(L[i]-L[i-1]||1);return[mix(q[i-1][0],q[i][0],f),mix(q[i-1][1],q[i][1],f)]};
 const ell=(p,x,y,a,b,o,r=0)=>{if(a<=0||b<=0)return;p.c.beginPath();p.c.ellipse(x,y,a,b,r,0,TAU);const m=r?Math.max(a,b):0;p.paint(o,[x-(m||a),y-(m||b),x+(m||a),y+(m||b)])};
 const tube=(p,q,w,f,s)=>{p.poly(q,{s:s||p.tint(f),w:w+2.6},1);p.poly(q,{s:f,w},1);if(w>=3.4)p.poly(q.map(a=>[a[0]-w*.17,a[1]-w*.17]),{s:'#fff',w:w*.24,a:.32},1)};
 // the words at the bottom of a lesson's drawing
 const cap=(p,s,o={})=>p.text(s,(o.x??180),(o.y??178),{z:13.4,b:600,f:'mut',...o});
 const num=(v,n=2)=>(Math.abs(v)<5*10**-(n+1)?0:v).toFixed(n).replace('-','\u2212');
 // a small graph: box [x,y,w,h] on the drawing, [x0,x1,y0,y1] in its own numbers. Gives a function from numbers to places
 const plot=(p,B,R,o={})=>{const[x,y,w,h]=B,[a,b,c,d]=R,X=v=>x+(v-a)/(b-a)*w,Y=v=>y+h-(v-c)/(d-c)*h,M=(u,v)=>[X(u),Y(v)];if(o.grid)for(let i=1;i<o.grid;i++){p.line(x+w*i/o.grid,y,x+w*i/o.grid,y+h,{s:'line',w:1});p.line(x,y+h*i/o.grid,x+w,y+h*i/o.grid,{s:'line',w:1})}const y0=o.zero&&c<0&&d>0?Y(0):y+h,x0=o.zero&&a<0&&b>0?X(0):x;if(o.x||o.y||o.zero||o.ax){p.line(x,y0,x+w,y0,{s:'mut',w:1.5});if(o.ax!==1)p.line(x0,y,x0,y+h,{s:'mut',w:1.5})}if(o.x)p.text(o.x,x+w,y0+12,{al:'right',z:12,f:'mut'});if(o.y)p.text(o.y,x0+(o.yl??5),y-(o.yt??3),{al:'left',z:12,f:'mut'});
  M.X=X;M.Y=Y;M.ix=q=>a+(q-x)/w*(b-a);M.iy=q=>c+(y+h-q)/h*(d-c);M.in=(u,v)=>u>=x-6&&u<=x+w+6&&v>=y-6&&v<=y+h+6;
  M.fn=(f,q={})=>{const c2=p.c;c2.save();c2.beginPath();c2.rect(x-1,y-1,w+2,h+2);c2.clip();const n=q.n||90,P=[];for(let i=0;i<=n*(q.k??1);i++){const u=mix(q.a??a,q.b??b,i/n);P.push(M(u,Math.max(c-(d-c),Math.min(d+(d-c),f(u)))))}p.poly(P,{s:'hue',w:2.6,...q},1);c2.restore()};return M};
 // level curves of a function of two numbers, by marching squares. They are worked out once for each key
 const CT=new Map(),iso=(key,f,R,lv,n=56)=>{let L=CT.get(key);if(L)return L;const[a,b,c,d]=R,V=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)V.push(f(mix(a,b,i/n),mix(c,d,j/n)));L=lv.map(z=>{const o=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i,q=[V[k],V[k+1],V[k+n+2],V[k+n+1]],P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],e=[];for(let m=0;m<4;m++){const u=q[m],v=q[(m+1)%4];if(u<z!==v<z){const t=(z-u)/(v-u),A=P[m],B=P[(m+1)%4];e.push([mix(a,b,mix(A[0],B[0],t)/n),mix(c,d,mix(A[1],B[1],t)/n)])}}for(let m=0;m+1<e.length;m+=2)o.push([e[m],e[m+1]])}return o});if(CT.size>60)CT.clear();CT.set(key,L);return L};
 const levels=(p,M,L,o={})=>{const c=p.c;L.forEach((S,i)=>{c.beginPath();for(const[a,b]of S){const u=M(...a),v=M(...b);c.moveTo(...u);c.lineTo(...v)}p.paint({s:o.s||'hue',w:o.w||1.5,a:(o.a??1)*(o.fade?mix(.95,.35,i/(L.length-1||1)):1)})})};
 const S={
  // ---- the pages without a topic. tile draws one of the subject's own small pictures (scenes.js)
  mixed:{d:9,cyc:1,pose:.5,f(p,t){const g=42,P=i=>[36+(i%5)*g,42+Math.floor(i/5)*46],k=Math.floor(t/1.5),perm=n=>{let a=[0,1,2,3,4,5,6,7,8,9];const M=[[0,6],[3,9],[4,5]];for(let j=0;j<n%6;j++){const[x,y]=M[j%3];[a[x],a[y]]=[a[y],a[x]]}return a},A=perm(k),B=perm(k+1),u=at(t%1.5,.35,.8,io);A.forEach((v,i)=>{const j=B.indexOf(v),a=P(i),b=P(j),x=mix(a[0],b[0],u),y=mix(a[1],b[1],u)-(i!==j?Math.sin(u*Math.PI)*12*(i<j?1:-1):0),m=i!==j&&u>0&&u<1;p.box(x,y,36,{f:'soft'});if(m)p.box(x,y,36,{s:'hue',w:2.4});API.tile(p,v,x,y)})}},
  search:{d:8,cyc:1,pose:1.2,f(p,t){const x=120+78*Math.sin(t/8*TAU),y=62+26*Math.sin(t/8*TAU*2);for(let i=0;i<8;i++){const X=34+(i%4)*57,Y=40+Math.floor(i/4)*50,k=cl(1.35-Math.hypot(X-x,Y-y)/34);p.on(X,Y,0,.85+.4*k,()=>API.tile(p,i,0,0,.4+.6*k))}p.circ(x,y,25,{s:'ink',w:4});p.line(x+18,y+18,x+34,y+34,{w:7})}},
  cards:{d:8,cyc:1,pose:.6,f(p,t){const Q=API.faces,i=Math.floor(t/2)%4,u=t%2,f=at(u,.75,.5,io),s=Math.abs(Math.cos(f*Math.PI)),b=f>.5,o=at(u,1.68,.32,k=>k*k),n=at(u,0,.3,back);p.rect(66,26,120,76,10,{f:'soft'});p.rect(60,22,120,76,10,{f:'pan',s:'line',w:2});p.on(120+o*150,60,o*.25,1,()=>{const w=124*Math.max(.02,s);p.rect(-w/2,-40*n,w,80*n,10,{f:b?'hue':'pan',s:'hue',w:2.6});if(s>.25)p.on(0,0,0,1,()=>{p.c.scale(s,1);p.text(Q[i][b?1:0],0,1,{z:16,b:700,f:b?'pan':'ink'})})})}},
  exam:{d:12,cyc:1,pose:7.5,f(p,t){const a=t/12;p.rect(22,14,92,104,8,{f:'pan',s:'ink',w:2.2});for(let i=0;i<5;i++){const y=34+i*17,k=at(t,1+i*1.5,.5),o=1-at(t,11.2,.6);p.line(34,y,82,y,{s:'line',w:5});p.line(34,y,mix(34,82,at(t,.4+i*1.5,.9)*o),y,{s:'mut',w:5,a:.6*o});if(k*o>0)p.tick(98,y,13,k,{s:'e',w:3.2,a:o})}p.circ(176,66,42,{f:'soft',s:'ink',w:2.6});p.pie(176,66,36,-Math.PI/2,-Math.PI/2+TAU*a,{f:'hue',a:.5});for(let i=0;i<12;i++){const h=i/12*TAU;p.line(176+34*Math.cos(h),66+34*Math.sin(h),176+38*Math.cos(h),66+38*Math.sin(h),{w:2})}p.line(176,66,176+28*Math.sin(a*TAU),66-28*Math.cos(a*TAU),{w:3.4});p.circ(176,66,3.6,{f:'ink'})}}
 };
 // ---- celebrations
 // the pieces swirl out of the centre and close into a ring, then a light runs round it
 const ring=(n,cols,mid)=>({w:300,h:270,d:1e9,pose:9,f(p,t){const c=[150,135],z=n>100?5.2:n>40?8:12.5,R=n>40?118:106;for(let i=0;i<n;i++){const u=at(t,i*(.5/n),1),k=1-(1-u)**2,a=-Math.PI/2+i/n*TAU-(1-u)*3.4+Math.max(0,t-1.5)*.12,r=R*k,lit=t>1.5?Math.max(0,Math.cos(a-t*2.6)-.75)*1.6:0;if(u>0)p.on(c[0]+r*Math.cos(a),c[1]+r*Math.sin(a),a+Math.PI/2,(.35+.65*u)*(1+lit*.35),()=>p.box(0,0,z,{f:cols(i),a:Math.min(1,u*4)}))}mid(p,Math.max(0,t-.95),c)}});
 const set=l=>ring(40,()=>'l'+l,(p,u,c)=>{const g=at(u,0,.5,back);p.circ(c[0],c[1],62*g,{f:'l'+l});p.tick(c[0],c[1]+2,58,at(u,.25,.5,io),{s:'on'+l});const w=at(u,0,.8);if(w>0&&w<1)p.circ(c[0],c[1],62+w*80,{s:'l'+l,w:4,a:1-w})});
 const whole=id=>ring(160,i=>typeof id==='number'?'l'+(Math.floor(i/32)+1):i%2?'hue':'hue2',(p,u,c)=>{const s=S[id],w=s.w||240,h=s.h||130,z=190/w,g=at(u,0,.6,back);if(g<=0)return;p.circ(c[0],c[1],102*g,{f:'hue',fa:.1});p.on(c[0],c[1],0,z*g,()=>{p.c.translate(-w/2,-h/2);const T=CALM?s.pose:(u+(s.cyc?0:.3))%s.d,k=p.k;if(!s.cyc&&!CALM)p.k=k*Math.min(cl(T/.3),cl((s.d-T)/.35));s.f(p,T,null,{},start(s));p.k=k})});
 const finale=ring(100,i=>'g'+(Math.floor(i/20)+1),(p,u,c)=>{const g=at(u,0,.6,back),i=Math.floor(u/1.2)%6,k=u%1.2;p.circ(c[0],c[1],102*g,{f:'soft'});p.on(c[0],c[1],0,(1+.12*(1-at(k,0,.5)))*g||.001,()=>p.on(0,0,0,4,()=>API.tile(p,[7,1,0,4,3,2][i],0,0,at(k,0,.2)*(1-at(k,1.05,.15)))))});
 const score=(n,k)=>({w:200,h:200,d:1e9,pose:9,f(p,t){const g=at(t,.2,1.5,io)*k,few=n<=20,s=TAU/n;for(let i=0;i<n;i++){const a=-Math.PI/2+(i+.5)*s,on=i<g,shine=k===n&&t>1.7?6*Math.max(0,Math.cos(a-t*3)-.6)*2.5:0,r=88+(on?shine*.6:0);if(few)p.arc(100,100,r,a-s/2+.09,a+s/2-.09,{s:on?'hue':'line',w:on?13+shine*.5:11});else p.line(100+74*Math.cos(a),100+74*Math.sin(a),100+(on?92+shine*.7:88)*Math.cos(a),100+(on?92+shine*.7:88)*Math.sin(a),{s:on?'hue':'line',w:Math.min(12,s*44)})}}});
 const all=new Map();let raf=0,last=0;
 const css=(e,o={})=>{const s=getComputedStyle(e),v=n=>s.getPropertyValue(n).trim();const C={ink:v('--ink'),mut:v('--mut'),hue:v('--hue'),hue2:v('--hue2'),huem:v('--huem'),hued:v('--hued'),line:v('--aline'),soft:v('--soft'),g1:v('--g1'),g2:v('--g2'),g3:v('--g3'),g4:v('--g4'),g5:v('--g5'),e:v('--e'),m:v('--m'),x:v('--x'),h:v('--h'),v:v('--v'),u:v('--u'),good:v('--good'),bad:v('--bad'),sub:v('--sub'),ui:v('--ui'),pan:v('--pan')};['e','m','x','h','v','u'].forEach((k,i)=>{C['l'+(i+1)]=C[k];C['on'+(i+1)]=i<4?'#0c1420':v('--bg')});return C};
 function draw(q){const{cv,cx,s}=q,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const r=Math.min((devicePixelRatio||1)*(q.o.q||1),3),a=Math.round(W*r),b=Math.round(H*r);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}if(!q.p)q.p=pen(cx,q.C??=css(cv));const w=s.w||240,h=s.h||130,z=Math.min(W/w,H/h)*(q.o.z||1);q.map=[W/2-w*z/2,H/2-h*z/2,z];cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.clearRect(0,0,a,b);cx.setTransform(r*z,0,0,r*z,r*q.map[0],r*q.map[1]);cx.lineCap=cx.lineJoin='round';q.p.k=s.cyc||s.live||CALM?1:Math.min(cl(q.t/.3),cl((s.d-q.t)/.35));try{s.f(q.p,q.t,q.ptr,q.st,q.v)}catch(e){console.error(e);all.delete(cv)}}
 function step(now){raf=0;const dt=Math.min((now-(last||now))/1e3,.05);last=now;let any=false;for(const q of all.values()){if(!q.cv.isConnected){all.delete(q.cv);continue}if(!q.vis||q.mode==='rest'||q.s.live)continue;any=true;const a=q.t,b=a+dt*q.rate,z=q.s.d-.36;if(!q.s.cyc&&q.mode==='play'&&a<=z&&b>z&&(q.hold=(q.hold||0)+dt)<1.5){q.t=z;draw(q);q.tick?.();continue}q.hold=0;q.t=b%q.s.d;if(q.mode==='settle'&&(a<q.s.pose&&b>=q.s.pose)){q.t=q.s.pose;q.mode='rest'}draw(q);q.tick?.()}if(any)raf=requestAnimationFrame(step);else last=0}
 const run=()=>{if(!raf&&!CALM)raf=requestAnimationFrame(step)};
 const io2='IntersectionObserver'in window?new IntersectionObserver(es=>{es.forEach(e=>{const q=all.get(e.target);if(!q)return;q.vis=e.isIntersecting;if(q.vis&&q.mode==='rest')draw(q)});run()},{rootMargin:'40px'}):null,ro=new ResizeObserver(es=>es.forEach(e=>{const q=all.get(e.target);if(q&&q.vis)draw(q)}));
 // the sliders of a drawing at their first values
 const start=s=>Object.fromEntries(Object.entries(s.v||{}).map(([k,a])=>[k,a[4]]));
 // mode: play (keeps going), settle (plays to its finished picture, then stops), rest
 function mount(cv,id,o={}){const s=typeof id==='object'?id:S[id];if(!s)return null;const q={cv,s,o,cx:cv.getContext('2d'),t:CALM?s.pose:o.t??(s.cyc?s.pose+.01:0),mode:CALM?'rest':o.mode||'settle',rate:o.rate||1,vis:!io2,ptr:null,st:{},v:start(s),p:null,
   stop(){q.mode='rest';q.held=1},play(){if(CALM)return;if(q.held){q.held=0;q.mode='play';run();return}if(q.mode==='rest'&&!s.cyc&&s.pose>s.d*.6)q.t=s.d-.35;q.mode='play';run()},settle(){if(!CALM&&q.mode==='play')q.mode='settle'},draw:()=>draw(q),
   // the slider under a lesson's drawing: 0 is the start and 1 is the end, without the moments when it fades in and out
   ends:s.cyc?[0,s.d-.001]:[.31,s.d-.36],seek(k){const[a,b]=q.ends;q.stop();q.t=a+(b-a)*k;q.draw()},at(){const[a,b]=q.ends;return cl((q.t-a)/(b-a))}};all.set(cv,q);io2?.observe(cv);ro.observe(cv);if(o.now){q.vis=true;draw(q)}run();return q}
 const point=(q,e)=>{const b=q.cv.getBoundingClientRect(),[x,y,z]=q.map||[0,0,1];q.ptr=[(e.clientX-b.x-x)/z,(e.clientY-b.y-y)/z]};
 const fresh=()=>all.forEach(q=>{q.p=null;q.C=null;if(q.vis||all.print)draw(q)});addEventListener('u-theme',fresh);
 // paper is white, so drawings are printed in the light colours, and as their finished picture
 const R=document.documentElement;let was='';addEventListener('beforeprint',()=>{was=R.dataset.theme;R.dataset.theme='light';all.print=1;all.forEach(q=>{q.was=q.t;q.t=q.s.pose});fresh()});addEventListener('afterprint',()=>{R.dataset.theme=was;all.forEach(q=>{if(q.was!==undefined)q.t=q.was;q.was=undefined});fresh();all.print=0});

 const API={S,mount,point,set,whole,score,finale,get:cv=>all.get(cv),tile:(p,v,x,y,a=1)=>p.ball(x,y,9,'hue',a),faces:[['question','answer'],['question','answer'],['question','answer'],['question','answer']],
  // scenes.js adds the drawings of the subject. It gets the pieces above
  add(f){Object.assign(S,f({TAU,D,cl,mix,out,io,back,lin,at,rnd,smo,kf,way,ell,tube,cap,num,plot,iso,levels,toward,CALM,S,API}))}};
 return API
})();
// the drawing at the top of a page plays once, and again under the mouse
document.addEventListener('DOMContentLoaded',()=>$$('.tart').forEach(c=>{const q=Art.mount(c,+c.dataset.a||c.dataset.a,{q:1.5});c.addEventListener('pointerenter',()=>q.play());c.addEventListener('pointerleave',()=>q.settle())}));
