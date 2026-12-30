// Pages of plain reading matter: typeset the formulas, jump to a heading, print.
document.addEventListener('DOMContentLoaded',()=>{const k=$('.kfs');if(k)tex(k);const p=$('.print');if(p)p.onclick=()=>print();$$('.gtoc a').forEach(a=>{tex(a);a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.to)?.scrollIntoView({behavior:CALM?'auto':'smooth',block:'start'})}})});
