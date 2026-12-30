/* The island on the home page. The planners are real (Topic 7): every route is worked out when it is asked for, and the
   UAV flies it with L1 guidance and a limited turn rate. Raw WebGL, because the page may not load a 3D library. */
const Field=(()=>{
const FL=.4,SC=.4,V=.2,L1=.12,AMAX=.62,RL=.1,KM=5;          // flight level, height scale, speed, look-ahead, turn limit, loiter radius, km per unit
// ---- the ground: hills on two islands plus fine noise, kept in a grid for quick look-up
const HILL=[[-.4,-.36,.2,.62],[-.24,-.5,.14,.34],[-.56,-.24,.12,.3],[.36,-.24,.17,.62],[.5,-.42,.15,.42],[.46,-.08,.11,.3],[.02,.02,.1,.4],[-.5,.32,.13,.5],[-.36,.44,.12,.36],[.4,.44,.16,.6],[.54,.32,.12,.36],[.24,.54,.1,.28],[.1,-.74,.1,.3]];
const LAND=[[-.3,-.3,.52,.46],[.4,-.16,.5,.52],[.3,.38,.46,.36],[-.42,.38,.36,.34],[.06,.06,.34,.34]];
const N=257,G=new Float32Array(N*N);
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
{const r=rnd(7),P=Array.from({length:1024},()=>r()),v=(x,y)=>P[(x*57+y*131&1023)],s=t=>t*t*(3-2*t);
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=s(x-i),b=s(y-j);return (v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/(N-1)*2-1,y=j/(N-1)*2-1,n=noise(x*4+9,y*4+9)*.55+noise(x*9+3,y*9+7)*.28+noise(x*19+5,y*19+1)*.12-.47;
  const X=x+n*.12,Y=y-n*.1;let land=-1;for(const[a,b,p,q]of LAND){const d=1-Math.hypot((X-a)/p,(Y-b)/q);land=Math.max(land,d)+Math.max(0,Math.min(land,d))*.4}
  let h=Math.max(-.3,Math.min(.17,land*.42));for(const[a,b,w,k]of HILL)h+=k*Math.exp(-((X-a)**2+(Y-b)**2)/(w*w))*Math.min(1,Math.max(0,land*2.2+.25));
  // ridges: folded noise that grows with height, so slopes get spurs and valleys instead of smooth cones
  const w=(f,a,b)=>1-Math.abs(noise(X*f+a,Y*f+b)*2-1),g=w(5,2,8)*.6+w(11,6,3)*.28+w(23,1,5)*.12;G[j*N+i]=h>0?h*(.62+.62*g)+n*.05*Math.min(1,h*5):h+n*.05}}
const at=(x,y)=>{const u=Math.min(N-1.001,Math.max(0,(x+1)/2*(N-1))),w=Math.min(N-1.001,Math.max(0,(y+1)/2*(N-1))),i=u|0,j=w|0,a=u-i,b=w-j,k=j*N+i;return (G[k]*(1-a)+G[k+1]*a)*(1-b)+(G[k+N]*(1-a)+G[k+N+1]*a)*b};
// distance to the nearest ground that is too high, on a coarse grid
const C=81,D=new Float32Array(C*C);
{const hi=[];for(let j=0;j<C;j++)for(let i=0;i<C;i++){const x=i/(C-1)*2-1,y=j/(C-1)*2-1;if(at(x,y)>FL-.03)hi.push([x,y])}
 for(let j=0;j<C;j++)for(let i=0;i<C;i++){const x=i/(C-1)*2-1,y=j/(C-1)*2-1;let d=9;for(const p of hi){const e=(p[0]-x)**2+(p[1]-y)**2;if(e<d)d=e}D[j*C+i]=Math.sqrt(d)}}
const gap=(x,y)=>{const u=Math.min(C-1.001,Math.max(0,(x+1)/2*(C-1))),w=Math.min(C-1.001,Math.max(0,(y+1)/2*(C-1))),i=u|0,j=w|0,a=u-i,b=w-j,k=j*C+i;return (D[k]*(1-a)+D[k+1]*a)*(1-b)+(D[k+C]*(1-a)+D[k+C+1]*a)*b};
const free=(x,y)=>x*x+y*y<.81&&gap(x,y)>.045,far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clear=(a,b)=>{const n=Math.ceil(far(a,b)/.012);for(let i=0;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
const length=p=>p.reduce((s,q,i)=>i?s+far(q,p[i-1]):0,0);
const fit=(p,m)=>{let b=null,bd=9;for(let r=0;r<=1.4&&!b;r+=.02)for(let k=0;k<24;k++){const x=p[0]+r*Math.cos(k*.2618),y=p[1]+r*Math.sin(k*.2618);if(x*x+y*y<(.9-m)**2&&gap(x,y)>.045+m){const d=far(p,[x,y]);if(d<bd){bd=d;b=[x,y]}}}return b||[0,-.2]};

// ---- the three planners. Each gives the edges it tried, in order, and the route it found
function astar(s,g){const n=61,st=1.84/(n-1),xy=k=>[(k%n)*st-.92,(k/n|0)*st-.92],near=p=>{let b=0,d=9;for(let k=0;k<n*n;k++){const q=xy(k),e=far(p,q);if(e<d&&free(...q)){d=e;b=k}}return b};
 const a=near(s),z=near(g),zp=xy(z),h=k=>{const p=xy(k),dx=Math.abs(p[0]-zp[0]),dy=Math.abs(p[1]-zp[1]);return Math.max(dx,dy)+.41421356*Math.min(dx,dy)};
 const cost=new Float64Array(n*n).fill(1e9),from=new Int32Array(n*n).fill(-1),done=new Uint8Array(n*n),open=[],E=[];cost[a]=0;
 const push=(f,k)=>{let i=open.push([f,k])-1;while(i){const p=i-1>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p}};
 const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=open.length)break;if(c+1<open.length&&open[c+1][0]<open[c][0])c++;if(open[i][0]<=open[c][0])break;[open[c],open[i]]=[open[i],open[c]];i=c}}return t};
 push(h(a),a);let tried=0;
 while(open.length){const[,k]=pop();if(done[k])continue;done[k]=1;tried++;if(from[k]>=0)E.push([xy(from[k]),xy(k)]);if(k===z)break;const x=k%n,y=k/n|0;
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=n||Y>=n)continue;const m=Y*n+X;if(done[m]||!clear(xy(k),xy(m)))continue;const c=cost[k]+st*Math.hypot(i,j);if(c<cost[m]-1e-9){cost[m]=c;from[m]=k;push(c+h(m),m)}}}
 if(!done[z])return null;const P=[];for(let k=z;k>=0;k=from[k])P.unshift(xy(k));P[0]=s;P.push(g);return {E,P,tried,len:length(P)}}
function rrt(s,g){const T=[s],up=[-1],E=[],l=.11;let tried=0;
 while(tried++<4000){const goal=Math.random()<.06,q=goal?g:[Math.random()*1.84-.92,Math.random()*1.84-.92];let b=0,d=9;for(let i=0;i<T.length;i++){const e=far(T[i],q);if(e<d){d=e;b=i}}if(d<1e-6)continue;
  const k=Math.min(1,l/d),p=[T[b][0]+(q[0]-T[b][0])*k,T[b][1]+(q[1]-T[b][1])*k];if(!clear(T[b],p))continue;T.push(p);up.push(b);E.push([T[b],p]);
  if(far(p,g)<l&&clear(p,g)){const P=[g];for(let i=T.length-1;i>=0;i=up[i])P.unshift(T[i]);E.push([p,g]);return {E,P,tried:T.length-1,len:length(P)}}}
 return null}
let map=null;                                               // PRM keeps its roadmap and uses it again for every request
function prm(s,g){if(!map){const r=rnd(21),Q=[];while(Q.length<240){const p=[r()*1.84-.92,r()*1.84-.92];if(free(...p)&&Q.every(q=>far(p,q)>.055))Q.push(p)}
  const A=Q.map(()=>[]),E=[];Q.forEach((p,i)=>Q.map((q,j)=>[far(p,q),j]).filter(x=>x[1]!==i&&x[0]<.26).sort((a,b)=>a[0]-b[0]).slice(0,6).forEach(([d,j])=>{if(!A[i].some(x=>x[1]===j)&&clear(p,Q[j])){A[i].push([d,j]);A[j].push([d,i]);E.push([p,Q[j]])}}));map={Q,A,E}}
 const{Q,A,E}=map,n=Q.length,link=p=>Q.map((q,i)=>[far(p,q),i]).sort((a,b)=>a[0]-b[0]).filter(x=>x[0]<.5&&clear(p,Q[x[1]])).slice(0,8),z=new Map(link(g).map(([d,i])=>[i,d]));
 const c=new Float64Array(n+1).fill(1e9),from=new Int32Array(n+1).fill(-1),done=new Uint8Array(n+1);for(const[d,i]of link(s))c[i]=d;
 for(;;){let k=-1;for(let i=0;i<=n;i++)if(!done[i]&&c[i]<1e8&&(k<0||c[i]<c[k]))k=i;if(k<0)return null;if(k===n)break;done[k]=1;if(z.has(k)&&c[k]+z.get(k)<c[n]){c[n]=c[k]+z.get(k);from[n]=k}for(const[d,j]of A[k])if(c[k]+d<c[j]){c[j]=c[k]+d;from[j]=k}}
 const P=[g];for(let k=from[n];k>=0;k=from[k])P.unshift(Q[k]);P.unshift(s);return {E,P,tried:n,len:length(P)}}
const PLAN={astar,prm,rrt},NAME={astar:'A*',prm:'PRM',rrt:'RRT'};

// ---- small 3D tools
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[j*4+k];o[j*4+i]=s}return o};
function mesh(tris,cols){const m=new Map(),V=[],Nn=[],Co=[],I=[];tris.forEach((t,q)=>{const[a,b,c]=t,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  for(const p of t){const key=cols[q]+p.map(x=>x.toFixed(4)).join();let i=m.get(key);if(i===undefined){i=V.length/3;m.set(key,i);V.push(...p);Nn.push(0,0,0);Co.push(cols[q])}for(let k=0;k<3;k++)Nn[i*3+k]+=n[k];I.push(i)}});return {V,Nn,Co,I}}
// loft: rings of points joined into a closed skin
function loft(R,col,T,K){const n=R[0].length;for(let i=0;i+1<R.length;i++)for(let j=0;j<n;j++){const a=R[i][j],b=R[i][(j+1)%n],c=R[i+1][j],d=R[i+1][(j+1)%n];T.push([a,c,b],[b,c,d]);K.push(col,col)}
 for(const[r,f]of[[R[0],1],[R[R.length-1],0]]){const m=[0,1,2].map(k=>r.reduce((s,p)=>s+p[k],0)/n);for(let j=0;j<n;j++){const a=r[j],b=r[(j+1)%n];T.push(f?[m,a,b]:[m,b,a]);K.push(col)}}}
function uav(){const T=[],K=[],ring=(x,ry,rz,y)=>Array.from({length:14},(_,i)=>{const a=-i/14*6.2832;return [x,y+ry*Math.sin(a),rz*Math.cos(a)]});
 loft([ring(1.02,.01,.01,-.01),ring(.98,.07,.07,0),ring(.82,.15,.135,.03),ring(.55,.18,.15,.05),ring(.1,.14,.13,.03),ring(-.4,.09,.09,.02),ring(-.8,.055,.055,.02),ring(-.86,.02,.02,.02)],0,T,K);
 const foil=(z,x,c,y,t)=>[[0,0],[.08,.45],[.3,1],[.65,.62],[1,.03],[.65,-.2],[.3,-.4],[.08,-.32]].map(([p,q])=>[x-c*p,y+q*t*c,z]);
 for(const s of[1,-1]){const w=[[0,.28,.4,.1],[.5,.24,.36,.11],[1.35,.14,.24,.16]].map(([z,x,c,y])=>foil(z*s,x,c,y,.1)),tip=[[1.35,.14,.24,.16],[1.62,.1,.19,.18],[1.7,.04,.1,.22]].map(([z,x,c,y])=>foil(z*s,x,c,y,.1));if(s>0){w.forEach(r=>r.reverse());tip.forEach(r=>r.reverse())}loft(w,0,T,K);loft(tip,1,T,K);
  const tail=[[0,-.56,.26,.04],[.42,-.72,.16,.36]].map(([z,x,c,y])=>foil(z*s,x,c,y,.09));if(s>0)tail.forEach(r=>r.reverse());loft(tail,1,T,K)}
 return mesh(T,K)}

const VT=`#version 300 es
in vec3 p;in vec3 n;uniform mat4 m;uniform float lift;out vec3 q;out float h;out vec3 no;void main(){h=p.y;q=p;no=normalize(vec3(n.x*lift*${SC},1.,n.z*lift*${SC}));gl_Position=m*vec4(p.x,max(p.y,0.)*lift*${SC},p.z,1.);}`;
const FT=`#version 300 es
precision highp float;in vec3 q;in float h;in vec3 no;uniform vec3 s0,s1,c0,c1,c2,c3,c4,ln,mg;uniform float t,la,lift,dk;uniform vec4 uv;out vec4 o;
vec3 ramp(float x){x=clamp(x,0.,1.)*4.;return x<1.?mix(c0,c1,x):x<2.?mix(c1,c2,x-1.):x<3.?mix(c2,c3,x-2.):mix(c3,c4,x-3.);}
float line(float s,float w){float f=fwidth(s);return (1.-smoothstep(w*.5*f,(w*.5+1.)*f,abs(fract(s-.5)-.5)))*(1.-smoothstep(.3,.75,f));}
void main(){vec3 N=normalize(no),L=normalize(vec3(-.55,.62,-.5));vec3 c;
if(h<0.){c=mix(s1,s0,clamp(-h*5.,0.,1.));float w=line(-h*26.-t*.22,1.1)*(1.-smoothstep(0.,.17,-h));c=mix(c,mix(s1,vec3(1.),.75),w*.55);}
else{c=ramp(h/.92);float d=dot(N,L);c*=mix(.62,1.16,smoothstep(-.1,.95,d));c=mix(c,ln,line(h*24.,.8)*la*.8);c=mix(c,ln,line(h*4.8,1.5)*la);float f=fwidth(h),k=1.-smoothstep(f*.9,f*2.1,abs(h-${FL.toFixed(2)}));c=mix(c,mg,k);c=mix(c,vec3(1.)*(1.-.75*dk),(1.-smoothstep(0.,.016,h))*.55);}
vec2 r=q.xz-uv.xy;r=vec2(r.x*cos(uv.z)+r.y*sin(uv.z),-r.x*sin(uv.z)+r.y*cos(uv.z))/uv.w;float e=.16;float wing=smoothstep(e,-e,max(abs(r.x-.1)-.17,abs(r.y)-1.62)),body=smoothstep(e,-e,max(abs(r.x-.05)-.86,abs(r.y)-.09)),tl=smoothstep(e,-e,max(abs(r.x+.68)-.1,abs(r.y)-.4));c*=1.-.42*max(wing,max(body,tl));
o=vec4(c,1.);}`;
const VK=`#version 300 es
in vec3 p;uniform mat4 m;uniform float lift;out float y;out vec2 a;void main(){y=p.y;a=p.xz;float Y=p.y>-.5?max(p.y,0.)*lift*${SC}:-.15;gl_Position=m*vec4(p.x,Y,p.z,1.);}`;
const FK=`#version 300 es
precision highp float;in float y;in vec2 a;uniform vec3 k0,k1;out vec4 o;void main(){float l=.78+.22*dot(normalize(a),normalize(vec2(-.6,.5)));float d=clamp(-y,0.,1.);o=vec4(mix(k0,k1,smoothstep(0.,.9,d))*l,1.);}`;
const VS=`#version 300 es
in vec2 p;uniform mat4 m;out vec2 q;void main(){q=p;gl_Position=m*vec4(p.x*1.5+.05,-.42,p.y*1.5+.05,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;uniform float k;out vec4 o;void main(){float d=length(q);o=vec4(.03,.08,.14,k*smoothstep(1.,.25,d)*smoothstep(0.,110.,gl_FragCoord.y));}`;
const VL=`#version 300 es
in vec3 p;in float s;uniform mat4 m;uniform float lift;out float v;void main(){v=s;gl_Position=m*vec4(p.x,p.y*lift*${SC},p.z,1.);}`;
const FL_=`#version 300 es
precision highp float;in float v;uniform vec4 c;uniform float to;out vec4 o;void main(){if(v>to)discard;o=c;}`;
const VU=`#version 300 es
in vec3 p;in vec3 n;in float k;uniform mat4 m,w;out vec3 N;out float c;out vec3 P;void main(){vec4 g=w*vec4(p,1.);N=mat3(w)*n;c=k;P=p;gl_Position=m*g;}`;
const FU=`#version 300 es
precision highp float;in vec3 N;in float c;in vec3 P;uniform vec3 mg,ey,bd;out vec4 o;void main(){vec3 n=normalize(N),L=normalize(vec3(-.55,.62,-.5));float d=max(0.,dot(n,L));vec3 b=c<.5?bd:mg;vec3 sky=mix(vec3(.52,.6,.68),vec3(1.),n.y*.5+.5);vec3 r=reflect(-ey,n);float sp=pow(max(0.,dot(r,L)),34.)*.55+smoothstep(.55,.95,r.y)*.1;
if(c<.5&&P.x>.6&&P.x<.86&&P.y>.075)b=vec3(.13,.2,.28);o=vec4(b*sky*(.62+.5*d)+sp,1.);}`;
const hex=s=>{const m=s.trim().replace(/^#(.)(.)(.)$/,'#$1$1$2$2$3$3').match(/^#(..)(..)(..)$/);return m?[1,2,3].map(i=>parseInt(m[i],16)/255):[0,0,0]};

return Object.assign((host,opt={})=>{
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl){host.classList.add('nogl');return null}
 host.append(cv);const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return {p,u}};
 const vao=(pg,at,idx)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const[n,s,d]of at){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);const l=gl.getAttribLocation(pg.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)}}
  if(idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW)}gl.bindVertexArray(null);return {a,n:idx?idx.length:at[0][2].length/at[0][1]}};
 const pT=prog(VT,FT),pK=prog(VK,FK),pS=prog(VS,FS),pL=prog(VL,FL_),pU=prog(VU,FU);
 // ground: rings round the middle, so the rim is a true circle
 const R=170,S=360,pos=[],nor=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<S;j++){const r=i/R,a=j/S*6.28318531,x=r*Math.cos(a),z=r*Math.sin(a),e=.006;pos.push(x,at(x,z),z);const f=at(x,z)>0?1:0;nor.push(-f*(at(x+e,z)-at(x-e,z))/(2*e),1,-f*(at(x,z+e)-at(x,z-e))/(2*e))}
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}const ground=vao(pT,[['p',3,pos],['n',3,nor]],ix);
 const sk=[];for(let j=0;j<S;j++){const f=k=>{const a=k/S*6.28318531,x=Math.cos(a),z=Math.sin(a);return [x,at(x,z),z]},a=f(j),b=f(j+1),d=[a[0],-1,a[2]],e=[b[0],-1,b[2]];sk.push(...a,...b,...d,...b,...e,...d)}const skirt=vao(pK,[['p',3,sk]]);
 const quad=vao(pS,[['p',2,[-1,-1,1,-1,-1,1,1,-1,1,1,-1,1]]]),um=uav(),plane=vao(pU,[['p',3,um.V],['n',3,um.Nn],['k',1,um.Co]],um.I);
 const disc=(()=>{const v=[],n=24;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;v.push(-.88,.02,0,-.88,.02+.27*Math.sin(a),.27*Math.cos(a),-.88,.02+.27*Math.sin(b),.27*Math.cos(b))}return vao(pL,[['p',3,v],['s',1,Array(v.length/3).fill(0)]])})();
 // lines are thin tubes with a "when" value, so they can be drawn in the order they were found
 function tubes(E,r,y,time){const v=[],s=[];E.forEach(([a,b],i)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*r,nz=dx/l*r,ya=y(a),yb=y(b),k=r/SC,c=[[nx,0,nz],[0,k,0],[-nx,0,-nz],[0,-k,0]],[t0,t1]=time(i);for(let j=0;j<4;j++){const p=c[j],q=c[(j+1)%4],A=[a[0]+p[0],ya+p[1],a[1]+p[2]],B=[a[0]+q[0],ya+q[1],a[1]+q[2]],Cc=[b[0]+p[0],yb+p[1],b[1]+p[2]],Dd=[b[0]+q[0],yb+q[1],b[1]+q[2]];v.push(...A,...B,...Cc,...B,...Dd,...Cc);s.push(t0,t0,t1,t0,t1,t1)}});return vao(pL,[['p',3,v],['s',1,s]])}
 const drop=o=>{if(o)gl.deleteVertexArray(o.a)};
 const up=()=>FL,cut=P=>{const o=[];for(let i=1;i<P.length;i++){const n=Math.ceil(far(P[i],P[i-1])/.03);for(let k=0;k<n;k++)o.push([0,1].map(m=>[0,1].map(q=>P[i-1][q]+(P[i][q]-P[i-1][q])*(k+m)/n)))}return o};
 const circle=(c,r,n=48)=>Array.from({length:n},(_,i)=>[0,1].map(m=>[c[0]+r*Math.cos((i+m)/n*6.2832),c[1]+r*Math.sin((i+m)/n*6.2832)]));

 let W=0,H=0,yaw=.35,tilt=.8,lift=1,vy=0,px=0,py=0,ex=0,ey=0,flat=0,method='astar',res={},tree,way,track,ring,t0=0,time=0,last=0,raf=0,seen=true,dead=false,col=null,mat,rise=calm?1:0,wait=0,turn=0;
 const u={x:-.12,z:.72,a:0,b:0,goal:[-.12,.72],path:null,s:0};
 function colours(){const c=getComputedStyle(document.documentElement),g=n=>hex(c.getPropertyValue(n));col=Object.fromEntries(['bg','f-s0','f-s1','f-c0','f-c1','f-c2','f-c3','f-c4','f-ln','mag','f-k0','f-k1','ink','f-uav'].map(n=>[n,g('--'+n)]));col.dark=document.documentElement.dataset.theme==='dark'?1:0}
 function camera(){const a=W/H,wide=W>760,f=1/Math.tan(.36),e=rise,T=tilt+(1.5-tilt)*Math.max(1-e,flat)+ey*.05,Y=yaw-(1-e)*.7+ex*.09;
  const L=opt.left?opt.left(W):W*.42,room=W-L-20,pxl=wide?Math.min(H*f/5.4,room/2.12):Math.min(W/2.1,H*f/7.2),d=H*f/2/pxl,sx=wide?(2*L+room)/W-1:0;
  const cy=Math.cos(Y),sy=Math.sin(Y),ct=Math.cos(T),s=Math.sin(T);
  const RY=new Float32Array([cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1]),RX=new Float32Array([1,0,0,0,0,ct,s,0,0,-s,ct,0,0,0,0,1]),TR=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,.05,-d,1]),n=.5,z=40;
  const PM=new Float32Array([f/a,0,0,0,0,f,0,0,-sx,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]);lift=.02+.98*Math.min(e,1-flat*.97);
  mat=mul(PM,mul(TR,mul(RX,RY)));camera.eye=[-sy*ct,s,cy*ct]}
 const proj=(x,y,z)=>{const o=[0,0,0,0],p=[x,y*lift*SC,z,1];for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i]+=mat[j*4+i]*p[j];return [(o[0]/o[3]+1)/2*W,(1-o[1]/o[3])/2*H]};
 function plan(g,own){const s=[u.x,u.z],a=fit(s,0);g=fit(g,RL);res={};for(const k in PLAN){let r=PLAN[k](a,g);if(!r&&k!=='astar')r=null;res[k]=r}
  u.goal=g;show(true);wait=time+(own?16:11);opt.onplan&&opt.onplan(res,method,own)}
 function show(again){const r=res[method]||res.astar;if(!r)return;[tree,way,track,ring].forEach(drop);const n=r.E.length,P=[...r.P];u.path=P;u.s=0;
  tree=tubes(r.E,.0021,up,i=>method==='prm'?[0,.2]:[i/n,(i+1)/n]);const E=cut(P),m=E.length;way=tubes(E,.0068,up,i=>[i/m,(i+1)/m]);track=tubes(E,.003,p=>Math.max(0,at(...p))+.012,i=>[i/m,(i+1)/m]);ring=tubes(circle(u.goal,RL),.0045,up,i=>[i/48,(i+1)/48]);t0=time;turn=0}
 // L1 guidance: aim at a point a fixed distance ahead on the route, then round the loiter circle
 function fly(dt){let aim;const P=u.path;if(!P)return;const e=far([u.x,u.z],u.goal);
  if(u.s>=0){let acc=0,b=0,bd=9,tot=length(P);for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],l=far(A,B)||1e-6,k=Math.max(0,Math.min(1,((u.x-A[0])*(B[0]-A[0])+(u.z-A[1])*(B[1]-A[1]))/(l*l))),q=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k],d=far(q,[u.x,u.z]),s=acc+k*l;if(s>=u.s-.02&&s<u.s+.3&&d<bd){bd=d;b=s}acc+=l}if(bd<9)u.s=Math.max(u.s,b);
   if(u.s>tot-.14||e<RL*1.15)u.s=-1;else{let s=Math.min(tot,u.s+L1);for(let i=1;i<P.length;i++){const l=far(P[i-1],P[i]);if(s<=l||i===P.length-1){const k=Math.min(1,s/(l||1));aim=[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k];break}s-=l}}}
  if(u.s<0){const a=Math.atan2(u.z-u.goal[1],u.x-u.goal[0]);if(!turn)turn=Math.sign((u.x-u.goal[0])*Math.sin(u.a)-(u.z-u.goal[1])*Math.cos(u.a))||1;const q=a+turn*(L1*.72/RL);aim=[u.goal[0]+RL*Math.cos(q),u.goal[1]+RL*Math.sin(q)]}
  const d=Math.max(.03,Math.hypot(aim[0]-u.x,aim[1]-u.z)),eta=Math.atan2(aim[1]-u.z,aim[0]-u.x)-u.a,acc=Math.max(-AMAX,Math.min(AMAX,2*V*V/d*Math.sin(eta)+(Math.cos(eta)<0?Math.sign(Math.sin(eta))*AMAX:0)));
  u.a+=acc/V*dt;u.x+=V*Math.cos(u.a)*dt;u.z+=V*Math.sin(u.a)*dt;u.b+=(acc/AMAX*.75-u.b)*Math.min(1,dt*5);
  if(!calm&&time>wait){let g;for(let i=0;i<60;i++){g=[Math.random()*1.6-.8,Math.random()*1.6-.8];if(far(g,[u.x,u.z])>.85&&gap(...g)>.15&&Math.hypot(...g)<.78)break}plan(g,false)}}
 function draw(){if(dead||!W)return;if(!col)colours();camera();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  const use=(p,o)=>{gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.m,false,mat);if(p.u.lift)gl.uniform1f(p.u.lift,lift);gl.bindVertexArray(o.a)};
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);use(pS,quad);gl.uniform1f(pS.u.k,(col.dark?.6:.26)*(1-flat));gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);
  use(pK,skirt);gl.uniform3fv(pK.u.k0,col['f-k0']);gl.uniform3fv(pK.u.k1,col['f-k1']);gl.drawArrays(gl.TRIANGLES,0,skirt.n);
  const k=.074;use(pT,ground);for(const[a,b]of[['s0','f-s0'],['s1','f-s1'],['c0','f-c0'],['c1','f-c1'],['c2','f-c2'],['c3','f-c3'],['c4','f-c4'],['ln','f-ln'],['mg','mag']])gl.uniform3fv(pT.u[a],col[b]);gl.uniform1f(pT.u.t,time);gl.uniform1f(pT.u.la,.42);gl.uniform1f(pT.u.dk,col.dark);gl.uniform4f(pT.u.uv,u.x+.035,u.z+.03,u.a,k);gl.drawElements(gl.TRIANGLES,ground.n,gl.UNSIGNED_INT,0);
  if(tree){const s=calm?9:time-t0,gT=method==='prm'?.35:1.15,line=(o,c,a,to)=>{use(pL,o);gl.uniform4f(pL.u.c,...c,a);gl.uniform1f(pL.u.to,to);gl.drawArrays(gl.TRIANGLES,0,o.n)},ease=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**3};
   gl.depthMask(false);const a=s<gT+.4?1:Math.max(.16,1-(s-gT-.4)*1.1);line(tree,col.dark?[1,1,1]:col.ink,(method==='prm'?.34:.42)*a*rise,Math.min(1,s/gT));const w=ease((s-gT)/.8);if(w>0){line(track,[.04,.1,.16],.2*rise,w);line(way,col.mag,rise,w);if(w>.9)line(ring,col.mag,.9*rise,(w-.9)*10)}gl.depthMask(true)}
  gl.disable(gl.BLEND);const ca=Math.cos(u.a),sa=Math.sin(u.a),cb=Math.cos(u.b),sb=Math.sin(u.b),y=(FL+.03)*lift*SC+.012;
  // axes of the UAV: nose, up, right wing (it leans into the turn)
  const f=[ca,0,sa],r=[-sa,0,ca],U=[-sb*-r[0],cb,-sb*-r[2]],Rr=[r[0]*cb,-sb,r[2]*cb],w=new Float32Array([f[0]*k,f[1]*k,f[2]*k,0,U[0]*k,U[1]*k,U[2]*k,0,Rr[0]*k,Rr[1]*k,Rr[2]*k,0,u.x,y,u.z,1]);
  use(pU,plane);gl.uniformMatrix4fv(pU.u.w,false,w);gl.uniform3fv(pU.u.mg,col.mag);gl.uniform3fv(pU.u.bd,col['f-uav']);gl.uniform3fv(pU.u.ey,camera.eye);gl.drawElements(gl.TRIANGLES,plane.n,gl.UNSIGNED_INT,0);
  gl.enable(gl.BLEND);gl.depthMask(false);gl.useProgram(pL.p);gl.uniformMatrix4fv(pL.u.m,false,mul(mat,w));gl.uniform1f(pL.u.lift,1/SC);gl.bindVertexArray(disc.a);gl.uniform4f(pL.u.c,...(col.dark?[1,1,1]:col.ink),.26);gl.uniform1f(pL.u.to,1);gl.drawArrays(gl.TRIANGLES,0,disc.n);gl.depthMask(true);gl.bindVertexArray(null)}
 function frame(t){raf=0;if(dead)return;const dt=Math.min(.04,(t-last)/1000||0);last=t;time+=dt;if(rise<1)rise=Math.min(1,rise+dt/1.5),rise=rise;ex+=(px-ex)*Math.min(1,dt*4);ey+=(py-ey)*Math.min(1,dt*4);if(!down&&vy){yaw+=vy*dt;vy*=Math.exp(-dt*3.2);if(Math.abs(vy)<.01)vy=0}
  for(let i=0;i<2;i++)fly(dt/2);const r=rise;rise=1-(1-r)**3;draw();rise=r;go()}
 const go=()=>{if(!raf&&!dead&&seen&&!document.hidden&&!calm)raf=requestAnimationFrame(frame)},ask=()=>{col=null;if(calm||!raf)draw()};
 function size(){const b=host.getBoundingClientRect();if(!b.width)return;W=b.width;H=b.height;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);draw()}
 // pointing: the ground point nearest to the pointer, front ones first
 function pick(X,Y){let b=null,bd=1e9;const e=camera.eye;for(const[c,s,m]of[[[0,0],.03,33],[null,.004,9]]){const o=c||b;if(!o)return null;bd=1e9;for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const x=o[0]+i*s,z=o[1]+j*s;if(x*x+z*z>.96)continue;const p=proj(x,Math.max(0,at(x,z)),z),d=Math.hypot(p[0]-X,p[1]-Y)-(x*e[0]+z*e[2])*3;if(d<bd){bd=d;b=[x,z,Math.hypot(p[0]-X,p[1]-Y)]}}}return b&&b[2]<16?b:null}
 let down=null;const xy=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw,tilt,drag:false,h:[[e.timeStamp,e.clientX]]};vy=0;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!down){cv.style.cursor=pick(...xy(e))?'crosshair':'default';return}const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>6)down.drag=true;if(!down.drag)return;cv.style.cursor='grabbing';yaw=down.yaw+dx*.006;tilt=Math.max(.45,Math.min(1.45,down.tilt+dy*.005));down.h.push([e.timeStamp,e.clientX]);if(down.h.length>6)down.h.shift();if(calm)draw()});
 // letting go keeps the turning speed of the hand
 cv.addEventListener('pointerup',e=>{const d=down;down=null;if(!d)return;if(d.drag){const a=d.h[0],b=d.h[d.h.length-1];if(e.timeStamp-b[0]<60&&b[0]>a[0])vy=Math.max(-4,Math.min(4,(b[1]-a[1])/(b[0]-a[0])*6));return}const p=pick(...xy(e));if(p){plan(p,true);if(calm)draw()}});cv.addEventListener('pointercancel',()=>down=null);
 const mv=e=>{px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1};addEventListener('pointermove',mv,{passive:true});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true});cv.addEventListener('webglcontextrestored',()=>{cv.remove();if(opt.again)opt.again()});
 new ResizeObserver(size).observe(host);new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=performance.now();go()}).observe(host);document.addEventListener('visibilitychange',()=>{last=performance.now();go()});
 new MutationObserver(ask).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 size();plan([.05,-.5],false);wait=9;go();
 return {method(m){method=m;show();opt.onplan&&opt.onplan(res,m,true);if(calm)draw()},flat(k){flat=k;if(calm||!raf)draw()},pick,proj,get state(){return {u,res,time,rise}},send:p=>plan(p,true)}
},{PLAN,NAME,at,gap,free,clear,fit,KM,FL,RL});
})();
