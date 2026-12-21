'use strict';
(()=>{
const $=q=>document.querySelector(q),canvas=$('#port'),book=$('#book'),page=$('#page'),audio=window.folioAudio;
const {sin,cos,hypot,exp,PI,max,min,atan2,abs}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),follow=(from,to,k,dt)=>from+(to-from)*(1-exp(-k*dt));
const sites=[
 {title:'Pepper landing',art:'landing',view:[10.66,8.4,.802,-.182]},
 {title:'Cloth bazaar',art:'market',view:[18.78,21.39,.382,-.253]},
 {title:'Garden well',art:'garden',view:[23.1,10.2,2.72,-.18]}
];
const start=[10,5.25,-1.33,-.009],p=[10,5.25,0],keys=new Set(),joy=[0,0],stick=$('#stick'),j=$('#stick i');
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
let stage,walk,town,ready=false,mode='',third=true,tipTimeout,clear=false,paused=false;
let yaw=start[2],pitch=start[3],heading=yaw,phase=0,time=0,region=-1,drag=null,thumb=null,prev=0,lastStep=0;
let openingYaw=0;
let dimension='',quality=1,slow=0,arm=1,zoom=3.88,turnSpeed=0,forward=0,side=0,run=0,gait=0,opening=1,depart=false,manual=false,lean=0;
function say(message){
 clearTimeout(tipTimeout);const a=$('#notice');a.textContent=message;a.style.opacity=1;
 tipTimeout=setTimeout(()=>a.style.opacity=0,2000);
}
function resetStick(){
 thumb=null;joy.fill(0);j.style.translate='0 0';stick.classList.remove('held','fast');
}
function release(){keys.clear();drag=null;resetStick();forward=side=turnSpeed=0}
function close(){
 book.close();mode='';page.innerHTML='';canvas.focus({preventScroll:true});prev=0;
}
function show(kind,content){
 release();mode=kind;book.className=kind;page.innerHTML=content;book.showModal();book.scrollTop=0;
 book.setAttribute('aria-label',kind==='atlas'?'Places':'Controls');
 audio.cue('open');
}
function jump(view){
 const [x,y,a,b]=view;
 if(!walk.allowed(x,y)){say('The path is blocked.');return}
 p[0]=x;p[1]=y;p[2]=stage.ground(x,y,walk.floor(x,y));
 openingYaw=third&&view===start?.326*clamp((1.43-innerWidth/max(1,innerHeight))/.94,0,1):0;
 yaw=a+openingYaw;heading=view===start?-.365:a;pitch=b;
 opening=third&&view===start?1:0;manual=false;depart=false;
 arm=1;zoom=4.09;run=gait=phase=lastStep=lean=0;
 if(ready&&!still)canvas.animate?.([{opacity:.34},{opacity:1}],{duration:350});
}
function atlas(){
 show('atlas','<small class="eyebrow">Mangalore &nbsp; · &nbsp; 1342</small><h2>The painted port</h2><div class="plates">'+sites.map(s=>'<button class="plate"><img src="'+s.art+'.webp" alt=""><b>'+s.title+'</b></button>').join('')+'</div><button class="jump" id="home">Back to the harbour</button>');
 page.querySelectorAll('.plate').forEach((el,i)=>el.onclick=()=>{close();jump(sites[i].view)});
 $('#home').onclick=()=>{close();jump(start)};
}
function help(){
 show('help','<small class="eyebrow">Mangalore &nbsp; · &nbsp; 1342</small><h2>Exploring the port</h2><div class="controls">'+
 [['Walk','W A S D or ↑ ↓'],['Run','Hold Shift'],['Look around','Drag or ← →'],['Change view','C'],['Camera distance','Scroll in third person'],['Places','M'],['Hide controls','F'],['Bring controls back','Tap or Esc']].map(pair=>'<span>'+pair[0]+'</span><b>'+pair[1]+'</b>').join('')+'</div><p>On touchscreens, push the stick gently to walk or all the way to run. Steer with your thumb and drag anywhere else to look around.</p><button class="red" id="resume">Continue</button>');
 $('#resume').onclick=close;
}
function clean(value){clear=value;document.body.classList.toggle('clear',clear)}
function camera(){
 third=!third;$('#camera').setAttribute('aria-pressed',!third);
 $('#camera').setAttribute('aria-label',third?'Switch to first person':'Switch to third person');
 opening=0;depart=false;manual=false;arm=1;pitch=third?-.235:-.035;
 say(third?'Third person':'First person');
}
$('#camera').onclick=camera;$('#map').onclick=atlas;$('#help').onclick=help;$('#hide').onclick=()=>clean(true);
$('#music').onclick=async()=>{const on=await audio.toggle();$('#music').setAttribute('aria-pressed',on);say(on?'Music and harbour sounds on':'Sound off')};
$('#close').onclick=close;book.oncancel=e=>{e.preventDefault();close()};
book.onclick=e=>{if(e.target===book){const b=book.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}};
addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(mode){if((k==='m'&&mode==='atlas')||(k==='h'&&mode==='help')){e.preventDefault();if(!e.repeat)close()}return}
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','c','h','m','f','escape'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(k==='m')atlas();if(k==='c')camera();if(k==='h')help();
 if(k==='f'||k==='escape')clean(k==='f'?!clear:false);
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{release();paused=document.hidden;prev=0});
canvas.onpointerdown=e=>{
 if(mode||drag||e.button!==0||!ready)return;
 canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0};
};
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return;
 const m=e.pointerType==='mouse'?.0043:.0058,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 drag.travel+=hypot(dx,dy);
 yaw+=dx*m;pitch=clamp(pitch-dy*m,third?-1.02:-1.36,third?.38:1.26);
 if(drag.travel>4){depart=true;if(abs(dy)>1)manual=true}
 drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 if(clear&&drag.travel<7)clean(false);
 drag=null;
};
canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
canvas.addEventListener('wheel',e=>{
 if(!third||mode||e.ctrlKey)return;
 e.preventDefault();depart=true;
 zoom=clamp(zoom+clamp(e.deltaY*(e.deltaMode? .19:.004),-.65,.65),1.75,5.38);
},{passive:false});
function steer(e){
 if(e.pointerId!==thumb)return;
 const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 const r=hypot(dx,dy),s=clamp((r/b.width-.055)/.37,0,1)/max(r,.001);
 joy[0]=dx*s;joy[1]=-dy*s;
 j.style.translate=joy[0]*30+'px '+-joy[1]*30+'px';
 stick.classList.toggle('fast',r/b.width>.39);
}
stick.onpointerdown=e=>{if(thumb!==null)return;thumb=e.pointerId;stick.setPointerCapture(thumb);stick.classList.add('held');steer(e)};
stick.onpointermove=steer;
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(thumb===e.pointerId)resetStick()};
function step(dt){
 const key=k=>keys.has(k)?1:0;
 const x=joy[0],y=joy[1],deflect=hypot(x,y),steering=!drag&&thumb!==null;
 const spin=steering?x*abs(x)*2.17:0;
 turnSpeed=follow(turnSpeed,(key('arrowright')-key('arrowleft'))*1.94+spin,13,dt);
 yaw+=turnSpeed*dt;
 const ahead=key('w')+key('arrowup')-key('s')-key('arrowdown')+y+(steering&&y>=0?abs(x)*.56:0);
 const across=key('d')-key('a')+x*(steering?.54:1);
 const strength=hypot(ahead,across);
 if(strength>.01||abs(turnSpeed)>.03)depart=true;
 if(depart){
  if(!manual) pitch=follow(pitch,third?-.177:-.042,3,dt);
  opening=follow(opening,0,3.1,dt);
 }
 const fast=keys.has('shift')?1:clamp((deflect-.76)/.24,0,1);
 const speed=(1.81+2.37*fast)/max(1,strength);
 forward=follow(forward,ahead*speed,strength?13:19,dt);
 side=follow(side,across*speed,strength?13:19,dt);
 const dx=dt*(sin(yaw)*forward+cos(yaw)*side),dy=dt*(cos(yaw)*forward-sin(yaw)*side);
 const a=p[0],b=p[1];
 const dist=abs(dx)+abs(dy)>.00009?town.move(p,dx,dy):0;
 const actual=dist/max(dt,.00001);
 run=follow(run,clamp((actual-1.85)/2.33,0,1),15,dt);
 gait=follow(gait,clamp(actual/1.09,0,1),20,dt);
 if(dist>.00008){
  phase+=dist*PI/(.58+.72*run);
  const dif=atan2(p[0]-a,p[1]-b)-heading;
  heading+=atan2(sin(dif),cos(dif))*(1-exp(-dt*14));
  if(phase-lastStep>=PI){lastStep+=PI;audio.cue('step')}
 }
 p[2]=follow(p[2],stage.ground(p[0],p[1],walk.floor(p[0],p[1])),38,dt);
 lean=follow(lean,still?0:run,4,dt);
 town.update(dt,p);
}
function paint(dt){
 const ratio=innerWidth/max(1,innerHeight),narrow=clamp((1.62-ratio)/1.05,0,1);
 if(opening>.999&&!depart){
  const nextYaw=.326*clamp((1.43-ratio)/.94,0,1);
  yaw+=nextYaw-openingYaw;openingYaw=nextYaw;
 }
 const axes=cameraAxes(yaw,pitch);
 const v=third?max(.447,min(.91,.65/ratio))+.066*(1-opening)+.03*lean:max(.54,min(.85,.73/ratio))+.033*lean;
 const scale=[ratio*v,v];
 let eye,actor=null;
 if(third){
  const reach=(zoom+.28*lean)*(1-.183*narrow);
  const shift=(.36+1.115*opening)*(1-.485*narrow);
  const dx=-axes[6]*reach+axes[0]*shift,dy=-axes[7]*reach+axes[1]*shift,dz=-axes[8]*reach;
  const focus=1.124+.454*opening;
  const [x,y,h]=p;
  let bound=stage.clearance(x,y,h+focus,dx,dy,dz);
  // The shore is open behind the character. Only solid objects shorten the boom.
  for(let f=.08;f<bound;f+=.032){
   const X=x+dx*f,Y=y+dy*f,Z=h+focus+dz*f;
   if(Z<.26||(X>6.59&&X<8.47&&Y>12.8&&Y<15.58)||(X>=4.63&&X<8.76&&Y<2.52&&Y>-.96)||
    (X>0&&X<30&&Y>0&&Y<30&&Z<walk.floor(X,Y)+.25)){
    bound=max(0,f-.064);break;
   }
  }
  arm=min(bound,follow(arm,bound,6.6,dt));
  const length=arm*reach,close=clamp((1.82-length)/1.14,0,1);
  eye=[x+dx*arm,y+dy*arm,h+focus+(1.614-focus)*close+dz*arm];
  if(length>.59)actor={role:'Courier',pos:p,yaw:heading,phase,run,moving:gait};
 }else{
  eye=[p[0],p[1],p[2]+1.633+(still?0:gait*(.012+.01*run)*sin(2*phase))];
 }
 const zone=p[1]>19?1:p[0]>21.5?2:0;
 if(zone!==region){region=zone;audio.scene(zone)}
 stage.draw(eye,axes,scale,time,actor,town.cast);
}
function frame(now){
 if(!ready)return;
 requestAnimationFrame(frame);
 if(mode||paused){prev=0;return}
 const elapsed=prev?max(0,(now-prev)/1000):0,dt=min(.091,elapsed);prev=now;time+=dt;
 if(elapsed>.043&&elapsed<.4)slow++;else slow=max(0,slow-.36);
 if(slow>34&&quality>.72){quality*=.86;slow=0}
 const res=[innerWidth,innerHeight,quality,devicePixelRatio].join('/');
 if(dimension!==res){
  dimension=res;const f=min(1.7,devicePixelRatio,Math.sqrt(2260000/(innerWidth*innerHeight)))*quality;
  stage.resize(max(1,Math.round(innerWidth*f)),max(1,Math.round(innerHeight*f)));
 }
 const n=max(1,Math.ceil(dt*64));
 for(let k=0;k<n;k++)step(dt/n);
 paint(dt);
 if((time>6||depart)&&!$('#tips').hidden)$('#tips').style.opacity=0;
}
function fail(e){
 ready=false;console.error(e);$('#play').hidden=true;const l=$('#loading');l.hidden=false;l.style.opacity=1;l.style.pointerEvents='auto';
 $('#status').textContent=String(e.message||e).slice(0,170);
 $('progress').hidden=true;
 const b=document.createElement('button');b.className='red';b.textContent='Try again';b.onclick=()=>location.reload();$('#status').after(b);
}
canvas.addEventListener('webglcontextlost',()=>fail(Error('The graphics context was interrupted. Reload to resume.')));
async function open(){
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'high-performance'});
 if(!gl)throw Error('This browser needs WebGL 2. Enable graphics acceleration and reload.');
 let progress=$('progress');
 const check=async url=>{let r=await fetch(url);if(!r.ok)throw Error('Unable to load '+url+'. Check your connection and try again.');return r};
 const image=async src=>{const im=new Image();im.src=src;await im.decode();progress.value+=8;return im};
 const data=async()=>{
  const r=await check('../landing.bin?port=2');
  const raw=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  progress.value+=48;return raw;
 };
 const files=Promise.all([check('port.json').then(r=>r.json()),data(),Promise.all(['../grain.png'].map(image))]);
 stage=Harbour(canvas,gl);progress.value+=8;
 const [meta,raw,imgs]=await files;
 stage.mount(meta,raw,imgs);walk=makeWalk(meta.bank);town=livingPort(walk,stage);jump(start);
 progress.value=100;ready=true;
 for(const src of ['market.webp','garden.webp']){const im=new Image();im.src=src;im.decode().catch(()=>{})}
 frame(performance.now());
 requestAnimationFrame(()=>{const l=$('#loading');$('#play').hidden=false;l.style.pointerEvents='none';l.style.opacity=0;setTimeout(()=>l.hidden=true,600)});
}
open().catch(fail);
})();
