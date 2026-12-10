import {memberPage,memberHome,siteBase} from './deployment.js?v=release22';
import {nextHubCards} from './next-edition.js?v=release22';
import {facts} from './facts.js?v=city20';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],B=document.body;
const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
let lastSkyValue=null;
const tx=(fa,en)=>document.documentElement.lang==='fa'?fa:en;
const t=x=>typeof x==='string'?x:x?.[document.documentElement.lang]||'';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const featureNames=[['نقشهٔ سه‌بعدی شهر','3D city map'],['ورود از داخل ماشین','The getaway intro'],['پروندهٔ مأموریت‌ها','Mission dossiers'],['گاراژ مهارت‌ها','The skill garage'],['کارت‌های هولوگرافیک','Holographic cards'],['مسیر ویژهٔ کارفرما','Find your crew'],['عبور ماشین پلیس','Police transitions'],['شب و غروب شهر','City atmosphere'],['میکسر صدای شهر','City audio mixer'],['قبل و بعدِ طراحی','Before & after'],['جست‌وجوی پروژه‌ها','Project search'],['خط زمانی فعالیت‌ها','Repository timeline'],['کهکشان ارتباط‌ها','The connection galaxy'],['آزمایشگاه تعاملی','The interactive lab'],['QR اعضای تیم','Crew QR passes'],['حالت نمایشگاه','Exhibition director'],['ترمینال پورتفولیو','Portfolio terminal'],['دسترس‌پذیری','Accessibility studio'],['مخاطب قابل ذخیره','Save a crew contact'],['خلاصهٔ درخواست همکاری','Build a project brief']];
let A,day=0,introTimer,carTimer,lastActive=0,exhibitLast=Date.now(),exhibitStep=0,exhibitElapsed=0,lastMotion=false;
let settings={holo:true,police:true,sky:'cycle',font:100,contrast:false,effects:80,exhibit:false,idle:60,music:12,siren:8,city:6};
try{settings={...settings,...JSON.parse(localStorage.getItem('vice-studio')||'{}')};}catch{}
// Apply the requested quiet music level once, retaining quieter personal settings.
try{if(localStorage.getItem('crew-quiet-music')!=='11'){settings.music=Math.min(12,Number(settings.music)||0);localStorage.setItem('vice-studio',JSON.stringify(settings));localStorage.setItem('crew-quiet-music','11');}}catch{settings.music=Math.min(12,Number(settings.music)||0);}
// Restore a calm fixed mix once, keeping intentional mute and quieter choices.
try{if(localStorage.getItem('crew-audio-balance')!=='18'){settings.siren=Math.min(8,Math.max(0,Number(settings.siren)||0));settings.city=Math.min(6,Math.max(0,Number(settings.city)||0));localStorage.setItem('vice-studio',JSON.stringify(settings));localStorage.setItem('crew-audio-balance','18');}}catch{}
const save=()=>{try{localStorage.setItem('vice-studio',JSON.stringify(settings));}catch{}};
const title=(i)=>tx(...featureNames[i]);
const tag=s=>`<span class="eyebrow">${s}</span>`;
const note=s=>`<p class="studio-note">${s}</p>`;
const btn=(fa,en,attrs='')=>`<button class="studio-button" ${attrs}>${tx(fa,en)}</button>`;
const link=(text,url)=>`<a class="studio-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
const field=(label,control)=>`<label class="studio-field"><span>${label}</span>${control}</label>`;
const listProjects=(ps)=>`<div class="studio-project-list">${ps.map(p=>`<button data-project="${A.projects.indexOf(p)}"><span>${esc(p.title)}</span><small>${esc(t(A.members[p.owner].name))} · ${esc(t(p.status))}</small><b>↗</b></button>`).join('')}</div>`;
function show(i,html){A.open(`${tag(`CITY DISTRICT / ${String(i+1).padStart(2,'0')}`)}<h2>${title(i)}</h2>${html}`);$('#detailDialog').dataset.studioFeature=String(i);}
function resetDialogFeature(){delete $('#detailDialog').dataset.studioFeature;}
const carSVG=`<svg viewBox="0 0 600 160" aria-hidden="true"><defs><linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7b8089"/><stop offset=".22" stop-color="#272c35"/><stop offset=".5" stop-color="#10151d"/><stop offset=".73" stop-color="#373b43"/><stop offset="1" stop-color="#090c12"/></linearGradient><linearGradient id="glass"><stop stop-color="#17202a"/><stop offset=".6" stop-color="#4d606d"/><stop offset="1" stop-color="#1a242e"/></linearGradient><radialGradient id="rim"><stop stop-color="#b5b7bd"/><stop offset=".45" stop-color="#4a505a"/><stop offset=".55" stop-color="#151a22"/><stop offset=".8" stop-color="#a2a7ae"/><stop offset="1" stop-color="#181e28"/></radialGradient></defs><ellipse cx="305" cy="137" rx="260" ry="9" fill="#000" opacity=".6"/><path d="M28 116l12-31 118-18 68-40q9-5 25-5h109q18 0 34 10l62 41 95 15 23 21-4 21H27z" fill="url(#metal)" stroke="#a8a1a8" stroke-width=".7"/><path d="M175 67l63-37h111q15 0 25 8l42 32z" fill="url(#glass)" stroke="#a5a8b1" stroke-width=".7"/><path d="M283 30v39M407 76l-4 42M280 76v43M69 104h450" stroke="#080d15" stroke-width="2"/><path d="M50 89l102-12 294 4 101 16" fill="none" stroke="#d0c4b8" stroke-width="1" opacity=".65"/><path d="M446 84l89 11" stroke="#e3e6df" stroke-width="4"/><path d="M38 96l28-4" stroke="#a34f63" stroke-width="4"/><path d="M243 76h16M367 78h16" stroke="#a7a7ae" stroke-width="2"/><path d="M278 21h44" stroke="#6c7f9c" stroke-width="3"/><path d="M300 21h22" stroke="#9e5362" stroke-width="3"/><circle cx="130" cy="119" r="28" fill="#080a10" stroke="#41454f" stroke-width="3"/><circle cx="130" cy="119" r="18" fill="url(#rim)"/><circle cx="464" cy="119" r="28" fill="#080a10" stroke="#41454f" stroke-width="3"/><circle cx="464" cy="119" r="18" fill="url(#rim)"/><path d="M93 119H40M168 122h257M500 119h54" stroke="#9a9497" stroke-width="1"/></svg>`;
export function initExperience(api){
 A=api;
 const city=document.createElement('audio');city.id='cityAudio';city.src='./assets/city-ambience.wav';city.loop=true;city.preload='none';B.append(city);for(const event of ['play','pause','volumechange','error'])city.addEventListener(event,()=>document.dispatchEvent(new CustomEvent('crew-audio-state')));
 const layers=document.createElement('div');layers.innerHTML=`<div id="citySky" aria-hidden="true"></div><div id="policeDrive" aria-hidden="true">${carSVG}</div><div id="carIntro" hidden><div class="automotive-frame"></div><div class="automotive-vignette"></div><div class="automotive-mark">VICE / VI <span>THE CREW EDITION</span></div><div class="intro-caption"><small>${tx('شهر منتظر ماست.','THE CITY IS WAITING.')}</small><strong>AFTER HOURS.</strong><p>${tx('سه ذهن. یک مسیر.','Three minds. One direction.')}</p></div><div class="automotive-bottom"><span>INDEPENDENT MINDS / EXTRAORDINARY THINGS</span><i></i></div><button class="intro-skip" data-studio="skipIntro">${tx('رد کردن','Skip')} ↗</button></div><div id="exhibitBadge" hidden></div>`;B.append(...layers.children);
 applySettings();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#carIntro').hidden){e.preventDefault();skipIntro();}});
 document.addEventListener('click',onClick);
 document.addEventListener('input',onInput);
 document.addEventListener('change',onChange);
 document.addEventListener('submit',onSubmit);
 document.addEventListener('pointermove',e=>{if(!settings.holo||A.state().frozen||A.state().mode!=='cinema'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const el=e.target.closest('.orbit-front,.holo-preview,.reference-photo');if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty('--hx',`${x*100}%`);el.style.setProperty('--hy',`${y*100}%`);el.style.setProperty('--tilt-x',`${(y-.5)*-10}deg`);el.style.setProperty('--tilt-y',`${(x-.5)*12}deg`);},{passive:true});
 document.addEventListener('pointerout',e=>{const el=e.target.closest('.orbit-front,.holo-preview,.reference-photo');if(el&&!el.contains(e.relatedTarget))for(const name of ['--hx','--hy','--tilt-x','--tilt-y'])el.style.removeProperty(name);},{passive:true});
 for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,e=>{if(!e.isTrusted)return;exhibitLast=Date.now();if(settings.exhibit&&$('#exhibitBadge'))$('#exhibitBadge').hidden=true;},{passive:true});
 addEventListener('hashchange',()=>{const id=new URLSearchParams(location.hash.slice(1)).get('member');const index=A.members.findIndex(m=>m.id===id);if(index>=0&&A.state().mode)A.go(index+1);});
 city.addEventListener('error',()=>{});
}
export function introRide(){
 if(A.state().frozen||A.state().mode!=='cinema'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const el=$('#carIntro');if(!el)return;clearTimeout(introTimer);el.hidden=false;el.classList.remove('riding');void el.offsetWidth;el.classList.add('riding');introTimer=setTimeout(skipIntro,3000);
}
function skipIntro(){clearTimeout(introTimer);const wasVisible=!$('#carIntro').hidden;$('#carIntro').hidden=true;if(wasVisible&&!$('#detailDialog').open&&!$('#menuDialog').open)document.querySelector('.language')?.focus({preventScroll:true});}
export function enterExperience(){
 introRide();setTimeout(()=>{const params=new URLSearchParams(location.hash.slice(1));const project=params.get('project');if(project!==null&&Number.isInteger(Number(project))&&Number(project)>=0&&Number(project)<A.projects.length){A.go(5,'instant');setTimeout(()=>A.openProject(Number(project)),A.state().mode==='cinema'?2600:150);return;}const id=params.get('member');const n=A.members.findIndex(m=>m.id===id);if(n>=0)A.go(n+1,'instant');},740);
}
export function syncCityAudio(wanted){const city=$('#cityAudio');if(!city)return Promise.resolve(false);if(wanted&&!document.hidden){try{return Promise.resolve(city.play()).then(()=>true,()=>false);}catch{return Promise.resolve(false);}}city.pause();return Promise.resolve(false);}
export function audioLevels(makeAudible=false){if(makeAudible&&settings.music<=0&&settings.siren<=0&&settings.city<=0){settings.music=12;settings.siren=8;settings.city=6;save();applySettings();}return {music:settings.music/100,siren:settings.siren/100};}
function applySettings(){
 B.classList.toggle('holo-enabled',!!settings.holo);B.classList.toggle('high-contrast',!!settings.contrast);B.classList.toggle('large-type',settings.font>100);B.style.setProperty('--reading-scale',settings.font/100);B.style.setProperty('--effect-intensity',settings.effects/100);
 for(const [id,key] of [['music','music'],['siren','siren'],['cityAudio','city']])if($('#'+id))$('#'+id).volume=settings[key]/100;
}
export function tickExperience(dt){
 if(!A)return;const state=A.state(),reduce=motionPreference.matches;
 if(state.frozen!==lastMotion){lastMotion=state.frozen;if(state.frozen){skipIntro();$('#policeDrive').classList.remove('driving');}}
 if(state.mode==='cinema'&&!state.frozen&&!reduce)day+=dt;
 const sky=settings.sky==='night'?1:settings.sky==='sunset'?0:(Math.sin(day/24)+1)/2;
 if(sky!==lastSkyValue){lastSkyValue=sky;B.style.setProperty('--night',String(sky));}
 if(state.active!==lastActive){
  lastActive=state.active;
  if(settings.police&&[2,4,6].includes(state.active)&&state.mode==='cinema'&&!state.frozen&&!reduce){const el=$('#policeDrive');clearTimeout(carTimer);el.classList.remove('driving');void el.offsetWidth;el.classList.add('driving');carTimer=setTimeout(()=>el.classList.remove('driving'),1100);}
 }
 const idle=Date.now()-exhibitLast>settings.idle*1000;
 if(settings.exhibit&&idle&&!state.frozen&&!reduce&&!$('#detailDialog').open&&!$('#menuDialog').open){
  const badge=$('#exhibitBadge');badge.hidden=false;badge.textContent=tx('حالت نمایشگاه · برای کنترل لمس کن','Exhibition mode · Touch to explore');
  exhibitElapsed+=dt;if(exhibitElapsed>11){exhibitElapsed=0;exhibitStep=(state.active+1)%8;A.go(exhibitStep);}
 }else exhibitElapsed=0;
 return settings.exhibit;
}
export function openHub(){
 A.open(`${tag('VICE / VI — THE CITY STUDIO')}<h2>${tx('شهر را کشف کن.','Explore the city.')}</h2><p>${tx('تیم، آثار و ابزارهایی برای کشف و ساختن.','The crew, the work, and the tools to explore and create.')}</p><div class="feature-grid">${featureNames.map((n,i)=>`<button data-feature="${i}"><span>${String(i+1).padStart(2,'0')}</span><strong>${tx(...n)}</strong><b>↗</b></button>`).join('')}</div>${nextHubCards()}`);
}
export function openFeature(i){
 resetDialogFeature();
 switch(Number(i)){
 case 0:mapView();break;
 case 1:show(1,`<div class="automotive-preview"><strong>AFTER HOURS.</strong></div>${note(tx('ورود سینمایی از کابین ماشین؛ قابل ردکردن و سازگار با کاهش حرکت.','A skippable cockpit entrance. Reduced-motion preferences are respected.'))}${btn('شروع دوبارهٔ صحنه','Replay the entrance','data-studio="replayIntro"')}`);break;
 case 2:show(2,note(tx('عنوان‌ها، نقش‌ها و شواهد هر اثر را جداگانه ببین. فورک‌ها به پروژهٔ اصلی نسبت داده می‌شوند.','Explore each project’s purpose, account association and public evidence. Forks credit their upstream.'))+listProjects(A.projects));break;
 case 3:garageView();break;
 case 4:show(4,`<div class="holo-preview" tabindex="0"><img src="./assets/nima-avatar.jpg" alt="${esc(t(A.members[0].name))}"><span>VICE / VI<br>HOLOGRAPHIC PASS</span></div>${field(tx('بازتاب واکنشی به موس','Pointer-responsive reflections'),`<input type="checkbox" data-setting="holo" ${settings.holo?'checked':''}>`)}${note(tx('روی کارت حرکت کن. در حالت سبک و کاهش حرکت، تصویر ثابت می‌ماند.','Move over the card. Light mode and reduced motion keep the artwork steady.'))}`);break;
 case 5:pathView();break;
 case 6:show(6,`<div class="intro-preview">${carSVG}</div>${field(tx('عبور خودرو در انتقال‌های منتخب','Car passes at selected transitions'),`<input type="checkbox" data-setting="police" ${settings.police?'checked':''}>`)}${btn('پیش‌نمایش عبور','Preview the pass','data-studio="policePreview"')}${note(tx('در حالت کاهش حرکت و توقف حرکت پخش نمی‌شود.','Disabled when motion is paused or reduced motion is requested.'))}`);break;
 case 7:show(7,`<div class="sky-preview"><i></i><strong>SUNSET / AFTER DARK</strong></div>${field(tx('نور شهر','City lighting'),`<select data-setting="sky"><option value="cycle">${tx('چرخهٔ آرام','Slow cycle')}</option><option value="sunset">${tx('غروب ثابت','Fixed sunset')}</option><option value="night">${tx('شب ثابت','Fixed night')}</option></select>`)}${note(tx('چرخه فقط در حالت سینمایی و هنگام فعال‌بودن حرکت اجرا می‌شود.','The cycle runs only in cinematic mode while motion is enabled.'))}`);$('[data-setting="sky"]').value=settings.sky;break;
 case 8:mixerView();break;
 case 9:comparisonView();break;
 case 10:searchView();break;
 case 11:timelineView();break;
 case 12:galaxyView();break;
 case 13:labView();break;
 case 14:qrView();break;
 case 15:show(15,`${field(tx('بازگشت خودکار به تور پس از بی‌تعامل‌بودن','Return to a tour after inactivity'),`<input type="checkbox" data-setting="exhibit" ${settings.exhibit?'checked':''}>`)}${field(tx('مدت بی‌تعامل‌بودن','Idle delay'),`<select data-setting="idle"><option value="30">30 ${tx('ثانیه','seconds')}</option><option value="60">60 ${tx('ثانیه','seconds')}</option><option value="120">120 ${tx('ثانیه','seconds')}</option></select>`)}${btn('شروع تور نمایشگاهی','Start the exhibition tour','data-studio="exhibitNow"')}${note(tx('هر ۱۱ ثانیه یک فصل؛ با لمس، کلیک یا کیبورد، کنترل به بازدیدکننده برمی‌گردد. توقف حرکت اولویت دارد.','One chapter every 11 seconds. Touch, click or keyboard activity returns control to the visitor. Motion preferences take priority.'))}`);$('[data-setting="idle"]').value=String(settings.idle);break;
 case 16:terminalView();break;
 case 17:accessibilityView();break;
 case 18:contactView();break;
 case 19:briefView();break;
 }
}
function mapView(){
 const places=[['ورود شهر','Arrival',0],['برج نیما','Nima’s tower',1],['پایگاه علیرضا','Alireza’s base',2],['استودیوی متین','Matin’s studio',3],['گاراژ مهارت','Skill garage',4],['مدار پروژه‌ها','Project orbit',5],['برج رادیو','Radio tower',6],['اسکلهٔ ارتباط','Contact pier',7]];
 show(0,`<div class="map-scene"><div class="city-map">${places.map(([fa,en,n])=>`<button class="city-building building-${n}" aria-label="${tx(fa,en)}" data-route="${n}" style="--height:${35+(n%3)*25}px;--x:${12+n%4*24}%;--y:${24+Math.floor(n/4)*42}%"><i></i><span>0${n}</span></button>`).join('')}<div class="map-road road-a"></div><div class="map-road road-b"></div></div></div><div class="map-destinations">${places.map(([fa,en,n])=>btn(fa,en,`data-route="${n}"`)).join('')}</div>${note(tx('یک ساختمان یا مقصد را انتخاب کن؛ سفر به همان فصل انجام می‌شود.','Choose a building or destination to travel to its chapter.'))}`);
}
function garageView(){
 const tools=['Python','Django','FastAPI','Linux','Ollama','LangChain','n8n','Blender','Unity','Godot','JavaScript','Three.js'];
 show(3,`<div class="garage-grid">${tools.map((s,i)=>`<button data-tool="${s}" class="garage-tool"><i style="--tool-hue:${180+i*13}"><b>${['⌘','◈','⬡','⌁'][i%4]}</b></i><strong>${s}</strong></button>`).join('')}</div><div id="toolDetails" class="tool-details" aria-live="polite">${tx('یک ابزار را از گاراژ بردار.','Pick a tool from the garage.')}</div>`);
}
function toolDetails(tool){
 const people=A.members.filter(m=>m.skills.some(s=>s.toLowerCase()===tool.toLowerCase())||t(m.focus).toLowerCase().includes(tool.toLowerCase()));
 const related=A.projects.filter(p=>p.tech.toLowerCase().includes(tool.toLowerCase()));
 $('#toolDetails').innerHTML=`<h3>${esc(tool)}</h3><p>${tx('در مسیر کاریِ','In the toolkit of')} ${people.map(m=>esc(t(m.name))).join(' / ')||'—'}</p>${related.length?listProjects(related):note(tx('مهارت معرفی‌شده در پروفایل؛ مخزن عمومیِ متناظر در این فهرست تأیید نشده است.','Profile-listed skill; no corresponding public repository has been verified in this collection.'))}`;
}
const services=[['ai','هوش مصنوعی و اتوماسیون','AI & automation',[0,1],[0,3]],['web','وب و تجربهٔ تعاملی','Web & interactive',[2,0],[2]],['backend','بک‌اند و زیرساخت','Backends & infrastructure',[1,2],[1]],['content','سه‌بعدی و محتوا','3D & content',[0,2],[]]];
function pathView(){show(5,`<p>${tx('از نیازت شروع کن، نه از منوها.','Start with what you need, not a menu.')}</p><div class="service-grid">${services.map(([id,fa,en])=>btn(fa,en,`data-service="${id}"`)).join('')}</div><div id="serviceRoute" aria-live="polite"></div>`);}
function serviceRoute(id){const s=services.find(s=>s[0]===id);if(!s)return;$('#serviceRoute').innerHTML=`<h3>${tx('مسیر پیشنهادی','Suggested route')}</h3><div class="route-people">${s[3].map(n=>`<button data-route="${n+1}"><img src="./assets/${A.members[n].id}-avatar.jpg" alt=""><strong>${esc(t(A.members[n].name))}</strong><span>↗</span></button>`).join('')}</div>${listProjects(s[4].map(n=>A.projects[n]))}${btn('درخواست همکاری بساز','Build a collaboration brief','data-feature="19"')}`;}
function mixerView(){
 show(8,`<div class="mixer-grid">${[['music','موسیقی','Music'],['siren','آژیر پلیس','Police siren'],['city','محیط شهر','City ambience']].map(([id,fa,en])=>field(tx(fa,en),`<input type="range" min="0" max="100" value="${settings[id]}" data-setting="${id}" aria-label="${tx(fa,en)}"><output data-level="${id}">${settings[id]}%</output>`)).join('')}</div><div class="studio-actions">${btn('پخش صداها','Play audio','data-studio="playAudio"')}${btn('قطع همه','Mute all','data-studio="muteAudio"')}</div><p id="audioStatus" class="studio-note" aria-live="polite"></p>${note(tx('آهنگ انتخابی GTA داخل سایت است. آژیر معمولی با سرعت ثابت و صدای کمتر از آهنگ پخش می‌شود؛ بلندی هر صدا را جدا تنظیم کن. پخش به لمس و اجازهٔ مرورگر نیاز دارد.','The selected GTA track is stored locally. The normal siren plays at a fixed speed, quieter than the music. Adjust each channel separately. Playback requires a tap and browser permission.'))}`);audioStatus();}
function audioStatus(){if(!$('#audioStatus'))return;$('#audioStatus').textContent=[['music','موسیقی','Music'],['siren','آژیر','Siren'],['cityAudio','شهر','City']].map(([id,fa,en])=>`${tx(fa,en)}: ${$('#'+id).error?tx('در دسترس نیست','Unavailable'):$('#'+id).paused?tx('متوقف','Paused'):tx('در حال پخش','Playing')}`).join(' · ');}
function comparisonView(){
 show(9,`<p>${tx('بازطراحی واقعی همین پورتفولیو: شبکهٔ قبلی در برابر گردونهٔ فعلی.','An actual redesign of this portfolio: the previous grid and the current orbit.')}</p><div class="compare"><img src="./assets/odyssey-before.jpg" alt="${tx('شبکهٔ قبلی پروژه‌ها','Previous project grid')}"><div class="compare-after"><img src="./assets/odyssey-after.jpg" alt="${tx('گردونهٔ جدید پروژه‌ها','New project orbit')}"></div><i></i><span class="compare-old">BEFORE / GRID</span><span class="compare-new">AFTER / ORBIT</span></div>${field(tx('جابجایی مرز مقایسه','Move the comparison divider'),'<input type="range" min="0" max="100" value="50" id="compareRange">')}${note(tx('این تصاویر، مدرک نتیجهٔ مشتری یا افزایش عملکرد نیستند؛ صرفاً مقایسهٔ دو نسخهٔ واقعی رابط‌اند.','These are two real interface versions, not a claim of client outcomes or improved performance.'))}`);
}
function searchView(){
 show(10,`<div class="search-controls">${field(tx('نام یا فناوری','Name or technology'),`<input id="projectSearch" type="search" placeholder="Python / maze / AI" autocomplete="off">`)}${field(tx('عضو تیم','Crew member'),`<select id="searchOwner"><option value="all">${tx('همه','All')}</option>${A.members.map((m,i)=>`<option value="${i}">${esc(t(m.name))}</option>`).join('')}</select>`)}${field(tx('نوع اثر','Project type'),`<select id="searchKind"><option value="all">${tx('همه','All')}</option><option value="fork">${tx('فورک','Fork')}</option><option value="repository">${tx('مخزن عمومی غیر‌فورک','Public non-fork repo')}</option><option value="featured">${tx('معرفی‌شده در پروفایل','Profile-listed')}</option></select>`)}</div><p id="searchCount" aria-live="polite"></p><div id="searchResults"></div>`);updateSearch();
}
function updateSearch(){
 if(!$('#projectSearch'))return;const q=$('#projectSearch').value.trim().toLocaleLowerCase(),owner=$('#searchOwner').value,kind=$('#searchKind').value;
 const ps=A.projects.filter(p=>(owner==='all'||p.owner===Number(owner))&&(kind==='all'||p.kind===kind)&&`${p.title} ${p.tech} ${t(p.summary)} ${t(A.members[p.owner].name)}`.toLocaleLowerCase().includes(q));
 $('#searchCount').textContent=`${ps.length} ${tx('نتیجه','results')}`;$('#searchResults').innerHTML=ps.length?listProjects(ps):note(tx('نتیجه‌ای پیدا نشد؛ فیلترها را تغییر بده.','No matches. Try another query or filter.'));
}
function timelineView(){
 show(11,note(tx('تاریخ ایجاد و آخرین push مخزن‌ها؛ نه سابقهٔ شغلی، انتشار نسخه یا اثبات مشارکت هر فرد.','Repository creation and latest-push timestamps; not employment dates, releases or proof of personal contributions.'))+field(tx('عضو تیم','Crew member'),`<select id="timelineOwner"><option value="all">${tx('همه','All')}</option>${A.members.map((m,i)=>`<option value="${i}">${esc(t(m.name))}</option>`).join('')}</select>`)+`<div id="timelineEvents"></div>`);updateTimeline();
}
function updateTimeline(){
 const owner=$('#timelineOwner').value;const fs=facts.filter(f=>owner==='all'||f.owner===Number(owner)).sort((a,b)=>b.created.localeCompare(a.created));
 const date=s=>new Date(s).toLocaleDateString(document.documentElement.lang==='fa'?'fa-IR':'en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
 $('#timelineEvents').innerHTML=`<ol class="timeline">${fs.map(f=>`<li><time>${date(f.created)}</time><h3>${esc(f.name)}</h3><p>${esc(t(A.members[f.owner].name))} · ${f.fork?tx('فورک','Fork'):tx('مخزن عمومی','Public repository')}</p><small>${tx('آخرین push','Latest push')}: ${date(f.updated)}</small>${link(tx('بازکردن مخزن','Open repository'),f.url)}</li>`).join('')}</ol>`;
}
function galaxyView(){
 show(12,`<p>${tx('هر سیاره یک مخزن و هر خوشه یک عضو است. این ارتباط، مالکیت حساب را نشان می‌دهد، نه مشارکت تأیید‌شده.','Each planet is a repository; each cluster belongs to an account. Connections show account association, not verified contributions.')}</p><div class="galaxy"><svg viewBox="0 0 700 560" role="group" aria-label="${tx('گراف ارتباط اعضا و مخزن‌ها','Crew and repository relationship graph')}">${A.members.map((m,o)=>{
 const ps=A.projects.map((p,i)=>({...p,index:i})).filter(p=>p.kind!=='featured'&&p.owner===o);const cx=120+o*230,cy=215;
 return ps.map((p,j)=>{const angle=j/ps.length*Math.PI*2,x=cx+Math.cos(angle)*85,y=cy+Math.sin(angle)*140;const tech=p.tech.split(' / ')[0],toolX=tech==='Python'?120:tech==='JavaScript'?350:tech==='HTML'?580:350;return `<path class="galaxy-tech-line" d="M${x} ${y}L${toolX} 490"/><path d="M${cx} ${cy}L${x} ${y}"/><a href="#project-${p.index}" data-project="${p.index}" aria-label="${esc(p.title)}"><circle cx="${x}" cy="${y}" r="${p.kind==='fork'?8:12}"/><title>${esc(p.title)}</title></a>`;}).join('')+`<a href="#chapter-${o+1}" data-route="${o+1}"><circle class="galaxy-core" cx="${cx}" cy="${cy}" r="31"/><text x="${cx}" y="${cy+5}">${['NIMA','ALIREZA','MATIN'][o]}</text></a>`;
 }).join('')}${[['Python',120],['JavaScript',350],['HTML',580]].map(([tool,x])=>`<a href="#garage" data-galaxy-tool="${tool}"><rect x="${x-55}" y="475" width="110" height="33" rx="16"/><text x="${x}" y="496">${tool}</text></a>`).join('')}</svg></div><details class="studio-details"><summary>${tx('فهرست متنیِ دسترس‌پذیر گره‌ها','Accessible text list of nodes')}</summary>${listProjects(A.projects.filter(p=>p.kind!=='featured'))}</details>`);
}
function labView(){
 show(13,`<div class="lab-grid"><section><h3>${tx('مدل سه‌بعدی زنده','Live 3D object')}</h3><div class="cube-scene"><div id="labCube" class="lab-cube">${['VI','CODE','CREATE','BUILD','CREW','CITY'].map(s=>`<span>${s}</span>`).join('')}</div></div>${field(tx('چرخش افقی','Horizontal rotation'),'<input id="cubeY" type="range" min="-180" max="180" value="-25">')}${field(tx('چرخش عمودی','Vertical rotation'),'<input id="cubeX" type="range" min="-80" max="80" value="-20">')}</section><section><h3>${tx('ابزار واقعی قالب‌بندی JSON','Working JSON formatter')}</h3><label class="studio-field"><span>JSON</span><textarea id="jsonInput" dir="ltr" spellcheck="false">{"crew":["Nima","Alireza","Matin"],"city":"Vice"}</textarea></label>${btn('اعتبارسنجی و قالب‌بندی','Validate & format','data-studio="formatJSON"')}<pre id="jsonOutput" aria-live="polite"></pre></section></div>${btn('دموی جست‌وجوی محلی','Try local search','data-feature="10"')}${note(tx('این نمونه‌ها واقعاً در مرورگر اجرا می‌شوند؛ مدل هوش مصنوعی یا سرور شبیه‌سازی نمی‌شود.','These demos run in your browser. No AI inference or server execution is simulated.'))}`);
}
function qrView(){
 show(14,`<div class="qr-grid">${A.members.map(m=>`<article><img src="./assets/${m.id}-qr.png" alt="QR — ${esc(t(m.name))}"><h3>${esc(t(m.name))}</h3><a class="studio-button" download="${m.id}-pass.png" href="./assets/${m.id}-qr.png">${tx('ذخیرهٔ QR','Save QR')} ↓</a><a href="${memberPage(m.id)}" target="_blank" rel="noopener noreferrer">${tx('بازکردن صفحه','Open page')} ↗</a></article>`).join('')}</div>${note(tx('هر QR بخش همان عضو را در سایت مشترک گنگستران شهر باز می‌کند.','Each QR opens that member’s section on the shared Gangsters of the City website.'))}`);
}
function terminalView(){
 show(16,`<div class="terminal" dir="ltr"><div id="terminalLog" role="log" aria-live="polite"><p>VICE OS / LOCAL PORTFOLIO TERMINAL</p><p>${tx('برای راهنما help را بنویس.','Type help to begin.')}</p></div><form id="terminalForm"><label for="terminalInput">crew@vice:~$</label><input id="terminalInput" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120" aria-label="${tx('دستور ترمینال','Terminal command')}"><button type="submit">↵</button></form></div>${note(tx('ترمینالِ راهبری سایت است، نه پوستهٔ سیستم؛ هیچ دستوری روی سرور اجرا نمی‌شود.','A site-navigation terminal, not a system shell. No commands run on a server.'))}`);
}
function runCommand(command){
 const log=$('#terminalLog'),cmd=command.trim().toLowerCase();if(cmd==='clear'){log.replaceChildren();return;}
 const line=document.createElement('p');line.textContent='$ '+command;log.append(line);
 const result=document.createElement('div');
 if(cmd==='help')result.textContent='help · team · projects [query] · contact · map · garage · lab · goto 0–7 · clear';
 else if(cmd==='team')result.innerHTML=A.members.map((m,i)=>`<button data-route="${i+1}">${esc(t(m.name))} / @${m.handle} ↗</button>`).join('');
 else if(cmd==='contact')result.innerHTML=A.members.map(m=>`<a href="mailto:${m.email}">${m.email}</a>`).join('');
 else if(cmd==='projects'||cmd.startsWith('projects ')){const q=cmd.slice(8).trim();result.innerHTML=listProjects(A.projects.filter(p=>`${p.title} ${p.tech}`.toLowerCase().includes(q)));}
 else if(/^goto [0-7]$/.test(cmd)){A.close();A.go(Number(cmd.slice(-1)));return;}
 else if(['map','garage','lab'].includes(cmd)){openFeature({map:0,garage:3,lab:13}[cmd]);return;}
 else result.textContent=tx('دستور شناخته نشد. help را امتحان کن.','Unknown command. Try help.');
 log.append(result);if(log.children.length>60)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;
}
function accessibilityView(){
 show(17,`${field(tx('اندازهٔ متن خواندنی','Reading text size'),`<select data-setting="font"><option value="100">100%</option><option value="115">115%</option><option value="130">130%</option></select>`)}${field(tx('کنتراست بیشتر','High contrast'),`<input type="checkbox" data-setting="contrast" ${settings.contrast?'checked':''}>`)}${field(tx('شدت نورهای تزئینی','Decorative light intensity'),`<input type="range" min="0" max="100" data-setting="effects" value="${settings.effects}"><output data-level="effects">${settings.effects}%</output>`)}<div class="studio-actions">${btn('توقف / ادامهٔ حرکت','Pause / resume motion','data-studio="toggleMotion"')}${btn('ورود به حالت سبک','Switch to light mode','data-studio="lightMode"')}${btn('بازنشانی تنظیمات ظاهری','Reset display preferences','data-studio="resetDisplay"')}</div>${note(tx('ترجیح کاهش حرکت سیستم همیشه رعایت می‌شود. همهٔ کنترل‌ها با کیبورد قابل استفاده‌اند.','System reduced-motion preferences always take priority. Controls support keyboard use.'))}`);$('[data-setting="font"]').value=String(settings.font);
}
function contactView(owner){show(18,`<div class="save-contact-grid">${A.members.filter((_,i)=>owner===undefined||i===owner).map(m=>`<article><img src="./assets/${m.id}-avatar.jpg" alt=""><h3>${esc(t(m.name))}</h3><p dir="ltr">${m.email}</p><a class="studio-button" href="./assets/${m.id}.vcf" download>${tx('ذخیره در مخاطبین','Save to contacts')} ↓</a><a href="mailto:${m.email}">${tx('ارسال ایمیل','Send email')} ↗</a></article>`).join('')}</div>`);}
function briefView(){
 show(19,`<form id="briefForm"><div class="brief-grid">${field(tx('نام شما (اختیاری)','Your name (optional)'),'<input name="client" maxlength="100" autocomplete="name">')}${field(tx('موضوع پروژه','Project topic'),`<input name="topic" maxlength="180" required placeholder="${tx('مثلاً سایت معرفی محصول','e.g. A product showcase website')}">`)}${field(tx('خدمت موردنیاز','Service'),`<select name="service">${services.map(([id,fa,en])=>`<option value="${id}">${tx(fa,en)}</option>`).join('')}</select>`)}${field(tx('زمان‌بندی مدنظر','Preferred timeline'),`<input name="timeline" maxlength="120" placeholder="${tx('مثلاً یک ماه','e.g. One month')}">`)}${field(tx('بودجهٔ تقریبی (اختیاری)','Approximate budget (optional)'),'<input name="budget" maxlength="100">')}${field(tx('گیرنده','Recipient'),`<select name="recipient">${A.members.map((m,i)=>`<option value="${i}">${esc(t(m.name))}</option>`).join('')}</select>`)}</div>${field(tx('شرح نیاز','What do you need?'),'<textarea name="details" maxlength="2500" required rows="4"></textarea>')}<button class="studio-button" type="submit">${tx('ساخت خلاصه','Generate brief')} ↗</button></form><div id="briefResult" hidden><label class="studio-field"><span>${tx('متن آمادهٔ ارسال','Your ready-to-send brief')}</span><textarea id="briefText" rows="9" readonly></textarea></label><div class="studio-actions"><a id="briefMail" class="studio-button">${tx('بازکردن ایمیل','Open email')} ↗</a><a id="briefTelegram" class="studio-button" target="_blank" rel="noopener noreferrer">${tx('اشتراک در تلگرام','Share via Telegram')} ↗</a><a id="briefDownload" class="studio-button" download="vice-project-brief.txt">${tx('ذخیرهٔ فایل متن','Save text file')} ↓</a><button class="studio-button" data-studio="copyBrief">${tx('کپی متن','Copy text')}</button></div></div>${note(tx('فرم چیزی ارسال یا ذخیره نمی‌کند؛ متن در مرورگر ساخته می‌شود و ارسال با تأیید خودت در ایمیل یا تلگرام انجام می‌شود.','Nothing is submitted or stored. The brief is generated locally; you choose whether to send it through email or Telegram.'))}`);
}
export function projectDossier(index){
 const p=A.projects[Number(index)];if(!p)return '';
 const repo=facts.find(f=>f.url===(p.repoUrl||p.url));const owner=A.members[p.owner];
 return `${tag('MISSION DOSSIER / '+String(Number(index)+1).padStart(2,'0'))}<img class="dossier-image" src="./assets/${p.image}" alt=""><h2 class="${/[\u0600-\u06ff]/.test(p.title)?'':'display'}">${esc(p.title)}</h2><span class="owner-line">${esc(t(owner.name))} / ${esc(t(p.status))}</span><div class="case-grid"><article><h3>${tx('هدف / زمینه','Purpose / context')}</h3><p>${esc(t(p.summary))}</p></article><article><h3>${tx('ابزارها / ساختار','Tools / structure')}</h3><p dir="ltr">${esc(p.tech)}</p></article><article><h3>${tx('نقشِ قابل‌تأیید','Verified association')}</h3><p>${p.kind==='fork'?tx('فورک در حساب عضو؛ نه ادعای ساخت پروژهٔ اصلی.','A fork in the member’s account; not a claim of original authorship.'):p.kind==='featured'&&!p.verified?tx('عنوان معرفی‌شده در پروفایل عضو؛ نقش و مخزن مستقل تأیید نشده‌اند.','Listed in the member’s profile; an independent repository and exact contribution role are not verified.'):tx('مخزن عمومی در حساب عضو؛ سهم تألیف از این اطلاعات مشخص نیست.','A public repository in the member’s account. Authorship share is not established by this information.')}</p></article><article><h3>${tx('خروجی / شواهد','Outcome / evidence')}</h3><p>${repo?tx('مخزن عمومی قابل مشاهده؛ نتیجهٔ مشتری یا معیار عملکردی گزارش نمی‌شود.','A viewable public repository. No client outcome or performance metric is claimed.'):tx('شرح معرفی‌شده در پروفایل؛ نتایج اندازه‌گیری‌شده ارائه نشده است.','Profile-listed work. No measured outcomes have been provided.')}</p></article></div><p>${esc(t(p.desc))}</p>${p.upstream?`<p class="learning">${tx('مخزن بالادست:','Upstream:')} ${link(p.upstreamName,p.upstream)}</p>`:''}<div class="studio-actions">${link(tx('مشاهدهٔ اثر / مخزن','Open project / repository'),p.url)}${btn('ارتباط با این عضو','Contact this member',`data-member-contact="${p.owner}"`)}</div>${p.repoUrl?link(tx('مخزن کد','Source repository'),p.repoUrl):''}`;
}
function onClick(e){
 const feature=e.target.closest('[data-feature]');if(feature){e.preventDefault();openFeature(feature.dataset.feature);return;}
 const route=e.target.closest('[data-route]');if(route){e.preventDefault();A.close();A.go(Number(route.dataset.route));return;}
 const gt=e.target.closest('[data-galaxy-tool]');if(gt){e.preventDefault();openFeature(3);toolDetails(gt.dataset.galaxyTool);return;}
 const tool=e.target.closest('[data-tool]');if(tool){toolDetails(tool.dataset.tool);return;}
 const service=e.target.closest('[data-service]');if(service){serviceRoute(service.dataset.service);return;}
 const contact=e.target.closest('[data-member-contact]');if(contact){contactView(Number(contact.dataset.memberContact));return;}
 const command=e.target.closest('[data-studio]')?.dataset.studio;if(!command)return;
 switch(command){
 case 'hub':openHub();break;
 case 'skipIntro':skipIntro();break;
 case 'replayIntro':if(A.state().mode!=='cinema')A.switchMode('cinema');A.close();introRide();break;
 case 'policePreview':if(A.state().frozen||matchMedia('(prefers-reduced-motion:reduce)').matches){A.toast(tx('حرکت متوقف است.','Motion is paused.'));break;}A.close();$('#policeDrive').classList.remove('driving');void $('#policeDrive').offsetWidth;$('#policeDrive').classList.add('driving');clearTimeout(carTimer);carTimer=setTimeout(()=>$('#policeDrive').classList.remove('driving'),1100);break;
 case 'playAudio':A.playAudio();syncCityAudio(true);setTimeout(audioStatus,200);break;
 case 'muteAudio':A.stopAudio();syncCityAudio(false);audioStatus();break;
 case 'formatJSON':try{$('#jsonOutput').textContent=JSON.stringify(JSON.parse($('#jsonInput').value),null,2);}catch{$('#jsonOutput').textContent=tx('JSON نامعتبر است؛ ساختار و علامت‌ها را بررسی کن.','Invalid JSON. Check the structure and punctuation.');}break;
 case 'exhibitNow':settings.exhibit=true;save();A.close();exhibitLast=Date.now()-settings.idle*1000-1;exhibitElapsed=0;A.go((A.state().active+1)%8);A.wake();break;
 case 'toggleMotion':A.toggleMotion();break;
 case 'lightMode':A.close();A.switchMode('lite');break;
 case 'resetDisplay':Object.assign(settings,{font:100,contrast:false,effects:80,holo:true});save();applySettings();openFeature(17);break;
 case 'copyBrief':copyBrief();break;
 }
 A.wake();
}
function onInput(e){
 const el=e.target;
 if(el.dataset.setting){settingChange(el);}
 if(el.id==='projectSearch')updateSearch();
 if(el.id==='compareRange')$('.compare').style.setProperty('--split',el.value+'%');
 if(el.id==='cubeX'||el.id==='cubeY')$('#labCube').style.transform=`rotateX(${$('#cubeX').value}deg) rotateY(${$('#cubeY').value}deg)`;
}
function onChange(e){if(e.target.dataset.setting)settingChange(e.target);if(['searchOwner','searchKind'].includes(e.target.id))updateSearch();if(e.target.id==='timelineOwner')updateTimeline();}
function settingChange(el){const key=el.dataset.setting;if(!(key in settings))return;settings[key]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'&&key==='sky'?el.value:Number(el.value);const output=$(`[data-level="${key}"]`);if(output)output.textContent=settings[key]+'%';save();applySettings();A.wake();}
function onSubmit(e){
 if(e.target.id==='terminalForm'){e.preventDefault();const el=$('#terminalInput');runCommand(el.value);if(el.isConnected)el.value='';}
 if(e.target.id==='briefForm'){e.preventDefault();const d=new FormData(e.target),service=services.find(s=>s[0]===d.get('service')),m=A.members[Number(d.get('recipient'))];const text=[tx('درخواست همکاری با تیم Vice Odyssey','Collaboration request — Vice Odyssey'),`${tx('نام','Name')}: ${d.get('client')||'—'}`,`${tx('موضوع','Topic')}: ${d.get('topic')}`,`${tx('خدمت','Service')}: ${tx(service[1],service[2])}`,`${tx('زمان‌بندی','Timeline')}: ${d.get('timeline')||'—'}`,`${tx('بودجه','Budget')}: ${d.get('budget')||'—'}`,'',d.get('details')].join('\n');$('#briefText').value=text;$('#briefDownload').href='data:text/plain;charset=utf-8,'+encodeURIComponent(text);$('#briefResult').hidden=false;$('#briefMail').href=`mailto:${m.email}?subject=${encodeURIComponent(d.get('topic'))}&body=${encodeURIComponent(text)}`;$('#briefTelegram').href=`https://t.me/share/url?url=${encodeURIComponent(memberPage(m.id))}&text=${encodeURIComponent(text)}`;$('#briefResult').scrollIntoView({block:'nearest',behavior:'smooth'});}
}
async function copyBrief(){const el=$('#briefText');try{await navigator.clipboard.writeText(el.value);A.toast(tx('متن کپی شد.','Brief copied.'));}catch{el.focus();el.select();A.toast(tx('متن انتخاب شد؛ با گزینهٔ Copy کپی کن.','Text selected. Use Copy to copy it.'));}}
