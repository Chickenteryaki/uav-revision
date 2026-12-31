// Shared by every page: theme, saved progress, sync and small helpers. SITE (in data/topics.js) says which subject this is.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LV=['','Easy','Moderate','Exam standard','Hard','Very hard',SITE.tut||'Tutorial'];
const LG=['','One idea at a time','Two or three steps','Like the real paper','The hardest exam parts','Several ideas together',SITE.tutg||'Warm up, every step shown'];
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){localStorage.setItem(k,v)},del(k){localStorage.removeItem(k)}};
const parse=(s,d)=>{try{return JSON.parse(s)??d}catch(e){return d}};

// ---------------------------------------------------------------- where progress is kept
// The accounting and UAV sites keep one entry for each kind of progress. The optimisation site keeps its older entry optq:v1,
// where every mark carries the time it was made. Both are read and written in the shape they have always had.
const Store=(()=>{
 const P=SITE.pre+'.',plain={get:k=>LS.get(P+k),put:(k,v)=>v===null?LS.del(P+k):LS.set(P+k,v)};
 if(SITE.id!=='opt')return plain;
 const KEY='optq:v1',blank=()=>({m:{},last:'',exam:'',marks:{},mock:{},at:{}}),read=()=>Object.assign(blank(),obj(parse(LS.get(KEY),{}))),save=o=>LS.set(KEY,JSON.stringify(o));
 return{read,save,
  get(k){if(k==='theme')return LS.get('optq:theme');const o=read();
   if(k==='marks')return JSON.stringify(Object.fromEntries(Object.entries(obj(o.m)).filter(([i,v])=>Array.isArray(v)&&v[0]).map(([i,v])=>[i,v[0]])));
   if(k==='exam'||k==='last')return o[k]||null;if(k==='mock.marks')return JSON.stringify(obj(o.marks));if(k==='mock.time')return JSON.stringify(obj(o.mock));return LS.get(P+k)},
  put(k,v){if(k==='theme')return LS.set('optq:theme',v);const t=Date.now(),o=read();
   if(k==='marks'){const n=obj(parse(v,{}));for(const i of new Set([...Object.keys(o.m),...Object.keys(n)])){const was=o.m[i]?.[0]||0,now=n[i]||0;if(was!==now)o.m[i]=[now,t]}return save(o)}
   if(k==='exam'||k==='last'){if(o[k]!==(v||'')){o[k]=v||'';o.at[k]=t}return save(o)}
   const f={'mock.marks':'marks','mock.time':'mock'}[k];if(f){const n=obj(parse(v,{})),old=o[f];for(const i of new Set([...Object.keys(old),...Object.keys(n)]))if(JSON.stringify(old[i])!==JSON.stringify(n[i]))o.at[f+'.'+i]=t;o[f]=n;return save(o)}
   v===null?LS.del(P+k):LS.set(P+k,v)}}
})();

const U={
 data:{},les:{},decks:{},topics:SITE.topics,pre:{},papers:{},
 lessons(n,l){this.les[n]=l},cards(n,l){this.decks[n]=l},
 add(d){this.data[d.n]=d;d.q.forEach(q=>{q.T=d.n;const x=this.info(q.i);q.l=x.l;q.n=x.no;q.set=x.s})},
 // a question id is a row of a topic (for example S2-T3-H) and two digits
 okId:i=>new RegExp(SITE.ids).test(i),
 isId(i){const r=typeof i==='string'&&this.pre[i.slice(0,-2)],k=r&&+i.slice(-2);return!!r&&/\d\d$/.test(i)&&k>=1&&k<=r.n},
 isLes:i=>/^l\d{1,2}\.\d\d$/.test(i),isCard:i=>/^[0-9a-f]{10}$/.test(i),isDay:i=>/^2\d{4}$/.test(i),
 okCard:v=>Array.isArray(v)&&v.length===2&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<=6&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<1e6,
 clean(o){return Object.fromEntries(Object.entries(obj(o)).filter(([k,v])=>this.isId(k)&&(v===1||v===2)))},
 get(k,d){const v=Store.get(k);return v===null?d:v},
 json(k,d){return parse(this.get(k,'null'),d)??d},
 set(k,v){try{const old=Store.get(k);if(old!==v){Sync.stamp(k,old,v);Store.put(k,v);Sync.soon()}return true}catch(e){console.error(e);toast('This browser did not save that. Check that it allows site data.');return false}},
 marks(){return this.clean(this.json('marks',{}))},
 mark(id,v){const m=obj(this.json('marks',{})),was=m[id],old=this.clean(m);if(v)m[id]=v;else delete m[id];this.set('marks',JSON.stringify(m));dispatchEvent(new CustomEvent('u-mark',{detail:id}));if(v===1&&was!==1)Cheer.hit(old,this.clean(m));else if(v===2)Cheer.miss();else if(!v&&was===1)Cheer.undo()},
 learnt(){return Object.fromEntries(Object.entries(obj(this.json('learn',{}))).filter(([k,v])=>this.isLes(k)&&v===1))},
 learn(id){const m=this.learnt();this.did();if(m[id])return false;m[id]=1;this.set('learn',JSON.stringify(m));dispatchEvent(new CustomEvent('u-learn',{detail:id}));return true},
 today:()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},
 // flashcards: card -> [box 0 to 6, the day it is due, counted from 1 January 2026]
 cday(){return this.today()-20454},
 deck(){return Object.fromEntries(Object.entries(obj(this.json('cards',{}))).filter(([k,v])=>this.isCard(k)&&this.okCard(v)))},
 due(n){const d=this.deck(),t=this.cday();return this.topics.filter(x=>x.f&&(!n||x.n===n)).flatMap(x=>x.fi).filter(i=>d[i]&&d[i][1]<=t).length},
 days(){return Object.fromEntries(Object.entries(obj(this.json('days',{}))).filter(([k,v])=>this.isDay(k)&&v===1))},
 did(){const d=this.days(),t=this.today();if(d[t])return;d[t]=1;if(!this.set('days',JSON.stringify(d)))return;dispatchEvent(new Event('u-day'));const n=this.streak().n;toast(n>1?`${n} day streak`:'Day 1 of a new streak')},
 streak(){const d=this.days(),t=this.today(),done=!!d[t];let n=0,best=0,run=0,was=0;for(let k=done?t:t-1;d[k];k--)n++;for(const k of Object.keys(d).map(Number).filter(k=>k<=t).sort((a,b)=>a-b)){run=k===was+1?run+1:1;was=k;best=Math.max(best,run)}return{n,best,done,d,t}},
 total(){return this.topics.reduce((s,t)=>s+t.q,0)},
 page:n=>`t${String(n).padStart(2,'0')}.html`,
 topicOf(id){return id[0]==='l'?+id.slice(1).split('.')[0]:this.pre[id.slice(0,-2)]?.t},
 link(id){return this.page(this.topicOf(id))+'#'+id},
 q(id){return this.data[this.topicOf(id)]?.q.find(q=>q.i===id)},
 rowIds:r=>Array.from({length:r.n},(_,i)=>r.p+String(i+1).padStart(2,'0')),
 ids(n,l,s){return this.topics[n-1].rows.filter(r=>(!l||r.l===l)&&(!s||r.s===s)).flatMap(this.rowIds)},
 info(id){if(!this.isId(id))return null;const r=this.pre[id.slice(0,-2)];return{t:r.t,l:r.l,s:r.s,no:+id.slice(-2),r}},
 name(id){const x=this.info(id);return`${x.r.w||LV[x.l]} ${x.no}`+(x.s===2?', set 2':'')},
 need(ns){return Promise.all([...new Set(ns)].filter(n=>!this.data[n]).map(n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`data/t${String(n).padStart(2,'0')}.js`;s.onload=ok;s.onerror=()=>no(Error('The questions did not load. Check your connection and reload the page.'));document.head.append(s)})))}
};
U.topics.forEach(t=>{t.rows.forEach(r=>{r.t=t.n;U.pre[r.p]=r});t.q=t.rows.reduce((a,r)=>a+r.n,0)});
const daysTo=()=>{const v=U.get('exam','');return /^\d{4}-\d\d-\d\d$/.test(v)?Math.round((new Date(v+'T00:00')-new Date().setHours(0,0,0,0))/864e5):null};
const plural=(n,w)=>`${n.toLocaleString('en-GB')} ${w}${n===1?'':'s'}`;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function toast(t){let b=$('.toasts');if(!b){b=document.createElement('div');b.className='toasts';b.setAttribute('role','status');document.body.append(b)}const e=document.createElement('div');e.className='toast';e.textContent=t;b.append(e);setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),400)},3600);return e}
function tell(t){const e=toast(t);e.className='vh'}           // words for screen readers only
const press=(b,all)=>{Motion.pill(all.find(x=>x.getAttribute('aria-pressed')==='true'),b);all.forEach(x=>x.setAttribute('aria-pressed',x===b))};
const theme=t=>{document.documentElement.dataset.theme=t};
theme(U.get('theme','')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));

// the sky of a page: a whole scene on the home page, a quiet band behind other headings
const skyUp=(scene,until)=>{try{Heaven.start({scene,until});Heaven.panel($('#skyp'))}catch(e){console.error(e)}};

// ---------------------------------------------------------------- formulas. Text between $ signs is typeset. Accounting has none: $ is money there
const TEX=/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
function tex(root){if(!SITE.tex||!window.katex||!root)return root;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.data.includes('$')&&!n.parentElement.closest('.katex,script,style,textarea')?1:2}),L=[];while(w.nextNode())L.push(w.currentNode);
 for(const n of L){const s=n.data;let i=0,m;const f=document.createDocumentFragment();TEX.lastIndex=0;while(m=TEX.exec(s)){if(m.index>i)f.append(s.slice(i,m.index));const e=document.createElement(m[1]!==undefined?'div':'span');if(m[1]!==undefined)e.className='dsp';katex.render(m[1]??m[2],e,{displayMode:m[1]!==undefined,throwOnError:false,strict:false});f.append(e);i=m.index+m[0].length}if(!i)continue;if(i<s.length)f.append(s.slice(i));n.replaceWith(f)}return root}

// ---------------------------------------------------------------- the same progress on two computers, through one secret gist on the student's own GitHub
// Every saved item is kept as item -> [value, time], and the newest change wins, item by item.
const Sync=(()=>{
 const G=SITE.sync,API='https://api.github.com/gists',FILE=G.file,TIMES=G.times,OPT=SITE.id==='opt';
 const num=v=>typeof v==='number'&&v>=0&&v<=100,day=v=>typeof v==='string'&&/^(\d{4}-\d\d-\d\d)?$/.test(v);
 // which items may be saved, what each looks like, and the entry each one lives in
 const MAPS={m:['marks',(k,v)=>U.okId(k)&&(v===1||v===2)],f:['cards',(k,v)=>U.isCard(k)&&U.okCard(v)],L:['learn',(k,v)=>U.isLes(k)&&v===1],d:['days',(k,v)=>U.isDay(k)&&v===1]};
 if(SITE.id==='acc')MAPS.l=['lessons',(k,v)=>/^T(1[01]|[1-9])$/.test(k)&&num(v)];
 if(SITE.id==='acc')for(const n of[1,2])MAPS['p'+n]=['paper.'+n,(k,v)=>/^[ABC][1-3]$/.test(k)&&num(v)];
 if(SITE.id==='uav')for(let n=1;n<11;n++){MAPS['p'+n]=['paper.'+n,(k,v)=>/^[AB]\d{1,2}$/.test(k)&&num(v)];MAPS['t'+n]=['ticks.'+n,(k,v)=>/^[AB]\d{1,2}$/.test(k)&&v===true]}
 if(OPT){MAPS.k=['mock.marks',(k,v)=>/^M[1-4]-Q[1-4]$/.test(k)&&Number.isFinite(+v)&&v>=0&&v<=20];MAPS.q=['mock.time',(k,v)=>/^[1-4]$/.test(k)&&obj(v)===v]}
 const ONE={exam:day,last:v=>U.okId(v)};for(let n=1;n<({uav:11,acc:3}[SITE.id]||0);n++)ONE['c'+n]=v=>obj(v)===v&&[v.used,v.from].every(x=>typeof x==='number'&&x>=0&&isFinite(x));
 const LK=k=>/^c\d+$/.test(k)?'clock.'+k.slice(1):k,cut=k=>{const i=k.indexOf(':');return i<0?null:[k.slice(0,i),k.slice(i+1)]};
 const ok=(k,v)=>{const c=cut(k);return c?!!MAPS[c[0]]&&MAPS[c[0]][1](c[1],v):k in ONE&&ONE[k](v)},
  keyOk=k=>{const c=cut(k);if(!c)return k in ONE;const f=MAPS[c[0]];return!!f&&[1,true,0,[0,0],{}].some(v=>f[1](c[1],v))};
 const OF=Object.fromEntries(Object.entries(MAPS).map(([p,[k]])=>[k,p])),KEYS=[...Object.keys(OF),...Object.keys(ONE).map(LK)],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function flat(key,raw){const o={},put=(k,v)=>{if(ok(k,v))o[k]=v};if(raw==null)return o;if(OF[key]){const j=obj(parse(raw,{}));for(const i in j)put(OF[key]+':'+i,j[i])}else if(key.startsWith('clock.'))put('c'+key.slice(6),parse(raw,null));else if(key in ONE)put(key,raw);return o}
 const times=()=>obj(parse(LS.get(TIMES),{}));
 // the older optimisation entry keeps its own times, so only the new kinds of progress are timed here
 const OWN=OPT?['marks','exam','last','mock.marks','mock.time']:[];
 function stamp(key,old,now){if(!KEYS.includes(key)||OWN.includes(key))return;const a=flat(key,old),b=flat(key,now),t=times();let hit=false;for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!same(a[k],b[k])){t[k]=Math.max(Date.now(),(t[k]||0)+1);hit=true}if(hit)LS.set(TIMES,JSON.stringify(t))}
 const atKey=k=>{const c=cut(k);return!c?k:c[0]==='k'?'marks.'+c[1]:'mock.'+c[1]};
 function local(){const t=times(),o={};if(OPT){const S=Store.read();for(const[i,v]of Object.entries(obj(S.m)))if(Array.isArray(v)&&U.okId(i))o['m:'+i]=[v[0]||null,v[2]||v[1]||0];
   for(const k of['exam','last']){const v=S[k]||null;if(v&&ok(k,v)||S.at[k])o[k]=[v&&ok(k,v)?v:null,S.at[k]||0]}for(const[p,f]of[['k','marks'],['q','mock']])for(const i of new Set([...Object.keys(obj(S[f])),...Object.keys(S.at).filter(x=>x.startsWith(f+'.')).map(x=>x.slice(f.length+1))])){const v=S[f][i];if(keyOk(p+':'+i))o[p+':'+i]=[v!==undefined&&ok(p+':'+i,v)?v:null,S.at[f+'.'+i]||0]}}
  KEYS.filter(k=>!OWN.includes(k)).forEach(k=>{const f=flat(k,Store.get(k));for(const i in f)o[i]=[f[i],t[i]||0]});for(const i in t)if(!o[i]&&keyOk(i))o[i]=[null,t[i]];return o}
 function tidy(o){const r={},max=Date.now()+864e5;for(const[k,e]of Object.entries(obj(o)))if(Array.isArray(e)&&Number.isFinite(e[1])&&e[1]>=0&&e[1]<max&&(e[0]===null?keyOk(k):ok(k,e[0])))r[k]=[e[0],e[1]];return r}
 const wins=(a,b)=>a[1]!==b[1]?a[1]>b[1]:a[0]!==null&&(b[0]===null||JSON.stringify(a[0])>JSON.stringify(b[0]));
 function merge(a,b){const r={...a};for(const k in b)if(!r[k]||wins(b[k],r[k]))r[k]=b[k];return r}
 function apply(m){const mine=local(),t={},out={};let n=0,shown=0;for(const k in m){const[v,at]=m[k];if(at)t[k]=at;if(!same(mine[k]?.[0]??null,v)){n++;if(/^[mfp]/.test(k))shown++}if(v===null)continue;const c=cut(k);if(c)(out[MAPS[c[0]][0]]??={})[c[1]]=v;else out[LK(k)]=v}
  if(OPT){const S=Store.read(),N={m:{},last:'',exam:'',marks:{},mock:{},at:{}};for(const i in S.m)if(!U.okId(i))N.m[i]=S.m[i];for(const k in m){const[v,at]=m[k],c=cut(k);if(c?.[0]==='m')N.m[c[1]]=[v||0,at];else if(!c&&(k==='exam'||k==='last')||c&&/^[kq]$/.test(c[0])){if(at)N.at[atKey(k)]=at;if(v!==null){if(!c)N[k]=v;else N[c[0]==='k'?'marks':'mock'][c[1]]=v}delete t[k]}if(c?.[0]==='m')delete t[k]}if(n)Store.save(N)}
  if(n)KEYS.filter(k=>!OWN.includes(k)).forEach(k=>{const v=out[k];Store.put(k,v===undefined?null:typeof v==='string'?v:JSON.stringify(v))});LS.set(TIMES,JSON.stringify(t));return[n,shown]}
 // the gist of the optimisation site keeps its older shape. What is new sits beside it, under x
 function enc(i){if(!OPT)return JSON.stringify({v:1,items:i});const o={m:{},last:'',exam:'',marks:{},mock:{},at:{},x:{}};for(const k in i){const[v,at]=i[k],c=cut(k);if(c?.[0]==='m')o.m[c[1]]=[v||0,at];else if(!c||/^[kq]$/.test(c[0])){if(at)o.at[atKey(k)]=at;if(v!==null){if(!c)o[k]=v;else o[c[0]==='k'?'marks':'mock'][c[1]]=v}}else o.x[k]=i[k]}return JSON.stringify(o)}
 function dec(s){const j=obj(JSON.parse(s));if(!OPT)return tidy(j.items);const r={...obj(j.x)},at=obj(j.at);for(const[i,v]of Object.entries(obj(j.m)))if(Array.isArray(v))r['m:'+i]=[v[0]||null,v[2]||v[1]||0];for(const k of['exam','last'])if(j[k]||at[k])r[k]=[j[k]||null,at[k]||0];for(const[p,f]of[['k','marks'],['q','mock']]){for(const[i,v]of Object.entries(obj(j[f])))r[p+':'+i]=[v,at[f+'.'+i]||0];for(const k in at)if(k.startsWith(f+'.')&&!r[p+':'+k.slice(f.length+1)])r[p+':'+k.slice(f.length+1)]=[null,at[k]]}return tidy(r)}
 let state='off',when=0,busy=null,again=false,timer=0,pause=0,why='',seen=null;
 const auth=()=>{const a=obj(parse(LS.get(G.auth),{})),token=a.token||a.t,id=a.id;return /^[\w-]{20,255}$/.test(token)&&/^[0-9a-f]{20,64}$/.test(id)?{token,id}:null},keepAuth=(token,id)=>LS.set(G.auth,JSON.stringify(OPT?{t:token,id,at:Date.now()}:{token,id}));
 function say(s,w=''){state=s;why=w;dispatchEvent(new CustomEvent('u-sync'))}
 async function call(path,token,o={}){const r=await fetch(API+path,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,...(o.body?{'Content-Type':'application/json'}:{})}});if(!r.ok){const e=Error('HTTP '+r.status);e.status=r.status;e.wait=+r.headers.get('retry-after')||0;throw e}return r.json()}
 const pack=i=>JSON.stringify({files:{[FILE]:{content:enc(i)}}});
 async function items(g){const f=g.files?.[FILE];if(!f)return{};if(f.truncated)throw Error('too big');return dec(f.content)}
 async function round(){const a=auth();if(!a)return say('off');say('busy');
  try{const there=await items(await call('/'+a.id,a.token)),all=merge(there,local()),[n,shown]=apply(all);seen=all;if(n){dispatchEvent(new Event('storage'));if(shown)toast(shown===1?'1 change arrived from your other computer':`${shown} changes arrived from your other computer`)}
   if(Object.keys(all).some(k=>!same(all[k],there[k])))await call('/'+a.id,a.token,{method:'PATCH',body:pack(all)});when=Date.now();pause=0;say('on')}
  catch(e){if(e.status===401)say('stop','GitHub no longer accepts the key. It may have expired. Make a new one and connect again.');else if(e.status===404)say('stop','The progress file is missing from your GitHub, or this key cannot open it. Connect again.');
   else{pause=Date.now()+(e.wait*1e3||(e.status===403||e.status===429?3e5:2e4));say('wait',navigator.onLine?'GitHub did not answer. It will try again by itself.':'You are offline. Progress is saved here and will sync when you are back.')}}}
 function now(){if(busy){again=true;return busy}clearTimeout(timer);timer=0;return busy=round().finally(()=>{busy=null;if(again){again=false;soon()}})}
 function soon(){if(timer||!auth()||state==='stop')return;timer=setTimeout(()=>{timer=0;now()},Math.max(8e3,pause-Date.now()))}
 function flush(){const a=auth(),body=a&&seen&&pack(merge(seen,local()));if(body&&body.length<6e4){clearTimeout(timer);timer=0;call('/'+a.id,a.token,{method:'PATCH',body,keepalive:true}).then(()=>{when=Date.now()},()=>soon())}else now()}
 async function connect(text){text=text.trim();const c=text.match(new RegExp(`^${G.code}\\.([0-9a-f]{20,64})\\.([\\w-]{20,255})$`)),token=c?c[2]:text;let id=c?c[1]:'',made=false;
  if(!/^(github_pat_|ghp_)\w{20,}$/.test(token))throw Error('That does not look like a GitHub key or a code from your other computer.');
  try{if(id)await call('/'+id,token);else{id=(await call('?per_page=100',token)).find(g=>g.files?.[FILE])?.id;if(!id){id=(await call('',token,{method:'POST',body:JSON.stringify({description:SITE.name+' revision progress',public:false,...JSON.parse(pack(local()))})})).id;made=true}}}
  catch(e){throw Error(e.status===401?'GitHub did not accept that key. Copy it again, all of it.':e.status===403||e.status===404?'That key cannot save gists. Make a new one with the link above.':'Could not reach GitHub. Check the connection and try again.')}
  keepAuth(token,id);pause=0;await now();return made}
 const off=()=>{LS.del(G.auth);say('off')},code=()=>{const a=auth();return a?`${G.code}.${a.id}.${a.token}`:''};
 const text=()=>({off:'Sync is off',busy:when?'Synced':'Syncing',on:'Synced',wait:'Waiting to sync',stop:'Sync needs attention'})[state];
 addEventListener('DOMContentLoaded',()=>{if(auth())now()});
 document.addEventListener('visibilitychange',()=>{if(!auth()||state==='stop')return;if(!document.hidden)now();else if(timer)flush()});
 addEventListener('online',()=>{pause=0;if(auth())now()});
 setInterval(()=>{if(!document.hidden&&auth()&&state!=='stop'&&!timer&&Date.now()>pause)now()},45e3);
 return{stamp,local,merge,apply,tidy,enc,dec,now,soon,connect,off,code,text,get state(){return state},get why(){return why},get when(){return when}}
})();
document.addEventListener('DOMContentLoaded',()=>{
 const b=$('.themebtn'),f=()=>{const t=document.documentElement.dataset.theme==='dark'?'Light mode':'Dark mode';b.title=t;b.setAttribute('aria-label',t)};f();addEventListener('u-theme',f);
 b.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';U.set('theme',t);Heaven.manual();Motion.swap(b,()=>{theme(t);dispatchEvent(new Event('u-theme'))})};
 const c=()=>{const e=$('.syncchip');e.dataset.s=Sync.state;e.textContent=Sync.text();e.title=Sync.why};addEventListener('u-sync',c);c();
 const d=()=>{const n=daysTo(),e=$('.cd');e.hidden=n===null||n<0;e.innerHTML=n===0?'<b>Exam today</b>':`<b>${n}</b> ${n===1?'day':'days'} left`};d();const f2=()=>{const s=U.streak(),e=$('.stc');e.hidden=!s.n;$('b',e).textContent=s.n;$('.flame',e).dataset.s=s.done?'on':'wait';e.title=s.done?'Done for today':'Not done yet today';$('.vh',e).textContent=` day streak. ${e.title}.`};f2();['storage','u-day','focus'].forEach(k=>addEventListener(k,f2));addEventListener('storage',d);addEventListener('u-exam',d);
});
