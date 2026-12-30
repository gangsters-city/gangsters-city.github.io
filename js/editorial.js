// Typography is assembled from the actual scroll position. Persian words stay whole:
// splitting Arabic-script letters would damage joining and pronunciation/accessibility.
const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
let blocks=[],cards=[],numbers=[],lastMode=null,near=new Set(),observer=null;
export function prepareEditorial(){
 observer?.disconnect();near=new Set();blocks=[];cards=[];numbers=[];lastMode=null;
 const root=document.querySelector('#story');if(!root)return;
 for(const element of root.querySelectorAll('.panel h2,.panel h3,.panel>p,.panel .bio,.capability-grid p,.project-copy p,.channel-link strong,.contact-heading p')){
  if(element.matches('.project-copy h3'))continue;
  if(element.closest('[aria-hidden="true"].assembly-art')||element.closest('.assembly-art'))continue;
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),texts=[];while(walker.nextNode())texts.push(walker.currentNode);
  const words=[];
  for(const node of texts){const fragment=document.createDocumentFragment();for(const part of node.nodeValue.split(/(\s+)/u)){if(!part)continue;if(/^\s+$/u.test(part)){fragment.append(document.createTextNode(part));continue;}const shell=document.createElement('span'),word=document.createElement('span');shell.className='ink-shell';word.className='ink-word';word.textContent=part;shell.append(word);fragment.append(shell);words.push(word);}node.replaceWith(fragment);}
  if(words.length){element.classList.add('ink-block');blocks.push({element,words,last:-1});}
 }
 cards=[...root.querySelectorAll('.intro-members>button,.capability-grid>article,.contact-grid>article,.section-tools,.lite-gallery-note,.skill-chips,.member-links,.profile-actions,.channel-list,.orbit-card')].map((element,i)=>({element,i,last:-1}));
 for(const element of root.querySelectorAll('[data-count-target],.cap-number,.chapter-serial')){const target=Number(element.dataset.countTarget??element.textContent.trim());if(!Number.isFinite(target))continue;numbers.push({element,target,pad:element.dataset.countPad?Number(element.dataset.countPad):element.textContent.trim().length,last:''});}
 observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)near.add(entry.target);else near.delete(entry.target);}document.dispatchEvent(new CustomEvent('crew-editorial-wake'));},{rootMargin:'40% 0px',threshold:0});
 for(const record of [...blocks,...cards,...numbers])observer.observe(record.element);
 for(const c of cards)c.element.classList.add('editorial-card');

}
export function updateEditorial(mode,frozen=false){
 const on=mode==='lite'&&!frozen&&!motionPreference.matches;
 if(lastMode===on&&!on)return;
 const changed=lastMode!==on;if(changed){document.body.classList.toggle('editorial-scroll',on);lastMode=on;}
 const vh=innerHeight;
 // Read visible geometry together before any style or text writes. Offscreen
 // records stay observed, so reverse scrolling and large jumps reveal identically.
 const records=[...blocks,...cards,...numbers],tops=new Map();
 if(on)for(const record of records)if(near.has(record.element))tops.set(record.element,record.element.getBoundingClientRect().top);
 for(const b of blocks){if(on&&!tops.has(b.element))continue;const p=on?smooth((vh*.96-tops.get(b.element))/Math.max(85,Math.min(vh*.30,210))):1;if(Math.abs(p-b.last)<.002)continue;b.last=p;b.element.dataset.inkProgress=p.toFixed(3);const n=b.words.length;for(let i=0;i<n;i++){const local=smooth((p-i/Math.max(1,n)*.55)/.45);b.words[i].style.setProperty('--ink',local.toFixed(3));}}
 for(const c of cards){if(on&&!tops.has(c.element))continue;const p=on?smooth((vh*.98-tops.get(c.element))/Math.min(vh*.24,180)):1;if(Math.abs(p-c.last)<.002)continue;c.last=p;c.element.style.setProperty('--build',p.toFixed(3));}
 for(const n of numbers){if(on&&!tops.has(n.element))continue;const p=on?smooth((vh*.96-tops.get(n.element))/Math.min(200,vh*.3)):1;const value=String(Math.round(n.target*p)).padStart(n.pad,'0');if(value!==n.last){n.last=value;n.element.textContent=value;}n.element.dataset.countProgress=p.toFixed(3);}
}
