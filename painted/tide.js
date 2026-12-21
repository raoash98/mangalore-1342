'use strict';
(()=>{
const $=q=>document.querySelector(q),canvas=$('#port'),book=$('#book'),page=$('#page'),pin=$('#pin'),act=$('#act'),audio=window.folioAudio;
const sites=[
 {title:'Pepper landing',art:'landing',label:'Weigh pepper',icon:'pepper',name:'Pepper',point:[13.54,10.04,2.11],view:[10.38,8.14,.83,-.251]},
 {title:'Cloth bazaar',art:'market',label:'Print indigo cloth',icon:'indigo',name:'Indigo cloth',point:[20.52,24.27,2.28],view:[18.62,21.09,.391,-.262]},
 {title:'Garden well',art:'garden',label:'Draw water',icon:'water',name:'Water',point:[24.78,7.41,2.23],view:[23.1,10.2,2.72,-.18]},
 {title:'The boat',label:'Set sail',name:'The boat',icon:'sail',point:[5.9,17.38,.97],view:[9.54,15.65,-1.19,-.316]}
];
let stage,walk,town,ready=false,mode='',dispose,tipTimeout,near=-1,visible=-1,third=false,paused=false;
const keys=new Set(),start=[10.14,5.02,.036,-.062],p=[start[0],start[1],0],joy=[0,0],j=$('#stick i');
let yaw=start[2],pitch=start[3],heading=yaw,phase=0,time=0,region=-1,drag=null,thumb=null,prev=0,lastStep=0,reach=0,saved=0,dimension='',quality=1,slow=0;
const saveKey='painted-port-v1';
try{saved=Number(localStorage.getItem(saveKey))&15}catch{}
const full=()=>(saved&7)===7,won=()=>!!(saved&8),packed=i=>!!(saved&1<<i);
const svg=id=>'<svg><use href="#'+id+'"/></svg>';
function store(n){saved=n;try{localStorage.setItem(saveKey,saved)}catch{} ledger()}
function ledger(){
 $('#task').textContent=won()?'Free exploration':full()?'Return to the boat':'Supply the dhow';
 [...$('#cargo').children].forEach((e,i)=>e.classList.toggle('got',packed(i)));
 $('#quest').setAttribute('aria-label',$('#task').textContent+' · '+sites.slice(0,3).filter((_,i)=>packed(i)).length+' of 3 supplies. View map');
}
function say(message){
 clearTimeout(tipTimeout);const a=$('#notice');a.textContent=message;a.style.opacity=1;
 tipTimeout=setTimeout(()=>a.style.opacity=0,2900);
}
function release(){keys.clear();drag=thumb=null;joy.fill(0);j.style.translate='0 0'}
function close(){
 dispose?.();dispose=null;book.close();mode='';page.innerHTML='';canvas.focus({preventScroll:true});prev=0;
}
function show(kind,content){
 if(mode)close();
 release();mode=kind;book.className=kind;page.innerHTML=content;book.showModal();book.scrollTop=0;
 book.setAttribute('aria-label',kind==='atlas'?'Illustrated map':kind==='help'?'How to play':kind==='end'?'Voyage complete':'Port trade');
 audio.cue('open');
}
function jump([x,y,a,b]){
 if(!walk.allowed(x,y)){say('The path is blocked.');return}
 p[0]=x;p[1]=y;p[2]=stage.ground(x,y,walk.floor(x,y));yaw=heading=a;pitch=b;
 canvas.animate?.([{opacity:.32},{opacity:1}],{duration:370});
}
function visit(i){close();jump(sites[i].view);if(i<3&&!packed(i))say(sites[i].label+' · Tap the seal or press E')}
function atlas(){
 show('atlas','<small class="eyebrow">Mangalore &nbsp; · &nbsp; 1342</small><h2>The painted port</h2><p>'+(won()?'Your cargo has left the harbour. Explore at your leisure.':full()?'The cargo is ready. Meet the boat at the water’s edge.':'Gather pepper, indigo cloth and fresh water for the dhow.')+' Choose a painting to travel there.</p><div class="plates">'+sites.slice(0,3).map((s,i)=>'<button class="plate"><img src="'+s.art+'.webp" alt=""><b>'+s.title+'</b><small>'+(packed(i)?'✓ '+s.name+' packed':s.label)+'</small></button>').join('')+'</div><button class="jump" id="home">Harbour view</button><button class="jump" id="meet">Meet the boatman</button>'+(won()?'<button class="red" id="again">Play again</button>':full()?'<button class="red" id="boat">Go to the boat</button>':''));
 page.querySelectorAll('.plate').forEach((el,i)=>el.onclick=()=>visit(i));
 $('#home').onclick=()=>{close();jump(start)};
 $('#meet').onclick=()=>{close();jump(town.findBoatman());speak(2)};
 if($('#boat'))$('#boat').onclick=()=>visit(3);
 if($('#again'))$('#again').onclick=restart;
}
function help(){
 show('help','<small class="eyebrow">A short port adventure</small><h2>Before the tide turns</h2><p>Fill the dhow’s hold with pepper, indigo cloth and water. Select the merchant or cloth seller to trade, or follow a red seal. The boatman keeps track of the cargo. The illustrated map lets you jump between stops.</p><div class="controls"><span>Walk</span><b>W A S D &nbsp; / &nbsp; stick</b><span>Look around</span><b>Drag &nbsp; / &nbsp; ← →</b><span>Use a seal</span><b>Tap &nbsp; / &nbsp; E</b><span>Map</span><b>M</b><span>Change view</span><b>C</b><span>Hide controls</span><b>F</b></div><p>This is an imagined port in 1342. The paintings, ornaments and voyage are artistic interpretations.</p><p><a href="../?port=2">Visit the original waterfront</a></p><button class="red" id="back">Continue</button>');
 $('#back').onclick=close;
}
function restart(){close();store(0);jump(start);say('Gather three supplies for the dhow')}
function finish(){
 store(15);audio.cue('depart');
 show('end','<small class="eyebrow">Voyage complete</small><h2>Out on the tide</h2><img id="endArt" src="landing.webp" alt="An ivory-sailed dhow at the port"><p>The boat carries your last jar of water out to the dhow. The pepper and cloth are stowed. A sail opens against the red sky.</p><button id="wander" class="jump">Keep exploring</button><button id="again" class="red">Play again</button>');
 $('#wander').onclick=()=>{close();jump([9.54,15.65,-.56,.08])};$('#again').onclick=restart;
}
function speak(i){
 if(i===2){
  town.greet();
  const goods=sites.slice(0,3).filter((_,k)=>!packed(k)).map(s=>s.name.toLowerCase());
  const list=goods.length<2?goods[0]:goods.slice(0,-1).join(', ')+' and '+goods.at(-1);
  return say(won()?'Boatman · “The dhow is on her way.”':full()?'Boatman · “All aboard. Come down to the water.”':'Boatman · “We still need '+list+'.”');
 }
 if(i<0)return;
 if(packed(i))return say(i===0?'Merchant · “The pepper is weighed and sealed.”':'Cloth seller · “Your indigo is ready for the crossing.”');
 interact(i);
}
function interact(i){
 if(mode)return;
 if(i===4){speak(2);return}
 if(won())return;
 if(i<0){atlas();return}
 if(i!==near&&!(near===4&&i<2&&Math.hypot(p[0]-sites[i].point[0],p[1]-sites[i].point[1])<3.86)){visit(i);return}
 if(i===3){if(full())finish();return}
 if(packed(i))return;
 show('puzzle','');
 dispose=runTrade(i,page,()=>{
  store(saved|(1<<i));close();reach=1;
  say(full()?'Cargo ready · Return to the boat':sites[i].name+' packed · Open the map for the next stop');
 });
}
function camera(){
 third=!third;$('#camera').setAttribute('aria-pressed',third);
 $('#camera').setAttribute('aria-label',third?'Switch to first person':'Switch to third person');
 heading=yaw;pitch=third?-.22:-.028;say(third?'Third person · C to switch':'First person · C to switch');
}
$('#camera').onclick=camera;$('#map').onclick=$('#quest').onclick=atlas;$('#help').onclick=help;
$('#music').onclick=async()=>{const on=await audio.toggle();$('#music').setAttribute('aria-pressed',on);say(on?'Music and harbour sounds on':'Sound off')};
$('#close').onclick=close;book.oncancel=e=>{e.preventDefault();close()};
book.onclick=e=>{if(e.target===book){const b=book.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}};
act.onclick=()=>interact(near);pin.onclick=()=>interact(visible);
function tilt(a){pitch=Math.min(third?.34:1.29,Math.max(third?-.98:-1.39,pitch+a))}
addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(mode){if((k==='m'&&mode==='atlas')||(k==='h'&&mode==='help')){e.preventDefault();if(!e.repeat)close()}return}
 if(k===' '&&document.activeElement.tagName==='BUTTON')return;
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','c','h','m','e',' ','f','escape'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(k==='m')atlas();if(k==='c')camera();if(k==='h')help();if(k==='e'||k===' ')interact(near);
 if(k==='f'||k==='escape')$('#play').hidden=k==='f'?!$('#play').hidden:false;
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{release();paused=document.hidden;prev=0});
canvas.onpointerdown=e=>{if(mode||drag||e.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0}};
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return;
 let m=e.pointerType==='mouse'?.0042:.0064;
 drag.travel+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
 yaw+=(e.clientX-drag.x)*m;tilt((drag.y-e.clientY)*m);
 drag.x=e.clientX;drag.y=e.clientY;
};
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId||drag.travel>7||mode||!ready)return;
 speak(town.hit(e.clientX/innerWidth,e.clientY/innerHeight));
};
canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
const stick=$('#stick');
function steer(e){
 if(e.pointerId!==thumb)return;
 const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,s=Math.max(32,Math.hypot(dx,dy));
 joy[0]=dx/s;joy[1]=-dy/s;j.style.translate=joy[0]*30+'px '+-joy[1]*30+'px';
}
stick.onpointerdown=e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);steer(e)};stick.onpointermove=steer;
stick.onlostpointercapture=()=>{thumb=null;joy.fill(0);j.style.translate='0 0'};
function prompt(eye,axes,scale,avatar){
 const zone=p[1]>19?1:p[0]>21.5?2:0;
 if(zone!==region){region=zone;audio.scene(region);$('#area').textContent=sites[zone].title}
 let idx=-1,best=1e4;
 for(let i=0;i<4;i++){
  if(packed(i)||(i===3&&!full()))continue;
  const a=sites[i].point,d=Math.hypot(p[0]-a[0],p[1]-a[1]);
  if(d<best){idx=i;best=d}
 }
 // When looking at the boatman, speak to him in preference to an off-screen trade.
 const b=town.cast[2].box;
 const facing=b&&b[0]<.54&&b[2]>.46&&b[1]<.74&&b[3]>.34;
 const inReach=facing&&Math.hypot(p[0]-town.cast[2].pos[0],p[1]-town.cast[2].pos[1])<3.35;
 const next=inReach&&idx!==3?4:best<(idx===3?4.4:3.86)?idx:-1;
 if(near!==next){
  near=next;act.hidden=near===-1;
  if(near>=0){$('#tips').style.opacity=0;act.innerHTML=(near===4?svg('sail')+'Talk to boatman':svg(sites[near].icon)+sites[near].label)+' <kbd>E</kbd>'}
 }
 if(idx<0||best>10.6||near===4){pin.hidden=true;return}
 const a=sites[idx].point,dx=a[0]-eye[0],dy=a[1]-eye[1],dz=a[2]-eye[2];
 const dot=k=>dx*axes[k]+dy*axes[k+1]+dz*axes[k+2],z=dot(6);
 const x=.5+dot(0)/(2*z*scale[0]),y=.5-dot(3)/(2*z*scale[1]);
 pin.hidden=(avatar&&near===idx&&Math.abs(x-.5)<.113&&y>.32)||z<.35||x<.053||x>.947||y<.21||y>.83;
 if(!pin.hidden&&town.hit(x,y-.02)>=0)pin.hidden=true;
 if(!pin.hidden){
  if(visible!==idx){visible=idx;pin.innerHTML=svg(sites[idx].icon);pin.title=sites[idx].label;pin.setAttribute('aria-label',pin.title)}
  pin.style.left=(x*100)+'%';pin.style.top=(y*100)+'%';
 }
}

function frame(now){
 if(mode||paused){prev=0;requestAnimationFrame(frame);return}
 const elapsed=prev?(now-prev)/1000:0,dt=Math.min(.072,elapsed);prev=now;time+=dt;reach=Math.max(0,reach-2.35*dt);
 if(elapsed>.043&&elapsed<.4)slow++;else slow=Math.max(0,slow-.38);
 if(slow>32&&quality>.71){quality*=.84;slow=0}
 const res=[innerWidth,innerHeight,quality].join('/');
 if(dimension!==res){
  dimension=res;const f=Math.min(1.6,devicePixelRatio,Math.sqrt(2210000/(innerWidth*innerHeight)))*quality;
  stage.resize(Math.max(1,Math.round(innerWidth*f)),Math.max(1,Math.round(innerHeight*f)));
 }
 const key=k=>keys.has(k)?1:0;
 yaw+=(key('arrowright')-key('arrowleft'))*dt*1.84;
 const forward=key('w')+key('arrowup')-key('s')-key('arrowdown')+joy[1];
 const across=key('d')-key('a')+joy[0];
 const step=dt*(keys.has('shift')?4.25:2.46)/Math.max(1,Math.hypot(forward,across));
 const dx=step*(Math.sin(yaw)*forward+Math.cos(yaw)*across),dy=step*(Math.cos(yaw)*forward-Math.sin(yaw)*across);
 const dist=town.move(p,dx,dy);town.update(dt,p);
 p[2]+=(stage.ground(p[0],p[1],walk.floor(p[0],p[1]))-p[2])*(1-Math.exp(-dt*36));
 if(dist>.0001){
  phase+=dist*5.4165;const dif=Math.atan2(dx,dy)-heading;
  heading+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-dt*13));
  if(phase-lastStep>Math.PI){lastStep=phase;audio.cue('step')}
 }
 const axes=cameraAxes(yaw,pitch),ratio=innerWidth/Math.max(innerHeight,1),v=Math.max(.528,Math.min(.805,.77/ratio));
 const scale=[ratio*v,v];let offset=0;
 if(third){
  for(let r=.1;r<=3.55;r+=.105){
   let x=p[0]-axes[6]*r,y=p[1]-axes[7]*r;
   if(y>2.5&&y<27.8&&x>walk.bank(y)+.2&&!walk.allowed(x,y))break;
   offset=r;
  }
 }
 const avatar=offset>1.95;
 if(!avatar)offset=0;
 const z=p[2]+(avatar?1.06:1.645)+(dist&&!avatar?.023*Math.sin(phase*2):0);
 const eye=[p[0]-axes[6]*offset,p[1]-axes[7]*offset,z-axes[8]*offset];
 town.project(eye,axes,scale);
 stage.draw(eye,axes,scale,time,avatar?{role:'Courier',pos:p,yaw:heading,phase,reach,moving:dist>0}:null,town.cast);
 prompt(eye,axes,scale,avatar);
 if(time>9)$('#tips').style.opacity=0;
 requestAnimationFrame(frame);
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
 const files=Promise.all([check('port.json').then(r=>r.json()),data(),Promise.all(['sky.webp','../sand.jpg','../grain.png'].map(image))]);
 stage=Harbour(canvas,gl);progress.value+=8;
 const [meta,raw,imgs]=await files;
 stage.mount(meta,raw,imgs);walk=makeWalk(meta.bank);town=livingPort(walk,stage);jump(start);ledger();
 progress.value=100;ready=true;
 for(const src of ['market.webp','garden.webp']){const im=new Image();im.src=src;im.decode().catch(()=>{})}
 frame(performance.now());
 requestAnimationFrame(()=>{const l=$('#loading');$('#play').hidden=false;l.style.pointerEvents='none';l.style.opacity=0;setTimeout(()=>l.hidden=true,600)});
}
open().catch(fail);
})();
