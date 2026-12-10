// Siren dynamics are rendered from this exact track's bass. Only clock alignment
// runs here: no MediaElementSource routing or per-frame volume changes on iOS.
export function initSoundtrackSync(music,siren){
 function align(force=false){
  if(music.paused||siren.paused||document.hidden||!Number.isFinite(siren.duration)||siren.duration<=0)return;
  const at=music.currentTime%siren.duration;const delta=Math.abs(siren.currentTime-at);
  if(force||Math.min(delta,Math.abs(siren.duration-delta))>.2){try{siren.currentTime=at;}catch{}}
 }
 for(const event of ['play','seeked'])music.addEventListener(event,()=>align(true));
 music.addEventListener('timeupdate',()=>align());
 for(const event of ['playing','loadedmetadata'])siren.addEventListener(event,()=>align());
}
