(function(){
"use strict";
var canvas=document.getElementById('agentCanvas');
if(!canvas||typeof THREE==='undefined')return;
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var BLUE=0x2f5bff,CREAM=0xf4f6ff,INK=0x130f33,VIOLET=0x9333ea;
var seed=987654321;
function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
var renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});}catch(e){return;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if('outputEncoding' in renderer)renderer.outputEncoding=THREE.sRGBEncoding;
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(34,1,0.1,100);
scene.add(new THREE.HemisphereLight(0xf4f6ff,0x39512e,0.95));
var sun=new THREE.DirectionalLight(0xffffff,1.55);
sun.position.set(-4,8,7);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-2;
scene.add(sun);
var rim=new THREE.DirectionalLight(0xc8ff1e,0.55);rim.position.set(7,4,-5);scene.add(rim);
var fig=new THREE.Group();scene.add(fig);
function segDist(px,py,pz,a,b){
 var abx=b[0]-a[0],aby=b[1]-a[1],abz=b[2]-a[2];
 var t=Math.max(0,Math.min(1,((px-a[0])*abx+(py-a[1])*aby+(pz-a[2])*abz)/(abx*abx+aby*aby+abz*abz)));
 var dx=px-(a[0]+abx*t),dy=py-(a[1]+aby*t),dz=pz-(a[2]+abz*t);
 return{d:Math.sqrt(dx*dx+dy*dy+dz*dz),t:t};
}
function inside(x,y,z){
 if(Math.abs(Math.abs(x)-0.34)<0.20&&y<0.20&&z>-0.28&&z<0.42)return true;
 var s,r,dx,dy,dz;
 for(var i=0;i<2;i++){s=i?-1:1;
  r=segDist(x,y,z,[s*0.34,0.16,0],[s*0.36,0.98,0.02]);if(r.d<0.19+0.03*r.t)return true;
  r=segDist(x,y,z,[s*0.36,0.95,0.02],[s*0.33,1.78,0]);if(r.d<0.24-0.02*r.t)return true;}
 if(y>1.66&&y<2.08&&Math.abs(x)<0.50-(y-1.66)*0.10&&Math.abs(z)<0.30)return true;
 if(y>=2.02&&y<3.22){var t=(y-2.02)/1.20;var hw=0.46+0.24*Math.sin(Math.min(1,t*1.15)*Math.PI*0.62);var hd=0.27+0.07*Math.sin(t*Math.PI);if(Math.abs(x)<hw&&Math.abs(z)<hd)return true;}
 for(var j=0;j<2;j++){s=j?-1:1;dx=x-s*0.74;dy=y-3.14;dz=z;if(dx*dx+dy*dy+dz*dz<0.27*0.27)return true;}
 r=segDist(x,y,z,[-0.78,3.10,0],[-1.04,2.42,0.06]);if(r.d<0.185-0.03*r.t)return true;
 r=segDist(x,y,z,[-1.04,2.42,0.06],[-0.94,1.80,0.20]);if(r.d<0.150-0.02*r.t)return true;
 r=segDist(x,y,z,[0.78,3.14,0],[1.20,3.80,0.05]);if(r.d<0.185-0.03*r.t)return true;
 r=segDist(x,y,z,[1.20,3.80,0.05],[1.10,4.48,0.18]);if(r.d<0.150-0.02*r.t)return true;
 dx=x+0.94;dy=y-1.70;dz=z-0.24;if(dx*dx+dy*dy+dz*dz<0.17*0.17)return true;
 dx=x-1.10;dy=y-4.56;dz=z-0.20;if(dx*dx+dy*dy+dz*dz<0.16*0.16)return true;
 r=segDist(x,y,z,[0,3.16,0],[0,3.48,0]);if(r.d<0.20)return true;
 if(y>3.40&&y<4.52){var cx=Math.abs(x),cz=Math.abs(z),cy=Math.abs(y-3.96);
  var qx=Math.max(cx-0.34,0),qy=Math.max(cy-0.40,0),qz=Math.max(cz-0.28,0);
  if(qx*qx+qy*qy+qz*qz<0.17*0.17)return true;}
 return false;
}
var palette=[0x1e1b4b,0x2e1065,0x4c1d95,0x5b21b6,0x6d28d9,0x7c3aed,0x2563eb,0x3b82f6,BLUE,0xe0e7ff,0x171233];
var weights=[.13,.14,.16,.15,.14,.10,.07,.04,.025,.03,.015];
function pick(){var v=rnd(),acc=0;for(var i=0;i<palette.length;i++){acc+=weights[i];if(v<acc)return palette[i];}return palette[4];}
var step=0.096,pts=[];
for(var y=step/2;y<4.62;y+=step)for(var x=-1.42;x<1.52;x+=step)for(var z=-0.55;z<0.58;z+=step){
 if(!inside(x,y,z))continue;
 if(y>3.56&&y<4.36&&Math.abs(x)<0.36&&z>0.30)continue;
 if(rnd()<0.028)continue;
 var ox=0;
 if(y>2.62&&y<2.80)ox=0.13;
 if(y>1.86&&y<1.98)ox=-0.10;
 if(y>3.86&&y<3.98&&x>0.30)ox=0.09;
 pts.push([x+ox,y,z+(rnd()<0.07?0.035:0)]);
}
for(var i2=0;i2<26;i2++){var a=rnd()*Math.PI*2,d=0.34+rnd()*0.55;pts.push([1.10+Math.cos(a)*d,4.55+Math.sin(a)*d*0.8,(rnd()-0.5)*0.5]);}
for(var i3=0;i3<20;i3++)pts.push([-0.95-rnd()*0.5,1.5+rnd()*0.9,(rnd()-0.5)*0.5]);
var cubeGeo=new THREE.BoxGeometry(step*0.92,step*0.92,step*0.92);
var inst=new THREE.InstancedMesh(cubeGeo,new THREE.MeshStandardMaterial({roughness:0.62,metalness:0.05}),pts.length);
var m4=new THREE.Matrix4(),col=new THREE.Color(),quat=new THREE.Quaternion(),scl=new THREE.Vector3(),scales=[];
pts.forEach(function(p,idx){
 var s=0.9+rnd()*0.18;scales.push(s);scl.set(s,s,s);
 m4.compose(new THREE.Vector3(p[0],p[1],p[2]),quat,scl);
 inst.setMatrixAt(idx,m4);
 col.setHex(rnd()<0.022?VIOLET:pick());inst.setColorAt(idx,col);
});
inst.castShadow=true;inst.receiveShadow=true;fig.add(inst);
function fingers(cx,cy,cz,dir){
 for(var f=0;f<4;f++)for(var j=0;j<3;j++){
  var m=new THREE.Mesh(cubeGeo,new THREE.MeshStandardMaterial({color:pick(),roughness:.6}));
  m.position.set(cx+(f-1.5)*0.085,cy+dir*j*0.085,cz+j*0.02);m.castShadow=true;fig.add(m);
 }
}
fingers(-0.94,1.56,0.30,-1);fingers(1.10,4.66,0.26,1);
var plate=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.82,0.10),
 new THREE.MeshStandardMaterial({color:CREAM,roughness:0.45,emissive:0xf7f2df,emissiveIntensity:0.38}));
plate.position.set(0,3.96,0.42);plate.castShadow=true;fig.add(plate);
function bar(w,h,dep,color,x,y,z,emissive){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dep),
  new THREE.MeshStandardMaterial({color:color,roughness:.4,emissive:emissive?color:0x000000,emissiveIntensity:emissive?0.9:0}));
 m.position.set(x,y,z);fig.add(m);return m;
}
[-1,1].forEach(function(s){
 bar(0.24,0.045,0.03,INK,s*0.19,4.20,0.49,false);
 bar(0.20,0.10,0.03,BLUE,s*0.19,4.06,0.49,true);
 bar(0.055,0.10,0.035,INK,s*0.19,4.06,0.50,false);
});
var mouthPts=[[-0.24,3.76],[-0.12,3.76],[-0.05,3.88],[0.03,3.68],[0.10,3.76],[0.24,3.76]]
 .map(function(p){return new THREE.Vector3(p[0],p[1],0.50);});
fig.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mouthPts,false,'catmullrom',0.05),64,0.022,8),
 new THREE.MeshStandardMaterial({color:VIOLET,roughness:.4,emissive:VIOLET,emissiveIntensity:.35})));
var coreRing=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.045,14,40),new THREE.MeshStandardMaterial({color:INK,roughness:.35}));
coreRing.position.set(0,2.78,0.38);fig.add(coreRing);
var core=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.09,36),
 new THREE.MeshStandardMaterial({color:BLUE,emissive:BLUE,emissiveIntensity:0.85,roughness:.3}));
core.rotation.x=Math.PI/2;core.position.set(0,2.78,0.38);fig.add(core);
var coreDot=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.11,24),new THREE.MeshStandardMaterial({color:INK,roughness:.35}));
coreDot.rotation.x=Math.PI/2;coreDot.position.set(0,2.78,0.40);fig.add(coreDot);
bar(0.62,0.045,0.05,VIOLET,-0.72,3.02,0.34,true);
bar(0.72,0.045,0.05,VIOLET,0.66,2.20,0.34,true);
bar(0.44,0.045,0.05,BLUE,-0.98,2.06,0.30,true);
var orb=new THREE.Mesh(new THREE.SphereGeometry(0.21,40,28),
 new THREE.MeshStandardMaterial({color:BLUE,emissive:BLUE,emissiveIntensity:1.15,roughness:.25}));
orb.position.set(1.10,4.94,0.22);fig.add(orb);
var orbLight=new THREE.PointLight(BLUE,1.1,3.2);orbLight.position.copy(orb.position);fig.add(orbLight);
var ring=new THREE.Mesh(new THREE.TorusGeometry(0.40,0.016,10,64),new THREE.MeshStandardMaterial({color:0x4c1d95,roughness:.4}));
ring.position.copy(orb.position);ring.rotation.x=1.05;ring.rotation.y=0.5;fig.add(ring);
var ground=new THREE.Mesh(new THREE.CircleGeometry(2.1,48),new THREE.ShadowMaterial({opacity:0.20}));
ground.rotation.x=-Math.PI/2;ground.position.y=0.001;ground.receiveShadow=true;scene.add(ground);
fig.rotation.y=-0.30;
var targetRotY=-0.30,targetRotX=0,visible=true,glitchUntil=0,nextGlitch=performance.now()+2600,glitchOn=false;
function setGlitch(on,strength){
 if(on===glitchOn&&!on)return;glitchOn=on;
 pts.forEach(function(p,idx){
  var ox=0;
  if(on){if(p[1]>2.55&&p[1]<2.85)ox=0.16*strength;else if(p[1]>3.80&&p[1]<4.05)ox=-0.12*strength;else if(p[1]>1.80&&p[1]<2.02)ox=0.10*strength;}
  var s=scales[idx];scl.set(s,s,s);
  m4.compose(new THREE.Vector3(p[0]+ox,p[1],p[2]),quat,scl);
  inst.setMatrixAt(idx,m4);
 });
 inst.instanceMatrix.needsUpdate=true;
}
canvas.addEventListener('pointermove',function(ev){
 var r=canvas.getBoundingClientRect();
 var nx=((ev.clientX-r.left)/r.width-0.5)*2,ny=((ev.clientY-r.top)/r.height-0.5)*2;
 targetRotY=-0.30+nx*0.45;targetRotX=ny*0.10;
});
canvas.addEventListener('pointerdown',function(){
 glitchUntil=performance.now()+420;setGlitch(true,1.6);
 orb.material.emissiveIntensity=2.4;
 var tag=document.getElementById('stageTag');
 if(tag){tag.textContent='Signal spike · Agent awake';setTimeout(function(){tag.textContent='Touch agent · Signal held';},1400);}
});
function resize(){
 var w=canvas.clientWidth||600,h=canvas.clientHeight||520;
 renderer.setSize(w,h,false);
 camera.aspect=w/h;
 var dist=w<h?11.5:9.6;
 camera.position.set(0,2.95,dist);camera.lookAt(0,2.42,0);
 camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);resize();
if('IntersectionObserver' in window){
 new IntersectionObserver(function(es){visible=es[0].isIntersecting;},{threshold:.05}).observe(canvas);
}
var start=performance.now(),last=0;
function frame(now){
 requestAnimationFrame(frame);
 if(!visible)return;
 if(now-last<33)return;last=now;
 var t=(now-start)/1000;
 if(!reduced){
  fig.rotation.y+=(targetRotY+Math.sin(t*0.7)*0.07-fig.rotation.y)*0.06;
  fig.rotation.x+=(targetRotX-fig.rotation.x)*0.06;
  fig.position.y=Math.sin(t*1.6)*0.045;
  fig.scale.y=1+Math.sin(t*1.6)*0.008;
  ring.rotation.z=t*1.4;ring.rotation.x=1.05+Math.sin(t*0.9)*0.25;
  orb.position.y=4.94+Math.sin(t*2.1)*0.05;
  orbLight.position.copy(orb.position);
  orb.material.emissiveIntensity=1.15+Math.sin(t*2.6)*0.3;
  core.material.emissiveIntensity=0.85+Math.sin(t*2.2)*0.25;
  if(now>nextGlitch){glitchUntil=now+200;nextGlitch=now+2400+Math.random()*2200;setGlitch(true,1);}
  if(glitchOn&&now>glitchUntil)setGlitch(false,0);
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(frame);
canvas.classList.add('ready');
var fb=document.querySelector('.hero-fallback');
if(fb)fb.style.display='none';
})();
