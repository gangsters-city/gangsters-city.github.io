import * as THREE from '../vendor/three.module.js';
/* Original lightweight continuous-camera scene. Inspired by the nested journey idea,
   not a copy of the heavy reference renderer. Each chapter occupies 64 world units. */
export async function createWorld(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,230);
 scene.fog=new THREE.FogExp2(0x171020,.010);
 const mobile=matchMedia('(max-width:760px)').matches;
 let dpr=Math.min(devicePixelRatio,mobile?1.15:1.4),disposed=false,time=0,slow=0,samples=0,elapsed=0,lastQuality=0,skip=false;
 const groups=[],resources=new Set(),moving=[],geos=new Map(),mats=new Map();
 const rand=(()=>{let a=2026;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296;};})();
 function track(o){resources.add(o);return o;}
 function geo(key,make){if(!geos.has(key))geos.set(key,track(make()));return geos.get(key);}
 function mat(color,opacity=1,add=false){const k=color+'/'+opacity+'/'+add;if(!mats.has(k))mats.set(k,track(new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,side:THREE.DoubleSide})));return mats.get(k);}
 function mesh(g,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
 const box=geo('box',()=>new THREE.BoxGeometry(1,1,1)),plane=geo('plane',()=>new THREE.PlaneGeometry(1,1)),ring=geo('ring',()=>new THREE.TorusGeometry(1,.013,5,80)),cylinder=geo('trunk',()=>new THREE.CylinderGeometry(.055,.12,1,5));
 const themes=[['#ff8daf','#ffd29d'],['#ffa6bf','#d2a3ff'],['#9ff2d2','#f091f5'],['#ff98bd','#f9c796'],['#91e9e0','#f69fca'],['#f6a2cb','#a0c9ff'],['#df94ff','#9bdbe7'],['#ff9ebb','#ffc89d']];
 const dummy=new THREE.Object3D();
 function city(group,color){
  const n=mobile?35:55,buildings=new THREE.InstancedMesh(box,mat('#271d35',.32),n),windows=new THREE.InstancedMesh(plane,mat(color,.36,true),n*3);
  for(let j=0;j<n;j++){
   const side=j%2?1:-1,x=side*(10+rand()*26),z=8-rand()*58,h=2+rand()*17,w=1.1+rand()*2.4;
   dummy.position.set(x,-5+h/2,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,1.7+rand()*3);dummy.updateMatrix();buildings.setMatrixAt(j,dummy.matrix);
   for(let k=0;k<3;k++){dummy.position.set(x+(k-1)*w*.24,-3+rand()*(h-1),z+2.1);dummy.scale.set(.07,.12+rand()*.8,1);dummy.updateMatrix();windows.setMatrixAt(j*3+k,dummy.matrix);}
  }
  group.add(buildings,windows);track(buildings);track(windows);
  const road=mesh(plane,mat('#1c1835',.4),group,0,-5,0);road.rotation.x=-Math.PI/2;road.scale.set(18,65,1);
  for(const x of [-8,8]){const line=mesh(box,mat(color,.35,true),group,x,-4.97,-5);line.scale.set(.035,.025,65);}
  for(let j=0;j<8;j++){const stripe=mesh(box,mat('#ffd8b1',.35,true),group,0,-4.95,20-j*8);stripe.scale.set(.06,.02,2.7);}
 }
 function palm(parent,x,z,h,color){
  const tree=new THREE.Group();tree.position.set(x,-5,z);tree.rotation.z=x>0?.075:-.075;parent.add(tree);
  const trunk=mesh(cylinder,mat('#25182e',.85),tree,0,h/2,0);trunk.scale.set(1,h,1);
  for(let j=0;j<7;j++){
   const a=j/7*Math.PI*2,frond=mesh(geo('leaf',()=>{const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(.6,1.6,.12,3.2);shape.quadraticCurveTo(-.65,1.7,0,0);return new THREE.ShapeGeometry(shape,4);}),mat(j%2?'#2c2138':color,j%2?.9:.22),tree,0,h,0);
   frond.rotation.set(Math.PI*.28,a,a);frond.scale.set(.8,1.2,1);frond.position.x=Math.cos(a)*.1;frond.position.z=Math.sin(a)*.1;
  }
 }
 function portal(parent,z,color,accent){
  const holder=new THREE.Group();holder.position.set(0,1.0,z);parent.add(holder);
  const base=mesh(ring,mat(color,.55,true),holder);base.scale.setScalar(8.6);
  const rim=mesh(ring,mat(accent,.18,true),holder,0,0,-.2);rim.scale.setScalar(9.05);rim.rotation.z=.5;
  const halo=mesh(geo('softRing',()=>new THREE.RingGeometry(.985,1.025,100)),mat(color,.08,true),holder);halo.scale.setScalar(8.6);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;const notch=mesh(box,mat(accent,.5,true),holder,Math.sin(a)*9.45,Math.cos(a)*9.45,0);notch.scale.set(.02,.18,.02);notch.rotation.z=-a;}
  moving.push({object:rim,speed:.055,kind:'rotate'});
  const diamond=mesh(geo('squarePortal',()=>new THREE.TorusGeometry(1,.008,4,4)),mat(accent,.28,true),holder,0,0,-1.6);diamond.scale.setScalar(10.1);diamond.rotation.z=Math.PI/4;moving.push({object:diamond,speed:-.032,kind:'rotate'});
  for(let j=0;j<3;j++){const echo=mesh(ring,mat(j%2?color:accent,.09,true),holder,0,0,-5-j*6);echo.scale.setScalar(8.2-j*.35);}
  for(let k=0;k<8;k++){const ang=k/8*Math.PI*2;const shard=mesh(geo('shard',()=>new THREE.OctahedronGeometry(.17)),mat(accent,.4,true),holder,Math.cos(ang)*10.5,Math.sin(ang)*10.5,2);shard.scale.set(1,2.5,1);moving.push({object:shard,speed:(k%2?-1:1)*.13,kind:'rotate'});}

 }
 function billboard(parent,image,x,y,z,width,height){
  const texture=track(new THREE.TextureLoader().load(new URL('../assets/'+image,import.meta.url).href));texture.colorSpace=THREE.SRGBColorSpace;
  const m=track(new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.62,side:THREE.DoubleSide}));
  const p=mesh(plane,m,parent,x,y,z);p.scale.set(width,height,1);p.rotation.y=-.12;
  const edges=track(new THREE.EdgesGeometry(new THREE.BoxGeometry(width+.16,height+.16,.07)));const frame=new THREE.LineSegments(edges,track(new THREE.LineBasicMaterial({color:'#ffb1cb',transparent:true,opacity:.4})));frame.position.copy(p.position);frame.rotation.copy(p.rotation);parent.add(frame);
 }
 function laptop(parent){
  const g=new THREE.Group();g.position.set(7,-.8,-4);g.rotation.y=-.22;parent.add(g);
  const base=mesh(box,mat('#232434',.95),g,0,-.7,0);base.scale.set(6,.15,4);
  const lid=mesh(box,mat('#35304a',.95),g,0,1.2,-1.8);lid.scale.set(6,3.8,.13);
  const c=document.createElement('canvas');c.width=512;c.height=320;const ctx=c.getContext('2d');ctx.fillStyle='#0b191c';ctx.fillRect(0,0,512,320);ctx.font='13px monospace';ctx.fillStyle='#ff99bb';ctx.fillText('ND / OFFLINE OPERATIONS',27,40);ctx.fillStyle='#a9edcc';['> initializing local model...','> loading creative arsenal','> no connection required','','[ SYSTEM READY ]'].forEach((line,i)=>ctx.fillText(line,27,90+i*27));ctx.font='bold 42px monospace';ctx.fillStyle='#d3f1df';ctx.fillText('BUILD DIFFERENT.',25,285);
  const texture=track(new THREE.CanvasTexture(c));texture.colorSpace=THREE.SRGBColorSpace;const screen=mesh(plane,track(new THREE.MeshBasicMaterial({map:texture})),g,0,1.2,-1.71);screen.scale.set(5.6,3.45,1);
  const under=mesh(plane,mat('#8fffd5',.12,true),g,0,-.8,0);under.rotation.x=-Math.PI/2;under.scale.set(8,6,1);
  moving.push({object:g,base:g.position.y,kind:'float',speed:.6});
 }
 for(let i=0;i<8;i++){
  const group=new THREE.Group();group.position.z=-i*64;scene.add(group);groups.push(group);const [color,accent]=themes[i];city(group,color);portal(group,-30,color,accent);
  const sun=mesh(geo('sun',()=>new THREE.CircleGeometry(1,48)),mat(accent,.2,true),group,9,7,-44);sun.scale.setScalar(i===0||i===7?5.3:3.5);
  for(let p=0;p<(mobile?4:6);p++)palm(group,(p%2?1:-1)*(9+rand()*9),14-p*11,7+rand()*4,color);
  if(i===4)laptop(group);
  if(i===1)billboard(group,'nima-avatar.jpg',9,2,-7,5.5,7);
  if(i===2)billboard(group,'alireza-avatar.jpg',9,2,-7,5.5,7);
  if(i===3)billboard(group,'matin-avatar.jpg',9,2,-7,5.5,7);
  if(i===5)for(let m=0;m<4;m++){const panel=mesh(plane,mat(m%2?color:accent,.13,true),group,(m-1.5)*4.4,1.5,-11);panel.scale.set(3.6,5.5,1);const border=mesh(ring,mat(color,.3,true),group,(m-1.5)*4.4,1.5,-10.9);border.scale.setScalar(1.1);}
  if(i===6){for(let r=0;r<4;r++){const o=mesh(ring,mat(r%2?color:accent,.25,true),group,8,2,-8-r*.5);o.scale.setScalar(2+r*.8);o.rotation.x=r*.24;moving.push({object:o,kind:'rotate',speed:(r%2?-1:1)*.06});}}
 }
 const n=mobile?350:850,pos=new Float32Array(n*3),col=new Float32Array(n*3),color=new THREE.Color();for(let j=0;j<n;j++){pos[j*3]=(rand()-.5)*90;pos[j*3+1]=rand()*38-5;pos[j*3+2]=30-rand()*540;color.set(j%3?'#ffb6d1':'#a0f0dc');col[j*3]=color.r;col[j*3+1]=color.g;col[j*3+2]=color.b;}
 const pg=track(new THREE.BufferGeometry());pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));const pm=track(new THREE.PointsMaterial({size:mobile?.07:.08,transparent:true,opacity:.6,vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending}));const stars=new THREE.Points(pg,pm);scene.add(stars);
 // Resolution is reduced only after sustained slow frames. Content never depends on WebGL.
 function resize(){if(disposed)return;renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();api.needsRender=true;}
 let contextLost=false;const onLost=e=>{e.preventDefault();contextLost=true;document.dispatchEvent(new CustomEvent('vice-context-lost'));};canvas.addEventListener('webglcontextlost',onLost);
 const api={needsRender:true,resize,render(progress,now,dt,frozen){if(disposed||contextLost)return;
  if(!frozen)time+=dt;
  const z=19-progress*64;camera.fov=58+Math.pow(Math.abs(progress-Math.round(progress))*2,3)*12;camera.updateProjectionMatrix();camera.position.set(Math.sin(progress*1.1)*.65,1.2+Math.sin(time*.12)*.1,z);camera.rotation.set(Math.sin(progress*.8)*.012,Math.sin(progress*.6)*.016,Math.sin(progress*.8)*.008);
  for(let i=0;i<groups.length;i++){const dz=camera.position.z-groups[i].position.z;groups[i].visible=dz>-73&&dz<140;}
  if(!frozen)for(const obj of moving){if(!obj.object.parent?.visible)continue;if(obj.kind==='rotate')obj.object.rotation.z=time*obj.speed;else obj.object.position.y=obj.base+Math.sin(time*obj.speed)*.15;}
  stars.position.y=Math.sin(time*.08)*.2;renderer.render(scene,camera);
  if(dt>0&&dt<.2){samples++;elapsed+=dt;if(dt>.031)slow++;if(samples>=160&&now-lastQuality>8){if(slow/samples>.55&&dpr>.66){dpr=Math.max(.65,dpr*.8);resize();lastQuality=now;}samples=0;slow=0;elapsed=0;}}
 },dispose(){if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',onLost);for(const r of resources){if(r.isInstancedMesh)r.dispose();else r.dispose?.();}renderer.dispose();scene.clear();}};
 resize();return api;
}