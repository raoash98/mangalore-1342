(()=>{
'use strict';
const el=id=>document.getElementById(id),canvas=el('harbour'),scene=el('scene'),stick=el('stick'),tip=el('tip'),panel=el('panel');
const book=painting(canvas),p=crossing.person(),keys=new Set();
const {max,min,abs,hypot,exp,ceil}=Math;
const foot=()=>window.folioAudio?.cue('step');
const pad={u:0,v:0,fast:0,id:null};
let w,h,cam,queue=[],clock=0,last=null,hideTip,frame,quiet=false;
function resize(){
 w=max(1,canvas.clientWidth);h=max(1,canvas.clientHeight);
 const scale=min(window.devicePixelRatio||1,2,Math.sqrt(2520000/(w*h)),4200/w,3400/h);
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 cam=crossing.view(p,w,h);redraw()
}
function redraw(){book.draw(p,cam,clock,queue.at(-1))}
function run(now){
 frame=null;
 if(document.hidden||panel.open)return;
 const dt=last===null?0:min((now-last)/1000,.09);
 last=now;
 const down=(a,b)=>+(keys.has(a)||keys.has(b));
 const u=pad.u+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
 const v=pad.v+down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
 const fast=max(pad.fast,down('ShiftLeft','ShiftRight'));
 if(u||v)queue=[];
 const old=p.x;
 crossing.step(p,dt,{u,v,fast},queue,foot);
 // Turn the view gradually and only after actually moving sideways.
 if(dt>0&&abs(p.x-old)>dt*36){
  const lead=(p.x>old?1:-1)*(.48+.27*p.run);
  p.look+=(lead-p.look)*(1-exp(-dt*1.85))
 }
 crossing.camera(cam,crossing.view(p,w,h),dt);
 clock+=dt;
 book.move(dt);
 window.folioAudio?.scene(p.x<-1600?2:p.x>1140?1:0);
 redraw();
 frame=requestAnimationFrame(run)
}
function resume(){
 last=null;
 if(frame==null&&!document.hidden&&!panel.open)frame=requestAnimationFrame(run)
}
function hint(words,duration=4200){
 clearTimeout(hideTip);tip.textContent=words;tip.classList.add('on');
 hideTip=setTimeout(dismiss,duration)
}
function dismiss(){tip.classList.remove('on')}
function clear(state){
 quiet=state;scene.classList.toggle('clear',state);scene.querySelector('nav').inert=state;
 if(state){dismiss();release();canvas.focus({preventScroll:true})}
}
function release(){
 pad.id=null;pad.u=pad.v=pad.fast=0;
 stick.classList.remove('active');stick.firstElementChild.style.transform=''
}
function reset(){keys.clear();release()}
function tilt(e){
 const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
 const len=hypot(dx,dy),range=r.width*.38;
 const factor=min(1,(r.width*.29)/max(1,len));
 const speed=max(0,min(1,(len/range-.1)/.55));
 pad.u=dx/max(1,len)*speed;pad.v=dy/max(1,len)*speed;
 pad.fast=max(0,min(1,(len/range-.68)*3.13));
 stick.firstElementChild.style.transform='translate('+dx*factor+'px,'+dy*factor+'px)'
}
stick.addEventListener('pointerdown',e=>{
 if(pad.id!==null)return;
 pad.id=e.pointerId;stick.setPointerCapture(pad.id);
 queue=[];dismiss();stick.classList.add('active');tilt(e)
});
stick.addEventListener('pointermove',e=>{if(e.pointerId===pad.id)tilt(e)});
for(const name of ['lostpointercapture','pointerup','pointercancel'])stick.addEventListener(name,e=>{if(e.pointerId===pad.id)release()});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||panel.open)return;
 canvas.focus({preventScroll:true});
 if(quiet){clear(false);return}
 const x=cam.left+cam.width*e.clientX/w,y=cam.top+cam.height*e.clientY/h;
 if(hypot((p.x-x),(p.y-y))<26){queue=[];return}
 queue=crossing.route(p,x,y);
 dismiss()
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function openPage(places){
 reset();clear(false);dismiss();
 el('jump').hidden=!places;el('guide').hidden=places;
 el('title').textContent=places?'Along the quay':'How to explore';
 let nearest=0;
 crossing.pads.forEach((a,i)=>{if(abs(p.x-a.x)<abs(p.x-crossing.pads[nearest].x))nearest=i});
 [...el('stops').children].forEach((b,i)=>{if(i===nearest)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
 panel.showModal()
}
el('help').onclick=()=>openPage(false);
el('places').onclick=()=>openPage(true);
el('hide').onclick=()=>clear(true);
el('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
 const r=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
});
panel.addEventListener('close',()=>{canvas.focus({preventScroll:true});resume()});
crossing.pads.forEach((place,i)=>{
 const b=document.createElement('button');b.textContent=place.name;
 b.onclick=()=>{
  queue=[];crossing.arrival(p,i);p.look=p.dir;cam=crossing.view(p,w,h);
  redraw();panel.close();hint(place.name,1500)
 };
 el('stops').appendChild(b)
});
el('sound').onclick=async()=>{
 const on=await window.folioAudio?.toggle();
 el('sound').setAttribute('aria-pressed',on?'true':'false');
 if(!window.folioAudio)hint('Sound is unavailable',1800)
};
const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||panel.open)return;
 if(arrows.includes(e.code)||e.key==='Shift'){
  keys.add(e.code);
  if(e.key!=='Shift'){dismiss();queue=[];e.preventDefault()}
  return
 }
 if(e.repeat)return;
 if(e.key==='Escape'){clear(false);queue=[]}
 if(e.code==='KeyF')clear(!quiet);
 if(e.code==='KeyM')openPage(true);
 if(e.code==='KeyH'||e.key==='?')openPage(false)
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',reset);
addEventListener('resize',resize);
addEventListener('pageshow',resume);
document.addEventListener('visibilitychange',()=>{
 reset();
 if(document.hidden){cancelAnimationFrame(frame);frame=null}else resume()
});
p.look=1;
resize();resume();
hint(matchMedia('(any-pointer:coarse)').matches?'Tap to walk  ·  Push the stick fully to run':'Click to walk   ·   WASD or arrows   ·   Shift to run',5350)
})();
