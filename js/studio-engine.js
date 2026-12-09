import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
// Authored studio models. Local GLB files; no runtime CDN or model service.
export async function createStudio(canvas,options={}){
 const kind=options.kind||'model',renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.xr.enabled=kind==='xr';
 const scene=new THREE.Scene();scene.background=new THREE.Color('#10151b');scene.fog=new THREE.Fog('#10151b',30,110);
 const camera=new THREE.PerspectiveCamera(kind==='drive'?48:40,1,.05,200);camera.position.set(kind==='drive'?0:4,kind==='drive'?12:3,kind==='drive'?27:-5);
 const resources=new Set(),listeners=[],keys=new Set(),clock=new THREE.Clock();let disposed=false,explosion=0,yaw=0,speed=0,near=null,lastFrame=0,controls,driveOverride=null;
 const listen=(el,type,fn,settings)=>{el.addEventListener(type,fn,settings);listeners.push(()=>el.removeEventListener(type,fn,settings));};
 const geo=g=>{resources.add(g);return g;},mat=m=>{resources.add(m);return m;};
 function box(w,h,d,color,x,y,z,roughness=.6){const mesh=new THREE.Mesh(geo(new THREE.BoxGeometry(w,h,d)),mat(new THREE.MeshStandardMaterial({color,roughness,metalness:.25})));mesh.position.set(x,y,z);scene.add(mesh);return mesh;}
 scene.add(new THREE.HemisphereLight('#d0e3ed','#17171c',2.5));const key=new THREE.DirectionalLight('#ffdfb7',4.5);key.position.set(-4,8,4);scene.add(key);const fill=new THREE.DirectionalLight('#9dbcd7',3);fill.position.set(6,4,-6);scene.add(fill);
 // A locally generated soft-box environment gives real metal reflections without an HDR download.
 const room=new THREE.Scene();room.background=new THREE.Color('#3b444f');for(const [x,y,z,sx,sy,sz,color] of [[-6,3,0,.05,6,8,'#d3d5d2'],[5,4,-4,.05,7,5,'#a2b7d1'],[0,7,0,7,.05,5,'#b8ad9d']]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color}));m.position.set(x,y,z);room.add(m);}const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(room,.12);scene.environment=env.texture;resources.add(env);pmrem.dispose();room.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 const ground=new THREE.Mesh(geo(new THREE.PlaneGeometry(180,180)),mat(new THREE.MeshStandardMaterial({color:'#131a20',roughness:.42,metalness:.35})));ground.rotation.x=-Math.PI/2;ground.position.y=-.07;scene.add(ground);
 let model;
 try{model=(await new GLTFLoader().loadAsync(new URL('../assets/'+(kind==='drive'?'noir-touring-concept.glb':'noir-studio-console.glb'),import.meta.url).href)).scene;}catch(error){renderer.dispose();for(const r of resources)r.dispose?.();throw error;}
 scene.add(model);model.traverse(o=>{if(o.isMesh){resources.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])resources.add(m);}});
 const bases=[];
 if(kind!=='drive'){
  model.position.y=1.08;const platform=box(3.25,.18,2.05,'#2c3036',0,.85,0,.26);const rim=box(3.45,.035,2.25,'#74695d',0,.75,0,.23);
  model.traverse(o=>{if(o.isMesh){const center=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());center.sub(new THREE.Vector3(0,1.25,0));if(center.length()<.01)center.set(0,1,0);center.normalize();bases.push({object:o,position:o.position.clone(),direction:center});}});
  controls=new OrbitControls(camera,canvas);controls.target.set(0,1.1,0);controls.minDistance=2.6;controls.maxDistance=10;controls.maxPolarAngle=Math.PI*.48;controls.enableDamping=true;controls.dampingFactor=.08;controls.update();
  if(kind==='xr'){
   scene.fog=new THREE.Fog('#10151b',12,35);box(12,4,.15,'#222933',0,2,-4);box(.15,4,9,'#19232e',-6,2,0);box(.15,4,9,'#19232e',6,2,0);
   const loader=new THREE.TextureLoader();for(let i=0;i<3;i++){const texture=loader.load(new URL('../assets/'+['nima','alireza','matin'][i]+'-avatar.jpg',import.meta.url).href);texture.colorSpace=THREE.SRGBColorSpace;resources.add(texture);const portrait=new THREE.Mesh(geo(new THREE.PlaneGeometry(1.7,1.7)),mat(new THREE.MeshBasicMaterial({map:texture})));portrait.position.set((i-1)*2.9,2.1,-3.90);scene.add(portrait);}
   camera.position.set(0,1.65,5.5);controls.target.set(0,1.3,0);controls.update();
  }
 }
 const buildings=[],stations=[];
 if(kind==='drive'){
  model.position.set(0,0,21);
  const facadeCanvas=document.createElement('canvas');facadeCanvas.width=256;facadeCanvas.height=512;const fc=facadeCanvas.getContext('2d');fc.fillStyle='#111b25';fc.fillRect(0,0,256,512);
  for(let row=0;row<20;row++)for(let col=0;col<8;col++){const on=(row*13+col*17)%11>7;fc.fillStyle=on?((row+col)%3===0?'#a49a80':'#617d91'):'#192a37';fc.fillRect(col*32+9,row*25+6,14,14);fc.fillStyle='#0d1620';fc.fillRect(col*32+15,row*25+6,2,14);fc.fillRect(col*32+9,row*25+18,14,2);}
  const facadeTexture=new THREE.CanvasTexture(facadeCanvas);facadeTexture.colorSpace=THREE.SRGBColorSpace;facadeTexture.wrapS=facadeTexture.wrapT=THREE.RepeatWrapping;resources.add(facadeTexture);const facadeMaterial=mat(new THREE.MeshStandardMaterial({map:facadeTexture,color:'#8896a8',roughness:.44,metalness:.35})),roofMaterial=mat(new THREE.MeshStandardMaterial({color:'#202a34',roughness:.65,metalness:.2}));
  for(const x of [-6.3,6.3]){box(.18,.16,90,'#555651',x,.035,0,.82);for(let z=-35;z<=35;z+=14){box(.065,4,.065,'#3c4147',x,2,z,.3);box(.85,.05,.09,'#6b7072',x+Math.sign(-x)*.4,4,z,.4);box(.5,.022,.10,'#c5baa5',x+Math.sign(-x)*.45,3.96,z,.3);}}
  const asphalt=box(12,.025,94,'#151b22',0,-.025,0,.68);box(94,.027,12,'#151b22',0,-.022,0,.68);
  for(let j=-5;j<=5;j++){box(.10,.018,2.5,'#b9b1a2',0,.002,j*7);box(2.5,.018,.10,'#b9b1a2',j*7,.004,0);}
  for(const x of [-14,14,-30,30])for(const z of [-30,-14,14,30]){const h=5+((Math.abs(x*3+z*7))%15);const m=box(10,h,10,'#202a34',x,h/2,z,.48);m.material=[facadeMaterial,facadeMaterial,roofMaterial,roofMaterial,facadeMaterial,facadeMaterial];buildings.push({x,z,half:5});for(let k=1;k<h;k+=3){box(10.03,.035,10.03,k%3?'#596777':'#b6a38c',x,k,z,.6);}}
  const positions=[[0,29,0],[7,20,1],[-7,5,2],[7,-14,3],[-7,-29,4],[24,7,5],[-22,-7,6],[0,-38,7]];
  for(const [x,z,chapter] of positions){const marker=new THREE.Mesh(geo(new THREE.CylinderGeometry(.65,.65,.09,40)),mat(new THREE.MeshStandardMaterial({color:chapter%2?'#9a8170':'#8babb8',emissive:chapter%2?'#423026':'#253b49',emissiveIntensity:.7,metalness:.6,roughness:.35})));marker.position.set(x,.04,z);scene.add(marker);stations.push({x,z,chapter});}
  listen(canvas,'keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&near)options.onEnter?.(near.chapter);}});listen(canvas,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(canvas,'blur',()=>keys.clear());
 }
 function resize(){if(disposed)return;const rect=canvas.getBoundingClientRect(),w=Math.max(1,Math.floor(rect.width)),h=Math.max(1,Math.floor(rect.height));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 function frame(){if(disposed||document.hidden)return;const now=performance.now();if(!renderer.xr.isPresenting&&now-lastFrame<1000/30)return;lastFrame=now;const dt=Math.min(clock.getDelta(),.035),frozen=kind==='drive'&&driveOverride!==null?!driveOverride:(options.state?.().frozen||matchMedia('(prefers-reduced-motion:reduce)').matches);
  if(kind==='drive'){
   if(!frozen){const forward=keys.has('w')||keys.has('arrowup')||keys.has('forward'),back=keys.has('s')||keys.has('arrowdown')||keys.has('brake');speed+=(forward?8:back?-12:0)*dt;speed*=Math.exp(-((forward||back)?0.4:1.5)*dt);speed=Math.max(-5,Math.min(14,speed));const steer=(keys.has('a')||keys.has('arrowleft')||keys.has('left')?1:0)-(keys.has('d')||keys.has('arrowright')||keys.has('right')?1:0);yaw+=steer*dt*speed*.115;
    const next=model.position.clone();next.x-=Math.sin(yaw)*speed*dt;next.z-=Math.cos(yaw)*speed*dt;const collision=Math.abs(next.x)>44||Math.abs(next.z)>44||buildings.some(b=>Math.abs(next.x-b.x)<b.half+1.2&&Math.abs(next.z-b.z)<b.half+1.7);if(!collision)model.position.copy(next);else speed=-speed*.18;model.rotation.y=yaw;
   }
   const desired=model.position.clone().add(new THREE.Vector3(Math.sin(yaw)*12,7,Math.cos(yaw)*15));camera.position.lerp(desired,frozen?1:Math.min(1,dt*4));camera.lookAt(model.position.clone().add(new THREE.Vector3(0,.6,-2)));let best=null;for(const s of stations){const d=Math.hypot(model.position.x-s.x,model.position.z-s.z);if(!best||d<best.distance)best={...s,distance:d};}near=best&&best.distance<6?best:null;options.onNear?.(near,best,Math.abs(speed));
  }else{for(const b of bases)b.object.position.copy(b.position).addScaledVector(b.direction,explosion);controls.enabled=!renderer.xr.isPresenting;controls.update();}
  renderer.render(scene,camera);
 }
 renderer.setAnimationLoop(frame);canvas.dataset.engineReady='true';
 let lost=false;listen(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;renderer.setAnimationLoop(null);options.onStatus?.('context-lost');});
 return {allowDrive(value){driveOverride=!!value;if(!value){speed=0;keys.clear();}},setExposure(value){renderer.toneMappingExposure=Math.max(.5,Math.min(2,Number(value)));},setExplosion(value){explosion=Math.max(0,Math.min(1,Number(value)));},reset(){if(kind==='drive'){model.position.set(0,0,21);yaw=speed=0;keys.clear();}else{explosion=0;camera.position.set(4,3,-5);controls.target.set(0,1.1,0);controls.update();}},input(key,down){if(down)keys.add(key);else keys.delete(key);},async enterXR(){if(!navigator.xr)throw new Error('xr-unavailable');const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});renderer.xr.setReferenceSpaceType('local-floor');await renderer.xr.setSession(session);},dispose(){if(disposed)return;disposed=true;renderer.setAnimationLoop(null);const session=renderer.xr.getSession();session?.end().catch(()=>{});observer.disconnect();listeners.forEach(fn=>fn());controls?.dispose();for(const r of resources)r.dispose?.();scene.clear();renderer.dispose();delete canvas.dataset.engineReady;}};
}
