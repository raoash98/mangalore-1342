'use strict';
(function(){
 const $=name=>document.getElementById(name),canvas=$('world'),flat=$('flat'),scene=$('scene'),dialog=$('guide');
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),min=Math.min,pi=Math.PI,TAU=pi*2;
 let timer,turn=0,dirty=true;
 function message(s='',time=3400){
  clearTimeout(timer);$('notice').textContent=s;$('notice').hidden=!s;
  if(s&&time)timer=setTimeout(()=>message(),time)
 }
 if(!window.islands||!window.stops){message('The waterfront could not be loaded. Refresh this page to try again.',0);return}
 const audio=soundscape(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let gl=null,engine=null,walk=null,here=0,walking=false,wanted=false,ready=false,unavailable=false;
 let currentImage=null,pixels=null,wasMoving=false,source=null,photoRequest=0;
 const keys=new Set(),images=[],pad=[0,0],pointers=new Map();
 const p=islands[0].slice(1,4);
 let yaw=islands[0][4],pitch=islands[0][5],zoom=1,last=0,previousAudio=-1;
 let dx=0,dy=0,stride=0,effort=0,accum=0,eyeBase=p[2],scaleFactor=1,slow=0,disableAt=0;
 const viewAngle=()=>clamp((innerWidth/innerHeight<.94?1.144:.86)*zoom,.44,1.38);
 const labels=[...islands].map((v,i)=>{
  const b=document.createElement('button'),pic=document.createElement('img');
  pic.src=thumbs[i];pic.alt='';b.title=v[0]+' · 360° ('+(i+1)+')';
  b.append(pic,document.createTextNode(v[0]));b.onclick=()=>go(i);
  $('points').append(b);return b
 });
 const man=$('switch').querySelector('svg'),manIcon=man.innerHTML;
 function updateHud(){
  for(let j=0;j<labels.length;j++)labels[j].setAttribute('aria-current',String(!walking&&j===here));
  $('mode').textContent=walking?'Walking':islands[here][0]+' · 360°';
  $('switchText').textContent=walking?'Nearest 360°':'Walk';
  man.innerHTML=walking?'<path d="M2 9q0-4 10-4t10 4v6q0 4-10 4T2 15Z M2 10q10 6 20 0"/>':manIcon;
 }
 function stop(){
  keys.clear();pointers.clear();pad[0]=pad[1]=0;dx=dy=effort=0;
  $('pad').firstElementChild.style.transform='none'
 }
 function nearest(){
  let best=Infinity,n=0;
  islands.forEach((v,i)=>{const d=Math.hypot(v[1]-p[0],v[2]-p[1]);if(d<best){best=d;n=i}});
  return n
 }
 function dataImage(url,again=true){
  return new Promise((resolve,reject)=>{
   const pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>again?setTimeout(()=>resolve(dataImage(url+'&retry=1',false)),300):reject(Error('Image could not be decoded'));pic.src=url
  })
 }
 const small=[],largePic=[];
 function getPic(i){
  if(largePic[i])return Promise.resolve(largePic[i]);
  const low=small[i]||(small[i]=dataImage('small-'+(i+1)+'.jpg?port=2',false).catch(e=>{small[i]=null;throw e}));
  const high=images[i]||(images[i]=dataImage(stops[i]).then(pic=>{
   largePic[i]=pic;
   if(!walking&&here===i&&currentImage){currentImage=pic;dirty=true}
   return pic
  }).catch(e=>{images[i]=null;throw e}));
  return Promise.any([low,high]).then(pic=>largePic[i]||pic)
 }
 async function go(i,keepHeading=false){
  const m=islands[i],request=++photoRequest;
  stop();wanted=false;message();
  try{
   const loading=setTimeout(()=>{if(request===photoRequest&&!wanted)message('Loading '+m[0]+'…',0)},400);
   let pic;
   try{pic=await getPic(i)}finally{clearTimeout(loading);if(request===photoRequest&&!wanted)message()}
   if(request!==photoRequest)return;
   walking=false;currentImage=pic;here=i;stride=0;
   p[0]=m[1];p[1]=m[2];p[2]=eyeBase=m[3];
   if(!keepHeading){yaw=m[4];pitch=m[5];zoom=1}
   updateHud();dirty=true;
  }catch(e){images[i]=null;if(request!==photoRequest)return;console.error(e);message('This view could not be loaded. Check your connection and select the view again.',0)}
 }
 function start(){
  if(walking)return;
  if(unavailable){if(performance.now()>disableAt){message('Walking needs WebGL 2. Open this page in a current Safari or Chrome with graphics acceleration enabled.',6500);disableAt=performance.now()+5500}return}
  if(wanted&&!ready)return;
  if(!ready){wanted=true;message('Preparing the 3D scene…',0);return}
  ++photoRequest;message();wanted=false;walking=true;dirty=true;updateHud();
  document.body.classList.add('quiet');slow=0;accum=0;
 }
 function flip(){
  if(walking)go(nearest(),true);
  else if(wanted){wanted=false;message()}
  else start()
 }
 async function prepare(){
  if(!engine)throw Error('WebGL 2 is unavailable');
  const terrain=window.landInfo,tex=window.textures;
  walk=makeWalk(terrain.bank);
  const bytes=(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    try{
     const response=await fetch('landing.bin?port=2'+(attempt?'&retry=1':''));
   if(!response.ok)throw Error('The 3D scene could not be downloaded');
   return await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    }catch(e){if(attempt)throw e}
   }
  })();
  const [binary,imgs]=await Promise.all([bytes,Promise.all(Object.entries(tex).map(async ([k,v])=>[k,await dataImage(v)]))]);
  if(!engine)return;
  engine.prepare(terrain,binary,Object.fromEntries(imgs));
  if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Unable to prepare the scene on this graphics device');
  ready=true;dirty=true;if(wanted)start();
 }
 function fallback(e){
  console.error(e);const was=walking,wasWanted=wanted;ready=wanted=walking=false;unavailable=true;
  engine=null;gl=null;canvas.hidden=true;flat.hidden=false;dirty=true;
  if(was)go(nearest(),true);
  if(was||wasWanted)message('The 360° views are available. For walking, open this page in Safari or Chrome with WebGL 2 enabled.',8400)
 }
 function drawPhoto(moving){
  if(!currentImage)return;
  if(currentImage!==source){
   const scratch=document.createElement('canvas');scratch.width=currentImage.width;scratch.height=currentImage.height;
   const c=scratch.getContext('2d');c.drawImage(currentImage,0,0);
   pixels=c.getImageData(0,0,scratch.width,scratch.height);source=currentImage;scratch.width=scratch.height=1
  }
  const res=min(moving?.7:devicePixelRatio,(moving?700:1550)/innerWidth,(moving?490:1100)/innerHeight);
  const w=Math.round(innerWidth*res),h=Math.round(innerHeight*res);
  if(flat.width!==w||flat.height!==h){flat.width=w;flat.height=h}
  const context=flat.getContext('2d'),view=context.createImageData(w,h);
  project360(pixels.data,pixels.width,pixels.height,view.data,w,h,yaw,pitch,viewAngle());
  context.putImageData(view,0,0);wasMoving=moving
 }
 function dimensions(){
  const res=walking?min(devicePixelRatio,2080/innerWidth,1350/innerHeight)*scaleFactor:min(devicePixelRatio,2640/innerWidth,1680/innerHeight);
  const w=Math.max(1,Math.round(innerWidth*res)),h=Math.max(1,Math.round(innerHeight*res));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 }
 function step(dt){
  const held=key=>+keys.has(key);
  const turnX=held('ArrowRight')-held('ArrowLeft'),turnY=held('ArrowUp')-held('ArrowDown');
  if(turnX||turnY){look(turnX*dt*1.58*zoom,turnY*dt*1.18*zoom)}
  const fwd=held('KeyW')-held('KeyS')-pad[1],side=held('KeyD')-held('KeyA')+pad[0],q=Math.hypot(fwd,side);
  if(!walking&&(q>.04))start();
  if(!walking)return;
  const v=(held('ShiftLeft')||held('ShiftRight')?2.79:1.59)/Math.max(1,q),c=Math.cos(yaw),s=Math.sin(yaw),k=1-Math.exp(-dt*14.2);
  dx+=((side*c+fwd*s)*v-dx)*k;dy+=((fwd*c-side*s)*v-dy)*k;
  const dist=walk.move(p,dx*dt,dy*dt);
  stride+=dist*pi/.713;accum+=dist;effort+=(min(1,dist/(dt*1.35+.00001))-effort)*k;
  const target=walk.floor(p[0],p[1])+1.746;
  eyeBase+=(target-eyeBase)*(1-Math.exp(-dt*17));
  p[2]=eyeBase+(reduced?0:.012*Math.sin(2*stride)*effort)
 }
 function animate(now){
  const sec=now*.001,delta=last?sec-last:0,dt=clamp(delta,0,.063);last=sec;
  requestAnimationFrame(animate);
  if(document.hidden||dialog.open)return;
  step(dt);
  if(sec-previousAudio>.077){audio.update(walk?p[0]-walk.bank(p[1]):4,p[0]>15.3&&p[0]<21.4&&p[1]>10.16&&p[1]<18.24,accum,p[0],p[1],yaw);previousAudio=sec;accum=0}
  if(!currentImage&&!walking)return;
  const moving=now-turn<95;
  if(!walking&&!dirty&&!(!engine&&wasMoving&&!moving))return;
  if(innerWidth<1||innerHeight<1)return;
  if(walking&&delta>.038&&delta<.3&&scaleFactor>.60){if(++slow>24){scaleFactor=Math.max(.60,scaleFactor*.88);slow=0}}
  try{
   if(engine){
    dimensions();engine.draw(p,yaw,pitch,viewAngle(),sec,walking?null:currentImage)
   }else drawPhoto(moving);
   dirty=false;$('cover').style.opacity=0
  }catch(e){if(engine)fallback(e);else{console.error(e);dirty=false;message('Reload this page in a desktop browser to explore.',0)}}
 }
 function look(x,y){yaw=(yaw+x)%TAU;pitch=clamp(pitch+y,-1.53,1.53);turn=performance.now();dirty=true}
 function magnify(f){zoom=clamp(zoom*f,.48,1.54);turn=performance.now();dirty=true}
 function pinch(){
  const [u,v]=pointers.values();return Math.max(1,Math.hypot(u[0]-v[0],u[1]-v[1]))
 }
 scene.addEventListener('pointerdown',e=>{
  if(!e.isPrimary&&e.pointerType==='mouse'||e.button!==0)return;
  scene.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 });
 scene.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const n=pointers.size,sep=n===2?pinch():1;
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(n===2){magnify(sep/pinch());return}
  const f=viewAngle()/innerHeight*(e.pointerType==='mouse'?1.36:1.22);
  look((old[0]-e.clientX)*f,(e.clientY-old[1])*f)
 });
 scene.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
 scene.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
 scene.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(clamp(e.deltaY*(e.deltaMode?.035:e.ctrlKey?.013:.0013),-.2,.2)))},{passive:false});
 const stick=$('pad');
 function steer(e){
  if(!stick.hasPointerCapture(e.pointerId))return;
  const box=stick.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
  const norm=Math.max(33,Math.hypot(x,y));pad[0]=x/norm;pad[1]=y/norm;
  stick.firstElementChild.style.transform='translate('+pad[0]*31+'px,'+pad[1]*31+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e);start()};stick.onpointermove=steer;
 stick.onlostpointercapture=()=>{pad[0]=pad[1]=0;stick.firstElementChild.style.transform='none'};
 function controls(on){document.body.classList.toggle('clean',!on);$('restore').hidden=on;
  document.querySelectorAll('.hud').forEach(n=>n.inert=!on);if(on)document.body.classList.remove('quiet')}
 function guide(){stop();if(dialog.open)dialog.close();else dialog.showModal()}
 async function full(){
  const root=document.documentElement;
  try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}catch{message('Use your browser’s full screen control.')}
 }
 if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').hidden=true;
 $('full').onclick=full;$('hide').onclick=()=>controls(false);$('restore').onclick=()=>controls(true);
 $('help').onclick=$('close').onclick=guide;$('switch').onclick=flip;
 $('audio').onclick=async()=>{try{const on=await audio.toggle();$('audio').setAttribute('aria-pressed',String(on));$('audio').setAttribute('aria-label','Turn '+(on?'off':'on')+' sound')}catch{message('Sound is unavailable in this browser.')}};
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
 dialog.onclose=()=>{dirty=true;last=0};
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||dialog.open)return;
  const key=e.code;
  if(/^(Key[WASD]|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/.test(key)){
   keys.add(key);if(!key.startsWith('Shift'))e.preventDefault();
   if(/^Key[WASD]$/.test(key)&&!walking&&!e.repeat)start();return
  }
  if(key==='Minus'||key==='Equal'){magnify(key==='Minus'?1.065:.94);return}
  if(e.repeat)return;
  if(key==='KeyR')go(0);
  if(key==='Space'&&!(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&e.target!==$('switch'))){e.preventDefault();flip()}
  if(key==='KeyF')full();
  if(key==='KeyM')$('audio').click();
  if(key==='KeyH')controls(!$('restore').hidden);
  if(key==='Escape')controls(true);
  if(key==='Slash')guide();
  if(/^Digit[1234]$/.test(key))go(Number(key.slice(-1))-1)
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{stop();last=0;dirty=true;audio.hide()});
 window.addEventListener('resize',()=>{dirty=true});
 window.addEventListener('pageshow',()=>{dirty=true});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(Error('Graphics context lost'))});
 (async()=>{
  try{
   gl=canvas.getContext('webgl2',{alpha:false,depth:true,antialias:true,powerPreference:'high-performance'});
   if(gl)engine=Harbour(canvas,gl)
  }catch(e){console.error(e)}
  if(!engine){flat.hidden=false;canvas.hidden=true}
  requestAnimationFrame(animate);await go(0);
  if(engine)setTimeout(()=>prepare().catch(fallback),70);
  else unavailable=true;
 })()
})();
