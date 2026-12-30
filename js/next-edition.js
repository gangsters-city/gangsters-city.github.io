import {initPwa,requestInstall,prepareOffline} from './pwa.js?v=release28';
import {initEnquiries,openEnquiry} from './enquiries.js?v=release28';
import {initNarration,openNarration} from './narration.js?v=release28';
import {siteBase} from './deployment.js?v=release28';
const $=s=>document.querySelector(s),tx=(fa,en)=>document.documentElement.lang==='fa'?fa:en,t=v=>typeof v==='string'?v:v?.[document.documentElement.lang]||'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={"0": ["آثار منتخب من", "Your shortlist"], "1": ["خروجی PDF آثار منتخب", "Selected-work PDF"], "2": ["مقایسهٔ دو پروژه", "Compare two projects"], "3": ["نصب و دسترسی آفلاین", "Install & offline access"], "5": ["جست‌وجوی سریع", "Quick search"], "7": ["درخواست جلسه یا تماس", "Request a meeting or callback"], "8": ["برآورد پروژه به تومان", "Project estimate in tomans"], "18": ["روایت صوتی تیم", "Crew audio story"]};
let A,saved=[],compare=[];
try{saved=JSON.parse(localStorage.getItem('vice-shortlist')||'[]');if(!Array.isArray(saved))saved=[];}catch{}
const persist=()=>{try{localStorage.setItem('vice-shortlist',JSON.stringify(saved));}catch{}};
const button=(fa,en,attr='')=>`<button class="studio-button" ${attr}>${tx(fa,en)}</button>`;
const field=(fa,en,control)=>`<label class="studio-field"><span>${tx(fa,en)}</span>${control}</label>`;
const note=(fa,en)=>`<p class="studio-note">${tx(fa,en)}</p>`;
export function nextHubCards(group){const ids={requests:[8,7],work:[0,2,1],settings:[3,18]}[group]||[];return `<div class="feature-grid next-feature-grid">${ids.map((i,n)=>`<button data-next="${i}"><span>${String(n+1).padStart(2,'0')}</span><strong>${tx(...names[i])}</strong><b>↗</b></button>`).join('')}</div>`;}
export function nextProjectActions(i){return `<div class="next-project-actions"><button class="studio-button" data-save-project="${i}">${saved.includes(Number(i))?tx('حذف از منتخب‌ها','Remove from shortlist'):tx('ذخیره در منتخب‌ها','Save to shortlist')} ◇</button><button class="studio-button" data-compare-project="${i}">${tx('افزودن برای مقایسه','Add to comparison')} ＋</button><a class="studio-button" href="./projects/project-${i}.html">${tx('صفحهٔ اختصاصی','Project page')} ↗</a></div>`;}
export function initNextEdition(api){
 A=api;initEnquiries(api);initNarration(api);initPwa(api);saved=saved.filter(i=>Number.isInteger(i)&&i>=0&&i<A.projects.length);

 document.addEventListener('click',click);
 document.addEventListener('input',e=>{if(e.target.id==='paletteQuery')paletteResults();});
 document.addEventListener('change',e=>{if(e.target.id==='compareA'||e.target.id==='compareB')comparisonResults();});
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&A.state().mode){e.preventDefault();openNext(5);$('#paletteQuery').focus();}});
}
function open(title,html){A.open(`<span class="eyebrow">NOIR / THE WORKSPACE</span><h2>${title}</h2>${html}`);}
const options=selected=>A.projects.map((p,i)=>`<option value="${i}" ${i===selected?'selected':''}>${esc(p.title)}</option>`).join('');
function projectList(list){return `<div class="studio-project-list">${list.map(i=>`<button data-project="${i}"><span>${esc(A.projects[i].title)}</span><small>${esc(t(A.members[A.projects[i].owner].name))}</small><b>↗</b></button>`).join('')}</div>`;}
export function openNext(i){
 i=Number(i);
 if(i===7||i===8){openEnquiry(i===8?'estimate':'meeting');return;}
 if(i===18){openNarration();return;}
 switch(i){
 case 0:open(tx(...names[0]),`${note('منتخب‌ها فقط در مرورگر خودت نگهداری می‌شوند.','Your shortlist is stored only in this browser.')}${saved.length?projectList(saved):note('هنوز اثری ذخیره نکرده‌ای؛ پروندهٔ یک پروژه را باز کن و ذخیره را بزن.','Nothing saved yet. Open a project dossier and save it.')}<div class="studio-actions">${button('ساخت ارائه از منتخب‌ها','Build a presentation','data-next="1"')}${button('پاک‌کردن فهرست','Clear the shortlist','data-next-action="clearSaved"')}</div>`);break;
 case 1:open(tx(...names[1]),`${note('آثار دلخواه را انتخاب کن. خروجی، صفحهٔ چاپ اختصاصی است؛ در پنجرهٔ چاپ «ذخیره به PDF» را انتخاب کن.','Choose your projects. A print-ready presentation opens; choose “Save as PDF” in the print dialog.')}<div class="pdf-selection">${A.projects.map((p,j)=>`<label><input type="checkbox" name="pdfProject" value="${j}" ${saved.includes(j)?'checked':''}><span>${esc(p.title)}</span></label>`).join('')}</div>${button('چاپ / ذخیره به PDF','Print / save as PDF','data-next-action="printPDF"')}`);break;
 case 2:open(tx(...names[2]),`<div class="compare-selectors">${field('اثر اول','First project',`<select id="compareA">${options(compare[0]??0)}</select>`)}${field('اثر دوم','Second project',`<select id="compareB">${options(compare[1]??1)}</select>`)}</div><div id="comparisonResults"></div>`);comparisonResults();break;
 case 3:open(tx(...names[3]),`${note('برنامه بدون فروشگاه نصب می‌شود. موسیقی محلی هم آفلاین می‌شود؛ برای دانلود همهٔ فایل‌ها، آماده‌سازی آفلاین را بزن. لینک‌های بیرونی و دریافت مبنای برآورد قیمت به اینترنت نیاز دارند.','Install this web app without an app store. Offline preparation downloads local files including music. External links and the pricing reference require internet.')}<div class="studio-actions">${button('آماده‌سازی دسترسی آفلاین','Prepare offline access','data-next-action="offline"')}${button('نصب روی دستگاه','Install on this device','data-next-action="install"')}</div><p id="offlineStatus" class="studio-note" role="status"></p>`);break;
 case 5:open(tx(...names[5]),`${field('نام پروژه، عضو یا بخش','Project, crew member or destination',`<input id="paletteQuery" type="search" autocomplete="off" placeholder="Ctrl / ⌘ + K">`)}<div id="paletteResults" aria-live="polite"></div>`);paletteResults();break;
 }
 if($('#detailDialog').open)$('#detailDialog').dataset.workspacePage=String(i);
}
function comparisonResults(){const a=A.projects[Number($('#compareA').value)],b=A.projects[Number($('#compareB').value)];$('#comparisonResults').innerHTML=`<div class="project-comparison">${[a,b].map(p=>`<article><img src="./assets/${p.image}" alt=""><h3>${esc(p.title)}</h3><dl><dt>${tx('عضو مرتبط','Associated member')}</dt><dd>${esc(t(A.members[p.owner].name))}</dd><dt>${tx('نوع / وضعیت','Type / status')}</dt><dd>${esc(t(p.status))}</dd><dt>${tx('فناوری','Technology')}</dt><dd dir="ltr">${esc(p.tech)}</dd><dt>${tx('کاربرد معرفی‌شده','Listed purpose')}</dt><dd>${esc(t(p.summary))}</dd></dl></article>`).join('')}</div>`;}
function paletteResults(){const q=$('#paletteQuery').value.trim().toLowerCase();const sections=[['شروع','Arrival',0],['توانایی‌ها','Capabilities',4],['پروژه‌ها','Projects',5],['ارتباط','Contact',7]];$('#paletteResults').innerHTML=`<div class="palette-list">${A.members.flatMap((m,j)=>`${t(m.name)} ${m.handle}`.toLowerCase().includes(q)?[`<button data-palette-go="${j+1}"><small>CREW</small>${esc(t(m.name))}<b>↗</b></button>`]:[]).join('')}${sections.filter(([fa,en])=>(fa+' '+en).toLowerCase().includes(q)).map(([fa,en,n])=>`<button data-palette-go="${n}"><small>CITY</small>${tx(fa,en)}<b>↗</b></button>`).join('')}${A.projects.map((p,j)=>({...p,index:j})).filter(p=>(p.title+' '+p.tech).toLowerCase().includes(q)).slice(0,12).map(p=>`<button data-project="${p.index}"><small>PROJECT</small>${esc(p.title)}<b>↗</b></button>`).join('')}</div>`;}
async function offline(){await prepareOffline($('#offlineStatus'));}
async function printPresentation(){const selected=[...document.querySelectorAll('[name="pdfProject"]:checked')].map(e=>Number(e.value));if(!selected.length){A.toast(tx('دست‌کم یک اثر انتخاب کن.','Choose at least one project.'));return;}const w=window.open('','_blank');if(!w){A.toast(tx('برای بازکردن ارائه، اجازهٔ پنجرهٔ جدید بده.','Allow a new window to open your presentation.'));return;}w.opener=null;const base=new URL('./',location.href).href;w.document.write(`<!doctype html><html lang="${document.documentElement.lang}" dir="${document.documentElement.dir}"><head><meta charset="utf-8"><title>Vice Odyssey — Selected work</title><style>@font-face{font-family:Vazir;src:url('${base}assets/vazirmatn.woff2')}@page{size:A4;margin:18mm}body{font:13px/1.9 Vazir,Arial,sans-serif;color:#171321}h1{font:700 35px Arial}article{break-inside:avoid;border-top:1px solid #b8acb5;padding:22px 0;display:flex;gap:25px;direction:ltr}img{width:130px;height:150px;object-fit:cover}article div{flex:1;direction:${document.documentElement.dir}}h2{font:700 22px/1.2 Arial;overflow-wrap:anywhere}small{color:#59505c}a{color:#633c53;font-size:10px;overflow-wrap:anywhere}.tools{padding:15px;background:#efedf0;margin-bottom:20px}@media print{.tools{display:none}}</style></head><body><div class="tools"><button onclick="window.print()">${tx('چاپ / ذخیره به PDF','Print / save as PDF')}</button></div><h1>VICE ODYSSEY / SELECTED WORK</h1><p>${tx('ارائهٔ اختصاصی از آثار منتخب؛ فورک‌ها و موارد معرفی‌شده در پروفایل با برچسب مشخص‌اند.','A custom selection of work. Forks and profile-listed projects retain their labels.')}</p>${selected.map(i=>{const p=A.projects[i];return `<article><img src="${base}assets/${p.image}" alt=""><div><small>${esc(t(A.members[p.owner].name))} / ${esc(t(p.status))}</small><h2>${esc(p.title)}</h2><p>${esc(t(p.summary))}</p><small>${esc(p.tech)}</small><br><a href="${esc(p.url)}">${esc(p.url)}</a>${p.upstream?`<p>UPSTREAM: ${esc(p.upstreamName)}</p>`:''}</div></article>`;}).join('')}<footer>${esc(new URL(siteBase()).hostname)} — ${selected.length} ${tx('اثر منتخب','selected projects')}</footer></body></html>`);w.document.close();}
async function click(e){
 const el=e.target.closest('[data-next],[data-save-project],[data-compare-project],[data-palette-go],[data-next-action]');if(!el)return;
 if(el.dataset.next!==undefined){openNext(el.dataset.next);return;}
 if(el.dataset.saveProject!==undefined){const i=Number(el.dataset.saveProject);saved=saved.includes(i)?saved.filter(n=>n!==i):[...saved,i];persist();el.textContent=saved.includes(i)?tx('حذف از منتخب‌ها','Remove from shortlist'):tx('ذخیره در منتخب‌ها','Save to shortlist');return;}
 if(el.dataset.compareProject!==undefined){const i=Number(el.dataset.compareProject);compare=[...compare.filter(n=>n!==i),i].slice(-2);A.toast(tx(`${compare.length} اثر برای مقایسه انتخاب شد.`,`${compare.length} project(s) selected for comparison.`));if(compare.length===2)openNext(2);return;}
 if(el.dataset.paletteGo!==undefined){A.close();A.go(Number(el.dataset.paletteGo));return;}
 switch(el.dataset.nextAction){
 case'clearSaved':saved=[];persist();openNext(0);break;
 case'printPDF':printPresentation();break;
 case'offline':offline();break;
 case'install':requestInstall();break;
 }
}
