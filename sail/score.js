/* The Last Sail • a six-beat harbour tune. Instruments and sounds are generated
   locally on the first sound gesture. The score uses the audio clock, so its
   pulse doesn't depend on frame rate, display refresh or game time scaling. */
(()=>{
'use strict';
const {min,max,floor,round,sin,cos,exp,PI,random}=Math;
const scale=[0,2,4,7,11],hz=n=>138.5913*2**(floor(n/5)+scale[(n%5+5)%5]/12);
let ac,out,echo,bridge,reed,air,interval,offTimer,enabled=false;
let phase='title',zone=0,combo=0,pulse=0,next=0,wash=0;
let last=Object.create(null);
const live=()=>enabled&&phase!=='pause'&&!document.hidden;

// A jawari-like metallic attack. Damped overtones fade to a pair of gently
// beating strings. Both octaves share one small bank of samples.
function strings(f){
 const rate=24000,frames=rate*2,s=ac.createBuffer(1,frames,rate),x=s.getChannelData(0);
 for(const [partial,level,tau] of [[1,.39,.40],[1.004,.22,.32],[2,.19,.21],[3.004,.11,.17],[4.01,.064,.10],[5.02,.041,.085],[7.038,.049,.062],[9.11,.027,.04]]){
  const a=partial*f*2*PI/rate,r=exp(-1/(tau*rate)),q=2*r*cos(a),d=r*r;
  let u=0,v=sin(-a)*level;
  const n=min(frames,round(7*tau*rate));
  for(let i=0;i<n;i++){x[i]+=u;const w=q*u-d*v;v=u;u=w}
 }
 for(let i=0;i<frames;i++){
  if(i<300)x[i]+=(random()-.5)*.102*(1-i/300);
  x[i]*=min(1,i/56,(frames-i)/600);
 }
 return s
}
function mixer(){
 out=ac.createGain();out.gain.value=.54;out.connect(ac.destination);
 // A single, quiet reflection on strings and flute only.
 echo=null;
 if(ac.createDelay){
  echo=ac.createDelay();echo.delayTime.value=.204;
  const returnLevel=ac.createGain();returnLevel.gain.value=.141;
  echo.connect(returnLevel);returnLevel.connect(out);
 }
}
function make(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw Error('Web Audio unavailable');
 ac=new Audio({latencyHint:'interactive'});
 air=ac.createBuffer(1,72000,24000);
 const data=air.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=2*random()-1;
 bridge=[strings(hz(0)),strings(hz(7))];
 reed=ac.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.18,.084,.016,.023]));
 mixer()
}
function voice(src,volume,reflect=false){
 const node=ac.createGain();node.gain.value=volume;
 src.connect(node);node.connect(out);
 if(reflect&&echo)node.connect(echo);
 return node.gain
}
function pluck(n,t,v,slide=0){
 const s=ac.createBufferSource(),reg=n>=4?1:0,ratio=hz(n)/hz(reg*7);
 s.buffer=bridge[reg];
 s.playbackRate.setValueAtTime(ratio*2**(slide/12),t);
 if(slide)s.playbackRate.exponentialRampToValueAtTime(ratio,t+.071);
 voice(s,v,true);s.start(t)
}
function swell(g,t,attack,d,v){
 g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+attack);
 g.exponentialRampToValueAtTime(.00002,t+d);
}
function tone(f,to,t,d,v,sweep=.05){
 const s=ac.createOscillator();
 s.frequency.setValueAtTime(f,t);
 s.frequency.exponentialRampToValueAtTime(to,t+sweep);
 swell(voice(s,0),t,.004,d,v);
 s.start(t);s.stop(t+d+.01)
}
function hiss(t,d,f,to,v,a=.012){
 const s=ac.createBufferSource(),filter=ac.createBiquadFilter();
 s.buffer=air;filter.type='bandpass';filter.Q.value=.79;
 filter.frequency.setValueAtTime(f,t);
 filter.frequency.exponentialRampToValueAtTime(to,t+d);
 s.connect(filter);swell(voice(filter,0),t,a,d,v);
 s.start(t,random()*(2.99-d),d)
}
function drum(t,bass,v){
 tone(bass?172:356,bass?96:277,t,bass ? .42:.236,v);
 tone(bass?211:562,bass?195:553,t,.129,v*.38);
 hiss(t,.109,bass?940:2450,735,v*.32,.003)
}
function flute(n,t,d,v,from=n){
 const s=ac.createOscillator(),f=hz(n),g=voice(s,0,true);
 s.setPeriodicWave(reed);
 s.frequency.setValueAtTime(from===n?f*.975:hz(from),t);
 s.frequency.exponentialRampToValueAtTime(f*1.009,t+.055);
 s.frequency.linearRampToValueAtTime(f,t+.099);
 for(let i=.14;i<d-.04;i+=.043)s.frequency.linearRampToValueAtTime(f*(1+.006*sin(32*i)),t+i);
 s.frequency.linearRampToValueAtTime(f*.987,t+d);
 g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+.052);
 g.linearRampToValueAtTime(v*.84,t+d*.72);g.linearRampToValueAtTime(0,t+d);
 hiss(t,d,2360,1330,v*.45,.044);
 s.start(t);s.stop(t+d+.01)
}

// Each pair of bars begins with a fingerpicked question. The flute replies in
// the second half. The response changes with the environment.
const calls=[
 [[0,5],[2,6],[3,7],[5,5],[7,3],[9,5],[10,6]],
 [[0,7],[1,6],[3,5],[5,4],[6,3],[8,4],[9,5]],
 [[0,3],[2,5],[3,6],[5,7],[6,6],[8,5],[10,4]]
];
const replies=[
 [[0,7,3],[3,8,2],[5,7,1],[6,6,2],[8,5,4]],
 [[0,8,2],[2,9,1],[3,10,3],[7,8,2],[9,7,3]],
 [[0,6,2],[2,7,1],[3,6,3],[6,5,5]],
 [[0,8,3],[3,7,2],[5,6,1],[6,5,2],[8,4,1],[9,5,3]],
 [[0,7,2],[2,8,1],[3,10,3],[6,9,2],[8,8,1],[9,10,3]]
];
function beat(t){
 const running=phase==='run',i=pulse%12,pair=floor(pulse/24);
 const step=running ? .192-.009*zone:.241;
 if(i===0||i===6)pluck(i===0?-5:-2,t,.17);
 if(i===3||i===10)pluck(i===3?3:0,t+.008,.065);
 if(running){
  if(i===0||i===6||i===8&&zone>0)drum(t,true,i===0 ? .152:.108);
  if(i===3||i===9||i===5&&zone>1||i===11&&zone>2)drum(t+.008,false,i%3 ? .048:.079);
  if(combo>=3&&i%3===2)hiss(t+.013,.13,4950,3710,.034,.003);
  if(combo>=6&&i%3===1)pluck(i<6?8:10,t,.033)
 }
 if(pulse%24<12){
  const cell=calls[(pair+zone)%3].find(a=>a[0]===i);
  if(cell)pluck(cell[1],t+.007,i%3 ? .099:.138,i===0?-1:0)
 }else{
  const response=replies[pair%3===2?2:zone],j=response.findIndex(a=>a[0]===i);
  if(j!==-1){
   const [,n,count]=response[j],prev=j?response[j-1][1]:n;
   flute(n,t+.011,step*count*.97,.078,Math.abs(n-prev)===1?prev:n)
  }
 }
 pulse++;next=t+step
}
function pump(){
 if(!live()||ac.state!=='running')return;
 const t=ac.currentTime;
 if(phase==='title'||phase==='run'){
  if(t>next)next=t+.012;
  while(next<t+.16)beat(next)
 }
 if(wash<t+.1){
  hiss(t+.03,2.84,396,1440,zone>=3 ? .082:.044,.77);
  hiss(t+.42,1.52,1630,514,.022,.34);
  wash=t+2.15+random()*.64
 }
}
function fx(event,pitch=0){
 if(!live()||!ac||ac.state==='closed')return;
 const t=ac.currentTime+.009;
 const limit=event==='wind'?1:event==='land' ? .085:.046;
 if(t-last[event]<limit)return;
 last[event]=t;
 const n=min(5,max(0,round(Number(pitch)||0)));
 switch(event){
  case 'jump':tone(259,478,t,.21,.094,.096);hiss(t,.23,751,2130,.059);break;
  case 'glide':hiss(t,.64,1120,3470,.106,.086);flute(8,t,.39,.049,7);break;
  case 'dive':hiss(t,.31,3040,451,.13,.066);tone(502,173,t,.254,.048,.19);break;
  case 'land':drum(t,true,.092);break;
  case 'bounce':tone(171,479,t,.33,.12,.109);pluck(7+n,t+.056,.191,-2);break;
  case 'pot':
   for(let i=0;i<6;i++){
    const f=724+random()*1610;
    tone(f,f*.91,t+.018*i,.19,.063/(1+i*.26));
   }
   hiss(t,.25,1940,391,.17,.004);break;
  case 'gold':pluck(10+n,t,.16);tone(hz(10+n)*2,hz(10+n)*2,t,.31,.039);break;
  case 'hurt':drum(t,true,.169);tone(303,72,t+.047,.48,.139,.23);break;
  case 'gate':pluck(8,t,.181);pluck(10,t+.094,.162);break;
  case 'wind':hiss(t,1.37,715,2600,.143,.29);hiss(t+.26,.94,1940,792,.105,.22);break;
  case 'start':case 'win':case 'lose':{
   const notes=event==='win'?[3,5,7,8,9,10]:event==='lose'?[7,6,4,0]:[3,5,7];
   notes.forEach((note,i)=>pluck(note,t+i*(event==='start' ? .076:.123),.183));
   if(event==='win')flute(10,t+.62,.91,.104,9);
   break
  }
 }
}
function stop(immediate){
 clearInterval(interval);clearTimeout(offTimer);
 if(!ac||ac.state==='closed')return;
 const t=ac.currentTime;
 out.gain.cancelScheduledValues(t);
 out.gain.setTargetAtTime(0,t,.009);
 const suspend=()=>{if(!live()&&ac.state!=='closed')ac.suspend().catch(()=>{})};
 if(immediate)suspend();else offTimer=setTimeout(suspend,61)
}
function play(){
 clearTimeout(offTimer);clearInterval(interval);
 if(!ac||ac.state==='closed'){
  try{make();last=Object.create(null)}
  catch(_){
   enabled=false;
   if(ac&&ac.state!=='closed'&&ac.close)ac.close().catch(()=>{});
   ac=out=null;return
  }
 }
 if(!live()){stop(true);return}
 next=ac.currentTime+.03;wash=next;
 ac.resume().then(pump).catch(()=>{});
 out.gain.cancelScheduledValues(ac.currentTime);
 out.gain.setTargetAtTime(.54,ac.currentTime,.023);
 interval=setInterval(pump,67)
}
function visibility(){
 if(!enabled)return;
 if(document.hidden)stop(true);else if(live())play()
}
document.addEventListener('visibilitychange',visibility);
window.sailSound={
 toggle(){
  enabled=!enabled;
  try{if(enabled)play();else stop(false)}catch(_){enabled=false;stop(true)}
  return enabled
 },
 update(state,area,chain){
  zone=max(0,min(4,floor(area)||0));combo=chain||0;
  if(phase===state)return;
  const prior=phase;phase=state;
  if(!enabled)return;
  if(phase==='pause'){stop(false);return}
  if(prior==='pause'){play();return}
  if((state==='run'||state==='title')&&ac){
   // A rapid restart must cut off the previous run's end flourish.
   out.gain.setTargetAtTime(0,ac.currentTime,.016);
   mixer();last=Object.create(null);pulse=0;next=ac.currentTime+.22
  }
 },
 fx
}
})();
