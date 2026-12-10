const CACHE='vice-noir-fast22';const FILES=["./", "./assets/alireza-avatar.jpg", "./assets/alireza-qr.png", "./assets/alireza-tall.jpg", "./assets/alireza-wide.jpg", "./assets/alireza.vcf", "./assets/cinematic-cockpit.jpg", "./assets/city-ambience.wav", "./assets/city-legends-tall.jpg", "./assets/city-legends-wide.jpg", "./assets/crew-en.pdf", "./assets/crew-fa.pdf", "./assets/deco.woff", "./assets/gangsters-city-share.jpg", "./assets/gta-songs-60.mp3", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/matin-avatar.jpg", "./assets/matin-qr.png", "./assets/matin-tall.jpg", "./assets/matin-wide.jpg", "./assets/matin.vcf", "./assets/narration.json", "./assets/nima-avatar.jpg", "./assets/nima-qr.png", "./assets/nima-tall.jpg", "./assets/nima-wide.jpg", "./assets/nima.vcf", "./assets/noir-studio-console.glb", "./assets/noir-touring-concept.glb", "./assets/odyssey-after.jpg", "./assets/odyssey-before.jpg", "./assets/odyssey-city.jpg", "./assets/odyssey-lab.jpg", "./assets/odyssey-worlds.jpg", "./assets/police-alireza.mp3", "./assets/police-matin.mp3", "./assets/police-nima.mp3", "./assets/police-siren.mp3", "./assets/project-secauto.jpg", "./assets/project-termux.jpg", "./assets/repo-00.jpg", "./assets/repo-01.jpg", "./assets/repo-02.jpg", "./assets/repo-03.jpg", "./assets/repo-04.jpg", "./assets/repo-05.jpg", "./assets/repo-06.jpg", "./assets/repo-07.jpg", "./assets/repo-08.jpg", "./assets/repo-09.jpg", "./assets/repo-10.jpg", "./assets/repo-11.jpg", "./assets/repo-12.jpg", "./assets/repo-13.jpg", "./assets/repo-14.jpg", "./assets/repo-15.jpg", "./assets/repo-16.jpg", "./assets/repo-17.jpg", "./assets/repo-18.jpg", "./assets/repo-19.jpg", "./assets/repo-20.jpg", "./assets/repo-21.jpg", "./assets/repo-22.jpg", "./assets/repo-23.jpg", "./assets/repo-refresh.json", "./assets/site-intro-v3-en.vtt", "./assets/site-intro-v3-fa.vtt", "./assets/site-intro-v3-poster.jpg", "./assets/site-intro-v3.mp4", "./assets/team-tall.jpg", "./assets/team-wide.jpg", "./assets/tour-en.mp3", "./assets/tour-fa.mp3", "./assets/vazirmatn.woff2", "./css/city.css", "./css/dispatch.css", "./css/editorial.css", "./css/film.css", "./css/noir.css", "./css/release.css", "./css/site.css", "./css/style.css", "./css/workspace.css", "./deployment.json", "./index.html", "./js/advanced.js", "./js/app.js", "./js/choreography.js", "./js/data.js", "./js/deployment.js", "./js/dispatch.js", "./js/editorial.js", "./js/experience.js", "./js/facts.js", "./js/intro-video.js", "./js/next-edition.js", "./js/orbit.js", "./js/pwa.js", "./js/repos.js", "./js/shader-engine.js", "./js/studio-engine.js", "./js/world.js", "./manifest.webmanifest", "./projects/project-0.html", "./projects/project-1.html", "./projects/project-10.html", "./projects/project-11.html", "./projects/project-12.html", "./projects/project-13.html", "./projects/project-14.html", "./projects/project-15.html", "./projects/project-16.html", "./projects/project-17.html", "./projects/project-18.html", "./projects/project-19.html", "./projects/project-2.html", "./projects/project-20.html", "./projects/project-21.html", "./projects/project-22.html", "./projects/project-23.html", "./projects/project-24.html", "./projects/project-25.html", "./projects/project-26.html", "./projects/project-27.html", "./projects/project-3.html", "./projects/project-4.html", "./projects/project-5.html", "./projects/project-6.html", "./projects/project-7.html", "./projects/project-8.html", "./projects/project-9.html", "./vendor/BufferGeometryUtils.js", "./vendor/GLTFLoader.js", "./vendor/OrbitControls.js", "./vendor/THREE-LICENSE.txt", "./vendor/three.module.js"];
const VERSION='release22';
const CORE=FILES.filter(path=>path==='./'||path==='./index.html'||path==='./manifest.webmanifest'||path==='./css/site.css'||(/^\.\/js\//.test(path)&&!/(world|shader-engine|studio-engine)\.js$/.test(path))||/\/assets\/(vazirmatn\.woff2|deco\.woff|icon-192\.png|icon-512\.png)$/.test(path));
function keyFor(input){const u=new URL(typeof input==='string'?input:input.url,self.registration.scope);if(u.searchParams.get('v')===VERSION)u.searchParams.delete('v');return u.href;}
async function cacheFiles(paths,port){
 const cache=await caches.open(CACHE);let next=0,done=0;
 await Promise.all(Array.from({length:3},async()=>{while(next<paths.length){const path=paths[next++];const key=keyFor(path);if(!await cache.match(key)){const versioned=/^\.\/(js|css)\//.test(path)?path+'?v='+VERSION:path;const response=await fetch(versioned);if(!response.ok||response.status!==200)throw Error('offline-file');await cache.put(key,response);}done++;port?.postMessage({type:'progress',done,total:paths.length});}}));
}
self.addEventListener('install',event=>event.waitUntil(cacheFiles(CORE).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('vice-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type!=='PREPARE_OFFLINE')return;const port=event.ports[0];event.waitUntil(cacheFiles(FILES,port).then(()=>port?.postMessage({type:'complete'})).catch(()=>port?.postMessage({type:'error'})));});
async function ranged(request){
 const store=await caches.open(CACHE),cached=await store.match(keyFor(request));if(!cached)return fetch(request);
 const blob=await cached.blob(),size=blob.size,m=/^bytes=([0-9]*)-([0-9]*)$/.exec(request.headers.get('range')||'');
 if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=Math.min(size-1,m[1]&&m[2]?Number(m[2]):size-1);
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':cached.headers.get('Content-Type')||'application/octet-stream','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(event.request.headers.has('range')){event.respondWith(ranged(event.request));return;}
 // Static resources are immutable within this worker version. Returning their
 // cached bytes avoids re-downloading the same images/fonts/scripts on every visit.
 const navigation=event.request.mode==='navigate',key=keyFor(event.request);
 const task=(async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(key);
  if(hit&&!navigation)return {response:hit};
  const network=fetch(event.request).then(response=>{
   const write=response.status===200?cache.put(key,response.clone()).catch(()=>{}):Promise.resolve();
   return {response,write};
  });
  if(navigation&&hit){
   // Keep checking HTML online, but do not strand a returning visitor on a weak link.
   return {response:await Promise.race([network.then(x=>x.response).catch(()=>hit),new Promise(resolve=>setTimeout(()=>resolve(hit),2200))]),write:network.then(x=>x.write).catch(()=>{})};
  }
  try{return await network;}catch{
   if(hit)return {response:hit};
   if(navigation){const shell=await cache.match(new URL('./index.html',self.registration.scope).href);if(shell)return {response:shell};}
   return {response:Response.error()};
  }
 })();
 event.respondWith(task.then(result=>result.response));
 event.waitUntil(task.then(result=>result.write).catch(()=>{}));
});
