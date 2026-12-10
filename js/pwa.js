// Progressive installation: register a small app shell automatically. Large media
// is downloaded only when the visitor explicitly requests offline preparation.
let api=null,deferredInstall=null,registration=null,registering=null,offerTimer=0,offerDismissed=false;
const fa=()=>document.documentElement.lang==='fa';
const tx=(a,b)=>fa()?a:b;
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstall=event;document.body.dataset.installState='ready';if(api)scheduleOffer(600);});
addEventListener('appinstalled',()=>{deferredInstall=null;hideOffer();document.body.dataset.installState='installed';api?.toast(tx('برنامه نصب شد. از آیکن صفحهٔ اصلی بازش کن.','App installed. Open it from your home screen.'));});
const mobile=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&matchMedia('(max-width:1100px)').matches);
function hideOffer(){clearTimeout(offerTimer);document.querySelector('#autoInstallOffer')?.remove();document.body.classList.remove('install-offer-visible');}
function deferOffer(days){offerDismissed=true;try{localStorage.setItem('crew-install-later',String(Date.now()+days*86400000));}catch{}hideOffer();}
function offerCopy(box){box.innerHTML=`<span class="auto-install-icon" aria-hidden="true">↓</span><div><strong>${tx('روی گوشی نصب شود؟','Install on your phone?')}</strong><p>${tx('از صفحهٔ اصلی، تمام‌صفحه و بدون نوار مرورگر بازش کن.','Open from your home screen without the browser toolbar.')}</p><div class="auto-install-actions"><button type="button" data-offer-yes>${tx('بله، نصب کن','Yes, install')}</button><button type="button" data-offer-no>${tx('فعلاً نه','Not now')}</button></div></div>`;box.dir=fa()?'rtl':'ltr';}
function scheduleOffer(delay=2800){
 clearTimeout(offerTimer);offerTimer=setTimeout(()=>{
  let later=false;try{later=Number(localStorage.getItem('crew-install-later'))>Date.now();}catch{}
  if(!api||!mobile()||standalone()||offerDismissed||later||document.hidden||document.body.dataset.installState==='installed')return;
  let box=document.querySelector('#autoInstallOffer');if(box)return;
  box=document.createElement('aside');box.id='autoInstallOffer';box.className='auto-install';box.setAttribute('role','region');box.setAttribute('aria-label',tx('پیشنهاد نصب برنامه','App installation suggestion'));offerCopy(box);
  box.addEventListener('click',e=>{if(e.target.closest('[data-offer-no]'))deferOffer(7);else if(e.target.closest('[data-offer-yes]')){deferOffer(1);requestInstall();}});
  document.body.append(box);document.body.classList.add('install-offer-visible');
 },delay);
}
async function register(){
 if(registration)return registration;if(registering)return registering;
 if(!('serviceWorker' in navigator)||!isSecureContext)throw new Error('sw-unavailable');
 registering=navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).pathname,updateViaCache:'none'}).then(reg=>{registration=reg;return reg;}).finally(()=>{registering=null;});
 return registering;
}
export function initPwa(a){
 api=a;scheduleOffer();document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleOffer(1500);});new MutationObserver(()=>{const box=document.querySelector('#autoInstallOffer');if(box)offerCopy(box);}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.body.dataset.installState=standalone()?'installed':(deferredInstall?'ready':'available');
 const boot=()=>register().catch(()=>{document.body.dataset.installState='manual';});
 if(document.readyState==='complete')boot();else addEventListener('load',boot,{once:true});
 document.addEventListener('click',e=>{if(e.target.closest('[data-pwa-install]')){e.preventDefault();requestInstall();}});
}
function help(){
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const embedded=/; wv\)|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
 const title=tx('نصب برنامه روی دستگاه','Install on your device');
 let body;
 if(standalone())body=tx('این سایت همین حالا در حالت برنامه باز است و نصب شده است.','This site is already open as an installed app.');
 else if(ios)body=tx('در Safari دکمهٔ اشتراک‌گذاری (Share) را بزن، سپس «افزودن به صفحهٔ اصلی» (Add to Home Screen) و در پایان Add را انتخاب کن. نمایش پنجرهٔ نصب اندروید در آیفون پشتیبانی نمی‌شود.','In Safari, tap Share, then Add to Home Screen and Add. The Android-style installation prompt is not available on iPhone.');
 else if(embedded)body=tx('لینک را در مرورگر اصلی گوشی، مثل Chrome، باز کن؛ مرورگر داخلی پیام‌رسان‌ها معمولاً نصب برنامه را ارائه نمی‌کند. بعد از منوی سه‌نقطه، «نصب برنامه» یا «افزودن به صفحهٔ اصلی» را بزن.','Open this link in the phone’s main browser, such as Chrome. In-app browsers often do not offer installation. Use the browser menu: Install app or Add to Home screen.');
 else body=tx('در مرورگر گوشی منوی سه‌نقطه را باز کن و «نصب برنامه» (Install app) یا «افزودن به صفحهٔ اصلی» (Add to Home screen) را بزن. در کامپیوتر آیکن نصب نوار آدرس را بررسی کن. اگر گزینه هنوز نیامده، صفحه را در مرورگر عادی و نه حالت ناشناس باز کن و کمی بعد دوباره امتحان کن؛ زمان نمایش پیشنهاد نصب را مرورگر تعیین می‌کند.','Open your browser menu and choose Install app or Add to Home screen. On desktop, look for the install icon in the address bar. If unavailable, use a regular browser tab rather than private mode and try again shortly. The browser decides when an installation prompt is eligible.');
 api?.open(`<span class="eyebrow">GANGSTERS CITY / APP</span><h2>${title}</h2><p class="studio-note install-guide">${body}</p><p class="studio-note">${tx('این یک برنامهٔ وب نصب‌شونده است؛ فایل APK جداگانه لازم ندارد.','This is an installable web app; no separate APK is required.')}</p>`);
}
export async function requestInstall(){
 hideOffer();
 if(standalone()){help();return;}
 const event=deferredInstall;
 if(event){deferredInstall=null;try{await event.prompt();const result=await event.userChoice;if(result?.outcome==='accepted')api?.toast(tx('درخواست نصب تأیید شد؛ نصب را در مرورگر کامل کن.','Installation accepted. Complete it in your browser.'));}catch{help();}}
 else help();
}
export async function prepareOffline(output){
 const say=text=>{if(output?.isConnected)output.textContent=text;};
 say(tx('در حال آماده‌سازی دسترسی آفلاین…','Preparing offline access…'));
 try{
  const reg=await register();
  const ready=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(new Error('activation-timeout')),25000))]);
  const worker=reg.active||ready.active;if(!worker)throw new Error('no-worker');
  await new Promise((resolve,reject)=>{
   const channel=new MessageChannel();let timer=setTimeout(()=>reject(new Error('cache-timeout')),45000);
   channel.port1.onmessage=e=>{
    clearTimeout(timer);const m=e.data;
    if(m.type==='progress'){say(tx(`آماده‌سازی آفلاین: ${m.done} از ${m.total} فایل`,`Preparing offline: ${m.done} / ${m.total} files`));timer=setTimeout(()=>reject(new Error('cache-timeout')),45000);}
    else if(m.type==='complete'){channel.port1.close();resolve();}
    else if(m.type==='error'){channel.port1.close();reject(new Error('cache-failed'));}
   };
   worker.postMessage({type:'PREPARE_OFFLINE'},[channel.port2]);
  });
  say(tx('همهٔ فایل‌های محلی، ویدیو و موسیقی برای استفادهٔ آفلاین آماده‌اند. لینک‌های بیرونی همچنان اینترنت می‌خواهند.','Local files, film and music are ready offline. External links still need internet.'));
 }catch{say(tx('آماده‌سازی کامل نشد. اتصال یا فضای خالی دستگاه را بررسی کن و دوباره بزن.','Preparation did not finish. Check your connection or free storage, then retry.'));}
}
