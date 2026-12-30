// When a flashcard comes back. A card is [box 0 to 6, the day it is due]. Used by the three sites and by the pile of the hub, so that both do the same.
const CardRule={GAP:[0,1,3,7,14,30,30],
 // old: what was saved, or undefined. ok: known or not. again: it was missed earlier in this round. t: today. Returns what to save, or null to leave it
 rate(old,ok,again,t){const was=old?old[0]:0,early=old&&old[1]>t;if(!ok)return[1,t];if(early&&was!==0)return null;const k=again?1:Math.min(6,was+1);return[k,t+this.GAP[k]]}};
