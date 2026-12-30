// Bookmarks to the older pages of this site. GitHub Pages shows 404.html for a page that is gone, and this sends it on to the new one.
(()=>{const p=location.pathname.split('/').pop(),q=location.hash,m=p.match(/^(Pack|Set2|Lesson)_(T\d+|X)\.html$/i),id=q.match(/((?:S2-)?T(\d+)|X)-[A-Z]\d\d/),tn=n=>`t${String(n).padStart(2,'0')}.html`,base=location.pathname.replace(/papers\/[^/]*$/,'').replace(/[^/]*$/,'');
 const ONE={cards:'index.html',practice:'index.html',formulas:'facts.html',mixed:'mixed.html',search:'search.html',exam:'exam.html'},k=p.toLowerCase().replace(/\.html$/,'');
 let to='index.html';if(m){const x=m[2].toUpperCase()==='X'?9:+m[2].slice(1);to=tn(x)+(m[1].toLowerCase()==='lesson'?'#learn-1':id?q:'')}else if(k==='cards'&&/^#T\d+$/.test(q))to=tn(+q.slice(2))+'#cards';else if(ONE[k])to=ONE[k]+q;else if(/\/papers\//.test(location.pathname))to='exam.html';
 const a=document.querySelector('a');a.href=base+to;if(p!==to.split('#')[0])location.replace(a.href)})();
