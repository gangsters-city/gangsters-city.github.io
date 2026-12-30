let orbitLayoutDirty=true,lastOrbitPosition=NaN,lastOrbitWidth=0,localIndices=[],lastCount='';
let observer=null,root=null,cards=[],items=[],indices=[],position=0,target=0,playing=true,hover=false,focus=false,filter='all',liteDirty=true;
const tx=(fa,en)=>document.documentElement.lang==='fa'?fa:en;
export function orbitMarkup(projects){
 return `<div class="orbit-shell"><div class="orbit-toolbar"><label>${tx('نمایش','Show')} <select class="orbit-filter" aria-label="${tx('فیلتر پروژه‌ها','Filter projects')}"><option value="all">${tx('همهٔ آثار و مخزن‌ها','All work & repositories')}</option><option value="0">${tx('نیما','Nima')}</option><option value="1">${tx('علیرضا','Alireza')}</option><option value="2">${tx('متین','Matin')}</option><option value="fork">${tx('فقط فورک‌ها','Forks only')}</option></select></label><span class="orbit-count"></span></div><div class="orbit-stage" role="region" aria-roledescription="carousel" aria-label="${tx('گردونهٔ پروژه‌ها','Project orbit')}" tabindex="0"><div class="orbit-track">${projects.map((p,i)=>`<button data-project="${i}" class="project-card orbit-card"><img src="./assets/${p.image}" alt="" loading="lazy"><span class="project-state">${String(i+1).padStart(2,'0')} / ${p.status[document.documentElement.lang]}</span><div class="project-copy"><span class="project-owner">${['NIMA DALIR','ALIREZA BOKHARAEI','MATIN'][p.owner]}</span><h3 class="display">${p.title.replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}</h3><p>${p.summary[document.documentElement.lang]}</p><small class="project-tech">${p.tech.split(/\s*[\/·,]\s*/)[0]}</small><b>↗</b></div></button>`).join('')}</div><div class="orbit-floor" aria-hidden="true"></div></div><div class="orbit-controls"><button data-orbit="prev" aria-label="${tx('اثر قبلی','Previous project')}">←</button><button data-orbit="play" aria-pressed="true"></button><button data-orbit="next" aria-label="${tx('اثر بعدی','Next project')}">→</button></div><p class="lite-gallery-note">${tx('آثار منتخب، مخزن‌های عمومی و مسیرهای مستقل.','Selected work, public repositories and independent explorations.')}</p><p class="orbit-hint">${tx('بکش و بچرخان · کارت جلویی را باز کن','Swipe to rotate · Open the front card')}</p></div>`;
}
export function setupOrbit(projects){
 observer?.disconnect();liteDirty=true;items=projects;root=document.querySelector('.orbit-shell');if(!root)return;
 cards=[...root.querySelectorAll('.orbit-card')];localIndices=cards.map((_,i)=>i);orbitLayoutDirty=true;lastOrbitPosition=NaN;lastCount='';indices=cards.map((_,i)=>i);position=target=0;filter='all';hover=focus=false;playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
 const stage=root.querySelector('.orbit-stage');
 const fit=()=>{orbitLayoutDirty=true;const rect=stage.getBoundingClientRect();const h=Math.max(100,Math.min(innerWidth<=760?310:420,rect.height-24));root.style.setProperty('--orbit-card-h',h+'px');root.style.setProperty('--orbit-card-w',Math.max(120,Math.min(innerWidth<=760?220:295,h*.70))+'px');root.classList.toggle('orbit-compact',h<245);root.classList.toggle('orbit-tiny',h<165);};
 observer=new ResizeObserver(fit);observer.observe(stage);fit();
 const updateButton=()=>{const b=root.querySelector('[data-orbit="play"]');b.textContent=playing?tx('توقف چرخش Ⅱ','Pause orbit Ⅱ'):tx('چرخش خودکار ▷','Auto rotate ▷');b.setAttribute('aria-pressed',String(playing));};updateButton();
 root.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('crew-orbit-wake')));
 root.addEventListener('click',e=>{const action=e.target.closest('[data-orbit]')?.dataset.orbit;if(action){if(action==='play')playing=!playing;else{target=Math.round(target)+(action==='next'?1:-1);playing=false;}updateButton();}});
 root.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation();dragged=false;return;}const card=e.target.closest('.orbit-card');if(!card)return;if(document.body.classList.contains('lite'))return;const local=indices.indexOf(Number(card.dataset.project));const center=((Math.round(position)%indices.length)+indices.length)%indices.length;if(local!==center){e.preventDefault();e.stopPropagation();const d=shortest(local-position,indices.length);target=position+d;playing=false;updateButton();}else{playing=false;updateButton();}},true);
 root.querySelector('.orbit-filter').addEventListener('change',e=>{filter=e.target.value;liteDirty=true;indices=items.flatMap((p,i)=>filter==='all'||filter==='fork'&&p.kind==='fork'||String(p.owner)===filter?[i]:[]);localIndices=cards.map((_,i)=>indices.indexOf(i));orbitLayoutDirty=true;position=target=0;playing=false;updateButton();document.dispatchEvent(new CustomEvent('crew-orbit-wake'));if(document.body.classList.contains('lite'))layoutLite();});
 stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true;});stage.addEventListener('pointerleave',()=>hover=false);stage.addEventListener('focusin',()=>focus=true);stage.addEventListener('focusout',()=>focus=false);
 stage.addEventListener('keydown',e=>{document.dispatchEvent(new CustomEvent('crew-orbit-wake'));if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();target=e.key==='Home'?0:e.key==='End'?indices.length-1:Math.round(target)+(e.key==='ArrowRight'?1:-1);playing=false;updateButton();});
 let start=null,dragged=false;
 stage.addEventListener('pointerdown',e=>{start=e.clientX;dragged=false;});
 stage.addEventListener('pointerup',e=>{document.dispatchEvent(new CustomEvent('crew-orbit-wake'));if(start===null)return;const dx=e.clientX-start;start=null;if(Math.abs(dx)>28){target=Math.round(target)+(dx<0?1:-1);playing=false;dragged=true;updateButton();}});
 stage.addEventListener('pointercancel',()=>start=null);
 stage.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation();dragged=false;}},true);
}
function shortest(d,n){return ((d+n/2)%n+n)%n-n/2;}
export function tickOrbit(dt,{mode,active,frozen,modal}){
 if(!root)return false;if(mode==='lite'){layoutLite();return false;}const visible=mode==='cinema'?active===5:(()=>{const r=root.getBoundingClientRect();return r.bottom>100&&r.top<innerHeight;})();
 if(!visible||modal)return false;
 if(playing&&!hover&&!focus&&!frozen&&!modal)target+=dt*.21;
 const animating=playing&&!hover&&!focus&&!frozen;const settling=Math.abs(target-position)>.0001;position+=(target-position)*Math.min(1,dt*8);if(Math.abs(target-position)<.0001)position=target;if(!orbitLayoutDirty&&position===lastOrbitPosition&&innerWidth===lastOrbitWidth)return animating||settling;orbitLayoutDirty=false;lastOrbitPosition=position;lastOrbitWidth=innerWidth;
 const count=indices.length,small=innerWidth<761,radius=small?Math.max(230,Math.min(340,innerWidth*.85)):Math.min(640,innerWidth*.45),step=small?39:30;
 cards.forEach((card,i)=>{const local=localIndices[i];const d=local<0?99:shortest(local-position,count);const shown=local>=0&&Math.abs(d)<(small?2.55:3.1),front=shown&&Math.abs(d)<.5;
  card.style.display=shown?'block':'none';card.tabIndex=front?0:-1;card.setAttribute('aria-hidden',String(!front));card.classList.toggle('orbit-front',front);
  if(!shown)return;const a=d*step*Math.PI/180;
  card.style.transform=`translate(-50%,-50%) translate3d(${Math.sin(a)*radius}px,${Math.abs(d)*9}px,${(Math.cos(a)-1)*radius}px) rotateY(${-d*step}deg)`;
  card.style.opacity=String(Math.max(.15,1-Math.abs(d)*.22));card.style.zIndex=String(30-Math.round(Math.abs(d)*5));
 });
 const current=((Math.round(position)%count)+count)%count;
 const label=`${String(current+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;if(label!==lastCount){lastCount=label;root.querySelector('.orbit-count').textContent=label;}
 return animating||settling;
}

function layoutLite(){if(!root||!liteDirty)return;liteDirty=false;cards.forEach((card,i)=>{const shown=indices.includes(i);card.style.display=shown?'block':'none';card.style.transform='none';card.style.opacity='1';card.style.zIndex='auto';card.tabIndex=shown?0:-1;card.setAttribute('aria-hidden',String(!shown));card.classList.remove('orbit-front');});root.querySelector('.orbit-count').textContent=String(indices.length).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');}

export function setOrbitMode(mode){orbitLayoutDirty=true;liteDirty=true;if(mode==='lite')layoutLite();}
