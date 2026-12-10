// Reversible full-canvas assembly. Tiles are always sampled at the final image scale.
// A separate environment is visible through the gaps; the intact portrait is never
// rendered behind its own fragments. No perspective/scale hand-off at completion.
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
let scenes=[],wasEnabled=false,needsMeasure=true,lastViewport="";
addEventListener('resize',()=>{needsMeasure=true;},{passive:true});

function measure(s){
 const image=s.art.querySelector('img'),ic=getComputedStyle(image);
 const x=s.art.offsetLeft,y=s.art.offsetTop,w=s.art.offsetWidth,h=s.art.offsetHeight;
 Object.assign(s.layer.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',width:w+'px',height:h+'px'});
 s.width=w;s.height=h;
 // Snap the shared 3x2 grid to pixels. A tiny shared overlap prevents GPU
 // antialias cracks, without scaling or resampling any of the six pictures.
 s.shards.forEach((tile,j)=>{
  const row=Math.floor(j/3),col=j%3,bleed=.75;
  const left=Math.max(0,Math.round(col*w/3)-(col?bleed:0));
  const right=Math.min(w,Math.round((col+1)*w/3)+(col<2?bleed:0));
  const top=Math.max(0,Math.round(row*h/2)-(row?bleed:0));
  const bottom=Math.min(h,Math.round((row+1)*h/2)+(row<1?bleed:0));
  tile.style.clipPath=`inset(${top}px ${Math.max(0,w-right)}px ${Math.max(0,h-bottom)}px ${left}px)`;
 });
 for(const picture of s.pictures){
  const im=picture.querySelector('img');
  im.style.objectFit=ic.objectFit;im.style.objectPosition=ic.objectPosition;
  im.style.filter=ic.filter;
 }
}
function warm(s,priority='low'){
 if(!s)return;const image=s.art.querySelector('img');image.loading='eager';image.fetchPriority=priority;
 if(priority==='high'&&!s.warmed){s.warmed=true;for(const picture of s.pictures){const im=picture.querySelector('img');im.loading='eager';}}
}
function reset(s){
 s.visible=undefined;s.assembling=undefined;s.lastTiles=[];s.lastLeaves=[];
 s.el.classList.remove('assembly-visible','is-assembling');
 s.el.style.removeProperty('opacity');s.el.style.removeProperty('z-index');
 s.art.style.removeProperty('transform');
 for(const n of s.leaves){n.style.removeProperty('transform');n.style.removeProperty('opacity');}
}
export function prepareChoreography(){
 document.body.classList.remove('cinema-assembly');wasEnabled=false;needsMeasure=true;
 assemble.nearest=-1;scenes=[...document.querySelectorAll('[data-chapter]')].map((el,index)=>{
  el.querySelectorAll(':scope>.assembly-art,:scope>.assembly-backdrop').forEach(n=>n.remove());
  const art=el.querySelector(':scope>.chapter-art');
  const backdrop=document.createElement('div');backdrop.className='assembly-backdrop';backdrop.setAttribute('aria-hidden','true');
  // Architecture-only scenes, intentionally different from every character image.
  backdrop.style.backgroundImage="linear-gradient(90deg,#08121bd9,#08121b65),url('./assets/odyssey-city.jpg')";
  el.append(backdrop);
  const layer=document.createElement('div');layer.className='assembly-art';layer.setAttribute('aria-hidden','true');
  const pictures=[];
  const shards=Array.from({length:6},(_,j)=>{
   const tile=document.createElement('div');tile.className='art-fragment';
   const picture=art.cloneNode(true);picture.className='fragment-picture';picture.removeAttribute('style');
   const image=picture.querySelector('img');image.loading='lazy';image.decoding='async';image.removeAttribute('style');
   picture.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   pictures.push(picture);tile.append(picture);
   const row=Math.floor(j/3),col=j%3;
   tile.style.clipPath=`inset(${row*50}% ${100-(col+1)*100/3}% ${50-row*50}% ${col*100/3}%)`;
   layer.append(tile);return tile;
  });el.append(layer);
  const leaves=[...el.querySelectorAll('.panel > *')].flatMap(n=>n.matches('.capability-grid,.project-grid,.contact-grid,.intro-members')?[...n.children]:[n]);
  leaves.forEach(n=>n.classList.add('assembly-piece'));
  return {el,art,backdrop,layer,shards,pictures,leaves,index,width:0,height:0,visible:undefined,assembling:undefined,lastTiles:[],lastLeaves:[]};
 });
}
export function assemble(progress,enabled){
 if(wasEnabled!==enabled)document.body.classList.toggle('cinema-assembly',enabled);
 if(!enabled){if(wasEnabled)scenes.forEach(reset);wasEnabled=false;needsMeasure=true;return;}
 const viewport=innerWidth+':'+innerHeight+':'+document.documentElement.style.getPropertyValue('--crew-header-h');
 if(viewport!==lastViewport){needsMeasure=true;lastViewport=viewport;}
 if(!wasEnabled||needsMeasure){scenes.forEach(measure);needsMeasure=false;}wasEnabled=true;
 const nearest=Math.max(0,Math.min(scenes.length-1,Math.round(progress)));
 if(assemble.nearest!==nearest){assemble.nearest=nearest;warm(scenes[nearest],'high');warm(scenes[nearest+1]);warm(scenes[nearest-1]);}
 for(const s of scenes){
  const delta=progress-s.index,d=Math.abs(delta),visible=s.index===nearest;
  if(s.visible!==visible){s.visible=visible;s.el.classList.toggle('assembly-visible',visible);s.el.style.opacity=visible?'1':'0';s.el.style.zIndex=visible?'10':'1';}
  const assembling=visible&&d>.075;if(s.assembling!==assembling){s.assembling=assembling;s.el.classList.toggle('is-assembling',assembling);}
  if(!visible)continue;
  const sign=delta>0?-1:1;
  s.shards.forEach((tile,j)=>{
   const col=j%3,row=Math.floor(j/3);
   const p=ease((d-.075-j*.006)/(.405-j*.006));
   // Translation only: each full-canvas tile has exactly the settled size from frame one.
   const x=((col-1)*.86+(j%2?.08:-.08))*s.width;
   const y=(row?1:-1)*.80*s.height;
   const transform=`translate3d(${x*p*sign}px,${y*p}px,0)`;
   if(s.lastTiles[j]===transform)return;s.lastTiles[j]=transform;
   tile.style.transform=transform;
   tile.style.opacity=String(1-ease((p-.86)/.14));
  });
  s.leaves.forEach((node,j)=>{
   const p=ease((d-.10+Math.min(j,9)*.006)/.36);
   if(s.lastLeaves[j]===p)return;s.lastLeaves[j]=p;
   node.style.transform=`translate3d(0,${p*22}px,0)`;
   node.style.opacity=String(1-ease((p-.14)/.86));
  });
 }
}
