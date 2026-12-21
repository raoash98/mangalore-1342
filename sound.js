'use strict';
function soundscape(){
 let ctx,mix,lap,wind,buffer,enabled=false,callAt=5,step=.26;
 function hiss(f,q,g){
  const voice=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain();
  voice.buffer=buffer;voice.loop=true;tone.type='bandpass';tone.frequency.value=f;tone.Q.value=q;gain.gain.value=g;
  voice.connect(tone);tone.connect(gain);gain.connect(mix);voice.start(0,Math.random()*3);
  return {gain:gain.gain,tone:tone.frequency}
 }
 function setUp(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination);
  buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*6.98),ctx.sampleRate);
  const b=buffer.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
  wind=hiss(245,.64,.11);lap=hiss(1100,.58,.05);hiss(4500,.64,.009);
 }
 function note(f,peak,t,len,rise,decay){
  const o=ctx.createOscillator(),v=ctx.createGain();
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(peak,t+len*.46);o.frequency.exponentialRampToValueAtTime(f*decay,t+len);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(rise,t+len*.18);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(v);v.connect(mix);o.start(t);o.stop(t+len+.005)
 }
 async function toggle(){
  if(!ctx)setUp();
  if(!enabled)await ctx.resume();enabled=!enabled;
  mix.gain.setTargetAtTime(enabled?.53:0,ctx.currentTime,.14);
  return enabled
 }
 let nextKnock=2.3,nextBell=6,nextCreak=4;
 // A short impact excites several resonances in the timber or bronze.
 function impact(x,y,yaw,sourceX,sourceY,t,f,notes,level,decay,inside){
  const dx=sourceX-x,dy=sourceY-y,dist=Math.hypot(dx,dy);
  const bus=ctx.createGain();
  bus.gain.value=level*(inside?.49:1)/Math.sqrt(1+dist*.42);
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner();pan.pan.value=.87*(dx*Math.cos(yaw)-dy*Math.sin(yaw))/(dist+.2);
   bus.connect(pan);pan.connect(mix)
  }else bus.connect(mix);
  notes.forEach(([ratio,v,d])=>{
   const tone=ctx.createOscillator(),gain=ctx.createGain(),end=t+decay*d;
   tone.frequency.value=f*ratio;gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(v,t+.006);
   gain.gain.exponentialRampToValueAtTime(.00001,end);tone.connect(gain);gain.connect(bus);tone.start(t);tone.stop(end+.04);
  });
 }
 function update(d,inside,distance,x=11,y=5,yaw=0){
  if(!ctx||!enabled)return;
  const t=ctx.currentTime,s=Math.sin,shore=Math.exp(-d*.19),ripple=Math.pow(.5+.32*s(2.33*t)+.18*s(t*3.83+.8*s(t)),2);
  lap.gain.setTargetAtTime((inside?.012:.04+shore*.133)*(.47+1.35*ripple),t,.11);
  lap.tone.setTargetAtTime(692+1170*ripple,t,.19);wind.gain.setTargetAtTime(inside?.057:.109+.026*s(t*.763),t,.24);
  if(t>nextKnock){
   const count=2+Math.floor(Math.random()*3);
   for(let i=0;i<count;i++)impact(x,y,yaw,7.1,31,t+i*.435+.034*Math.random(),172+11*Math.random(),[[1,1,1],[2.41,.39,.57],[4.93,.22,.32],[7,.14,.17]],.093,.452,inside);
   nextKnock=t+8+Math.random()*17
  }
  if(t>nextBell){
   impact(x,y,yaw,26,20.3,t,489,[[1,1,1],[1.021,.29,.88],[2.67,.307,.54],[4.31,.147,.34],[5.67,.096,.16]],.031,3.44,inside);
   nextBell=t+45+50*Math.random()
  }
  if(t>nextCreak){
   impact(x,y,yaw,5.7,17,t,92+14*Math.random(),[[1,1,1],[1.087,.76,.76],[2.07,.36,.77],[3.36,.149,.45]],.092,.84,inside);
   nextCreak=t+4+Math.random()*12
  }
  if(t>callAt){
   callAt=t+9+17*Math.random();const f=1450+460*Math.random()
   note(f,f*1.32,t,.29,inside?.0045:.012,.92);note(f*.96,f*1.16,t+.318,.165,.007,.89)
  }
  step-=distance;
  if(step<=0){
   step=.713;const a=ctx.createBufferSource(),b=ctx.createBiquadFilter(),v=ctx.createGain();a.buffer=buffer;
   b.type='lowpass';b.frequency.value=inside?310:940+Math.random()*410;
   v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.242,t+.018);v.gain.exponentialRampToValueAtTime(.001,t+.18);
   a.connect(b);b.connect(v);v.connect(mix);a.start(t,Math.random()*5,.198);
   note(121,92,t,.149,inside?.095:.055,.55)
  }
 }
 function hide(){if(ctx&&enabled)mix.gain.setTargetAtTime(document.hidden?0:.53,ctx.currentTime,.08)}
 return {toggle,update,hide}
}
