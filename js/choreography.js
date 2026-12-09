// Scroll-driven assembly. No timers: every fragment follows the scroll position.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
let scenes=[];
export function prepareChoreography(){
 scenes=[...document.querySelectorAll('[data-chapter]')].map((el,index)=>{
  const art=el.querySelector('.chapter-art');
  const layer=document.createElement('div');layer.className='assembly-art';layer.setAttribute('aria-hidden','true');
  const shards=Array.from({length:6},(_,j)=>{
   const tile=document.createElement('div');tile.className='art-fragment';
   tile.append(art.cloneNode(true));
   const row=Math.floor(j/3),col=j%3;
   tile.style.clipPath=`inset(${row*50}% ${100-(col+1)*100/3}% ${50-row*50}% ${col*100/3}%)`;
   layer.append(tile);return tile;
  });el.append(layer);
  const leaves=[...el.querySelectorAll('.panel > *')].flatMap(node=>{
   if(node.matches('.capability-grid,.project-grid,.contact-grid,.intro-members'))return [...node.children];
   return [node];
  });
  leaves.forEach(n=>n.classList.add('assembly-piece'));
  return {el,art,layer,shards,leaves,index};
 });
}
export function assemble(progress,enabled){
 const small=innerWidth<=760;
 for(const s of scenes){
  const delta=progress-s.index,d=Math.abs(delta),visible=d<.91;
  s.el.classList.toggle('assembly-visible',enabled&&visible);
  if(!enabled){s.el.style.removeProperty('opacity');s.el.style.removeProperty('z-index');s.art.style.removeProperty('transform');for(const n of s.leaves){n.style.removeProperty('transform');n.style.removeProperty('opacity');}continue;}
  if(!visible)continue;
  const burst=ease(clamp((d-.08)/.76)),sign=delta>0?-1:1;
  s.el.style.opacity=String(1-ease(clamp((d-.48)/.40)));
  s.el.style.zIndex=String(10-Math.round(d*5));
  s.el.classList.toggle('is-assembling',burst>.001);
  s.art.style.transform=`perspective(1400px) translate3d(${sign*burst*-4}%,0,${-burst*180}px) rotateY(${sign*burst*9}deg) scale(${1+burst*.12})`;
  s.shards.forEach((tile,j)=>{
   const col=j%3,row=Math.floor(j/3),p=ease(clamp((d-.10-j*.012)/(.65-j*.025)));
   const x=(col-1)*(small?38:52)+((j%2)?9:-9),y=(row?1:-1)*(small?35:48);
   tile.style.transform=`perspective(1200px) translate3d(${x*p*sign}vw,${y*p}vh,${(-300-j*65)*p}px) rotateX(${(row?1:-1)*p*32}deg) rotateY(${(col-1)*p*38}deg) rotateZ(${(j%2?1:-1)*p*13}deg) scale(${1-p*.15})`;
   tile.style.opacity=String(1-clamp((p-.76)/.24));
  });
  s.leaves.forEach((node,j)=>{
   const stagger=Math.min(j,9)*.013,p=ease(clamp((d-.10+stagger)/(.58+stagger)));
   const direction=(j%2?1:-1)*sign;
   node.style.transform=`perspective(950px) translate3d(${direction*p*(small?100:230)}px,${((j%3)-1)*p*65}px,${-p*(130+j*18)}px) rotateX(${p*(j%2?16:-16)}deg) rotateY(${direction*p*29}deg) rotateZ(${direction*p*4}deg) scale(${1-p*.13})`;
   node.style.opacity=String(1-ease(clamp((p-.28)/.66)));
  });
 }
}
