/* One gesture, whether the courier is controlled by a thumb or the keyboard. */
(()=>{
'use strict';
const $=s=>document.getElementById(s);
const {min,max,ceil,exp,floor}=Math;
const {course,districts,clamp,session,finish}=sailCourse;
const canvas=$('scene'),board=$('board'),world=sailWorld(canvas),audio=window.sailSound;
const scoreKey='lastSail.quay.best';
const jumpKeys=['Space','ArrowUp','KeyW'];
const nice=n=>n.toLocaleString('en-GB');
const mobile=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const set=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const stateOf=(el,name,yes)=>{if(el.classList.contains(name)!==yes)el.classList.toggle(name,yes)};
let mode='title',game,clock=0,acc=0,prev=-1,stamp=0,ticket=null,source=null,callUntil=0,best=0,high=false,lock=0;
let low=0,quality=1,latestW=0,latestH=0,lastAspect=0;
const hearts=Array.from($('health').children),bar=$('distance').firstElementChild;
try{best=max(0,Number(localStorage.getItem(scoreKey))||0)}catch(_){}
function hint(text,seconds=1.6){
 set($('signal'),text);callUntil=clock+seconds;
}
function hud(){
 const g=game.g;
 for(let i=0;i<3;i++)stateOf(hearts[i],'lost',g.lives<=i);
 set($('value'),nice(g.score));
 set($('streak'),g.combo>=2?g.combo+' chain':'');
 set($('district'),districts[g.zone]);
 stateOf($('signal'),'show',clock<callUntil);
 bar.style.transform='scaleX('+clamp(g.x/finish)+')'
}
function event(id,data,g){
 if(id==='gate')hint(districts[g.zone]+'  ✦  '+(g.zone+1)+' / 5',1.18);
 if(id==='hurt')hint(g.lives===1?'One life left':g.lives===2?'Two lives left':'',g.lives?.91:0);
 if(id==='bounce'&&g.bounced===1)hint('Hold to glide  ·  Release to dive',1.84);
 if(id==='wind'&&g.lastWind===0)hint('Ride the monsoon',1.12);
 if(id==='win'||id==='lose'){
  g.endedAt=clock;source=null;high=g.score>best;callUntil=0;
  best=max(best,g.score);
  try{localStorage.setItem(scoreKey,String(best))}catch(_){}
 }
 if(!reduce||id==='gold'||id==='pot')world.fx(id,data,g);
 audio.update(mode,g.zone,g.combo);
 audio.fx(id==='clean'?'land':id,id==='gold'?g.gold%6:Math.min(5,g.combo))
}
function stage(next){
 source=null;mode=next;board.dataset.state=next;
 const cover=next==='title',play=next==='run',help=next==='help',pause=next==='pause',win=next==='win',over=next==='over';
 const g=game.g;
 $('start').hidden=!cover;$('info').hidden=!cover;
 $('hud').hidden=!play;$('sound').hidden=play;
 $('veil').hidden=cover||play;
 audio.update(mode,g.zone,g.combo);
 if(cover){
  set($('record'),best?'Best  '+nice(best):'');
  $('teaser').innerHTML=mobile?'Tap to jump <em>✦</em> Hold to glide':'Click to jump <em>✦</em> Hold to glide'
 }else if(!play){
  set($('heading'),help?'Catch the ship':pause?'Paused':win?'Aboard!':'Missed the ship');
  set($('chapter'),help?'The Last Sail':districts[g.zone]);
  $('manual').hidden=!help;$('results').hidden=help;
  if(!help){
   set($('tally'),nice(g.score));set($('best'),high&&!pause?'New best score':best?'Best  '+nice(best):'First voyage');
   set($('covered'),floor(clamp(g.x/finish)*100)+'%');set($('loot'),nice(g.gold));set($('chain'),g.best)
  }
  $('again').hidden=!pause;
  set($('continue').querySelector('span'),help?'Play':pause?'Resume':over?'Try again':'Play again');
  if(win||over)lock=performance.now()+130
 }
 prev=-1;acc=0;wake()
}
function reset(){
 game=session(event);world.reset();clock=0;low=0;callUntil=0;lock=0;high=false;
}
function start(){
 reset();stage('run');hud();
 hint(mobile?'Tap to jump across the water':'Click or press Space to jump',2.3);
 audio.fx('start')
}
function home(){reset();stage('title')}
function pause(){
 if(mode==='run'&&!game.g.over&&!game.g.won){
  game.release(true);stage('pause')
 }
}
function resume(){
 if(mode!=='pause')return;
 stage('run');hint(mobile?'Tap to jump':'Click or Space to jump',.96)
}
function trigger(s){
 if(source!==null||performance.now()<lock)return;
 if(mode==='pause'){resume();return}
 if(mode!=='run'){start();return}
 if(game.g.over||game.g.won)return;
 source=s;game.press()
}
function up(s,cancel=false){
 if(mode==='run'&&source===s){game.release(cancel);source=null}
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 e.preventDefault();
 try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 trigger(e.pointerId)
});
addEventListener('pointerup',e=>up(e.pointerId));
addEventListener('pointercancel',e=>up(e.pointerId,true));
canvas.addEventListener('lostpointercapture',e=>up(e.pointerId,true));
board.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const key=e.code;
 if(jumpKeys.includes(key)){
  if(key==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&mode!=='run')return;
  e.preventDefault();if(!e.repeat)trigger(key)
 }
 if(e.repeat)return;
 if(key==='Escape'||key==='KeyP'){
  if(mode==='pause')resume();
  else if(mode==='help')home();
  else pause()
 }
 if(key==='KeyR'&&mode!=='title'&&mode!=='help')start();
 if(key==='Enter'&&!(e.target instanceof HTMLButtonElement)&&mode!=='run')trigger(key);
 if(key==='KeyM')toggleAudio()
});
addEventListener('keyup',e=>up(e.code));
function toggleAudio(){
 const on=audio.toggle();$('sound').setAttribute('aria-pressed',String(on));$('sound').blur();
 if(on)audio.fx('gold',2)
}
$('sound').onclick=toggleAudio;
$('startGame').onclick=start;
$('info').onclick=()=>stage('help');
$('home').onclick=home;
$('again').onclick=start;
$('continue').onclick=()=>{if(performance.now()<lock)return;if(mode==='pause')resume();else start()};
$('pause').onclick=pause;
function resize(){
 const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
 const landscape=w>h?1:-1;
 if(lastAspect&&landscape!==lastAspect)pause();
 lastAspect=landscape;
 // Cap the backing buffer on high-DPI phones. Physics stays at 120 Hz.
 const ratio=min(window.devicePixelRatio||1,2,Math.sqrt((mobile?1340000:2270000)/(w*h)),3840/w,3260/h)*quality;
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(W===latestW&&H===latestH)return;
 latestW=canvas.width=W;latestH=canvas.height=H;
 world.draw(game.g,0,clock,mode==='help'?'title':mode);
 wake()
}
function wake(){
 if(!document.hidden&&ticket==null)ticket=requestAnimationFrame(tick)
}
function tick(now){
 ticket=null;if(document.hidden)return;
 const gap=prev<0?0:max(0,now-prev);
 const playing=mode==='run',cover=mode==='title';
 if(!playing&&now-stamp<(cover&&!reduce?31:92)&&prev>=0){wake();return}
 const dt=min(.085,gap*.001);
 prev=stamp=now;
 const g=game.g;
 if(playing){
  clock+=dt;
  if(!g.won&&!g.over){
   acc+=dt;
   while(acc>=1/120){
    game.move(1/120);acc-=1/120;
    if(g.won||g.over)break
   }
   if(g.x>finish-472&&g.x<finish-342&&!g.marker){g.marker=1;hint('Jump aboard!',1.68)}
   if(now>0&&g.t>1.2){
    low=gap>24?low+1:max(0,low-1);
    if(low>=30&&quality>.7){quality*=.82;low=0;resize()}
   }
  }else{
   if(g.won){
    g.air*=exp(-21*dt);g.glide*=exp(-20*dt);g.dive*=exp(-17*dt);g.squash*=exp(-15*dt);
    g.x+=min(78,dt*124)*clamp((finish+106-g.x)/46)
   }
   if(clock-g.endedAt>(g.won?1.42:.23))stage(g.won?'win':'over')
  }
  hud()
 }else if(cover&&!reduce)clock+=dt;
 world.draw(g,dt,clock,mode==='help'?'title':mode);
 if(playing||cover&&!reduce)wake()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  pause();cancelAnimationFrame(ticket);ticket=null
 }else{prev=-1;resize();wake()}
});
addEventListener('pagehide',pause);
addEventListener('blur',pause);
addEventListener('pageshow',()=>{prev=-1;wake()});
addEventListener('resize',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
home();resize();$('startGame').disabled=false
})();

