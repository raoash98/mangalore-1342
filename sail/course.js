/* The Last Sail. Fixed-time simulation, independent of the viewport.
   World origin is the courier's feet on the quay, positive y down. */
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,floor,hypot,exp}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const districts=['Spice market','Temple roofs','Coconut grove','Fishing village','The harbour'];
const gates=[0,3260,6790,10380,14120,18000],finish=gates[5];
const zone=x=>x<gates[1]?0:x<gates[2]?1:x<gates[3]?2:x<gates[4]?3:4;
function build(){
 const floors=[],coins=[],pots=[],gusts=[],gaps=[],silks=[];
 function surface(x,w,y=0,kind='land',style=zone(x+w/2)){
  const a={x,w,y,kind,style,id:floors.length};
  floors.push(a);
  return a
 }
 function gold(x,y,value=1){if(!coins.some(a=>abs(x-a.x)<22&&abs(y-a.y)<21))coins.push({x,y,value})}
 function row(x,y,n,step=42,gem=false){
  for(let j=0;j<n;j++)gold(x+j*step,y,gem&&j===n-1?3:1)
 }
 function arc(x,y,w,h,n=5,gem=false){
  for(let i=0;i<n;i++)gold(x+w*i/(n-1),y-4*h*i*(n-1-i)/(n-1)**2,gem&&i===(n-1)/2?3:1)
 }
 let edge=-820;
 function gap(x,w,kind='',power=0){
  const i=zone(x);
  if(x<edge)throw Error('overlap at '+x);
  if(x>edge)surface(edge,x-edge,0,'land',i);
  if(kind){
   if(kind==='wind'){
    gusts.push({x:x-60,w:w+143,y:-116});gaps.push({x,w,wind:true});
    arc(x-21,-64,w+76,91,7,true)
   }else{
    const a=surface(x,w,kind==='elephant'?0:6,kind);
    a.power=power||755;
    if(kind==='elephant'){
     a.trigger=x+200;row(x+31,-42,4,42);
    }else a.trigger=x;
    const r=a.trigger,speed=221+65*x/finish,reach=speed*.89;
    arc(r+8,-39,reach,a.power*a.power/3300,7,true)
   }
  }else{
   gaps.push({x,w});arc(x-50,-55,w+105,85,5,true)
  }
  edge=x+w
 }
 function balcony(x,w,y=105,kind='beam'){
  surface(x,w,-y,kind);
  row(x+28,-y-38,max(2,floor(w/44)),42,true)
 }
 function pot(...xs){for(const x of xs)pots.push({x,y:0,style:pots.length%3})}
 // The spice market teaches a plain leap before the first sewn canopy.
 row(58,-38,3);pot(194);gap(472,89);
 // Leave enough ground between a drop and the next jump for a fresh tap.
 gap(970,153,'cloth',756);balcony(1108,244,107);
 gap(1496,105);pot(1763);
 gap(2000,256,'elephant',810);balcony(2360,149,126);
 gap(2675,105);pot(2896);gap(3095,130,'cloth');
 // Temple rooftops. The lower course remains open beneath the lintels.
 balcony(3234,217,114);balcony(3551,223,184);gap(3615,112);
 pot(3896);gap(4120,117);
 gap(4495,130,'cloth',826);balcony(4635,268,137);balcony(4985,182,210);
 gap(4868,126);pot(5148);gap(5362,114);
 gap(5730,256,'elephant',826);balcony(6092,278,123);
 gap(6359,136);pot(6610);
 // The grove. Fronds are springs. The top trail is a chain of branches.
 gap(6825,179,'palm',806);balcony(7025,271,121);balcony(7340,270,199);
 gap(7300,123);gap(7730,195,'palm',785);
 gap(8235,133);pot(8465);
 gap(8615,182,'palm',822);balcony(8824,193,128);
 gap(9032,187,'palm',795);balcony(9240,229,148);balcony(9550,323,221);
 gap(9450,133);gap(9880,150);pot(10167);
 // First gust can be ridden without jumping. Longer leaps follow it.
 gap(10455,252,'wind');gap(11003,210,'net',810);
 balcony(11205,252,138);gap(11421,134);pot(11685);
 // Even a late landing on a spring needs time to settle before the next gap.
 gap(11930,263,'wind');gap(12360,175,'net',753);
 gap(12830,145);gap(13167,188,'net',810);
 balcony(13355,308,121);gap(13655,146);pot(13923);
 // Quayside, then across the sails to the departing dhow.
 gap(14203,158);gap(14670,255,'elephant',828);
 balcony(15075,221,135);gap(15125,149);pot(15402);
 gap(15515,189,'cloth',805);gap(16058,149);
 gap(16476,242,'wind');gap(17010,162,'net',761);
 balcony(17192,194,107);gap(17408,149);pot(17658);
 const last=finish-173;
 surface(edge,last-edge,0,'land',4);gaps.push({x:last,w:173});arc(last-54,-56,273,90,7,true);
 surface(finish,440,0,'ship',4);
 for(const x of [5188,12892,16144])silks.push({x:x-139,y:19,w:280});
 const path=floors.filter(a=>a.kind!=='beam').sort((a,b)=>a.x-b.x);
 return {floors,path,gaps,coins,pots,gusts,silks}
}
const course=build();
const ease=(a,b,spd,dt)=>a+(b-a)*(1-exp(-spd*dt));
function session(send=()=>{}){
 const g={t:0,x:0,y:0,vy:0,v:211,pace:0,rot:0,on:course.path[0],air:0,held:false,heldAt:-10,buffer:0,grace:0,
  glide:0,dive:0,diving:false,gliding:false,jumps:0,phase:0,run:1,squash:0,combo:0,multi:0,graceCombo:0,boost:0,
  lives:3,score:0,points:0,gold:0,pots:0,zone:0,best:0,invuln:0,fall:null,over:false,won:false,hit:0,lastWind:-1,
  wind:0,collected:new Set(),broken:new Set(),used:new Map(),bounced:0,marker:0};
 const {floors,path,coins,pots,gusts}=course;
 function fire(id,data={}){send(id,{x:g.x,y:g.y,...data},g)}
 function award(base){g.points+=Math.round(base*(1+min(7,g.combo)*.25))}
 function flow(value){
  g.combo++;g.best=max(g.best,g.combo);g.graceCombo=2.1;g.boost=min(1,g.boost+.25);award(value)
 }
 function jump(){
  g.on=null;g.vy=-640;g.grace=0;g.buffer=0;g.diving=false;g.squash=0;g.jumps++;
  fire('jump')
 }
 function press(){
  if(g.held||g.over||g.won||g.fall)return;
  g.held=true;g.heldAt=g.t;g.diving=false;
  if(g.on||g.grace>0){jump();return}
  g.buffer=.15;
 }
 function release(cancel=false){
  if(!g.held)return;
  g.held=false;
  if(!cancel&&!g.on&&!g.fall&&!g.won&&g.buffer<=0&&g.vy>-212&&(g.gliding||g.t-g.heldAt>=.11)){
   g.diving=true;g.vy=max(g.vy,436);g.buffer=0;fire('dive')
  }
  g.gliding=false;
 }
 function spring(a,hard){
  if(g.used.has(a))return;
  g.used.set(a,g.t);g.bounced++;
  g.vy=-a.power-(hard?78:0);g.on=null;g.grace=0;g.buffer=0;g.squash=1;g.diving=false;
  flow(hard?160:85);fire('bounce',{a,hard})
 }
 function fall(){
  g.lives--;g.combo=0;g.boost=0;g.hit=1;g.held=false;g.gliding=g.diving=false;
  const a=path.find(a=>a.x+a.w>g.x+57&&a.x>=g.x-55)||path[path.length-1];
  g.fall={t:0,x:g.x,y:g.y,to:max(a.x+min(a.w*.4,69),g.x+52),a};
  g.on=null;fire('hurt');
 }
 function land(a){
  const hard=g.diving;
  g.y=a.y;g.vy=0;g.on=a;g.diving=false;g.gliding=false;g.squash=hard?1:.51;g.grace=0;
  if(a.kind==='ship'){
   // The toes can touch nine pixels before the centre. Settle on the deck
   // so a successful landing never freezes short of the finish marker.
   g.x=max(g.x,a.x);g.won=true;g.held=false;g.points+=500*g.lives;return
  }
  if(a.power&&g.x>=a.trigger-3&&!g.used.has(a)){spring(a,hard);return}
  if(a.kind==='beam'||(g.x-a.x<64&&g.invuln<=0)){
   flow(a.kind==='beam'?95:45);fire('clean',{a})
  }else fire('land');
  if(g.buffer>0)jump();
 }
 function move(dt){
  if(g.won||g.over)return;
  g.t+=dt;
  const wasX=g.x,wasY=g.y;
  g.hit=max(0,g.hit-dt*2.9);g.squash=max(0,g.squash-dt*5.7);
  g.invuln-=dt;g.grace-=dt;g.buffer-=dt;g.boost=max(0,g.boost-.21*dt);g.graceCombo-=dt;
  if(g.graceCombo<0)g.combo=0;
  g.v=ease(g.v,211+66*g.x/finish+31*g.boost,3.7,dt);
  if(g.fall){
   const f=g.fall;f.t+=dt;
   if(g.lives<=0){
    g.y+=95*dt;
    if(f.t>.36){g.over=true;fire('lose')}
    return
   }
   const u=clamp((f.t-.11)/.71);
   g.x=mix(f.x,f.to,u);g.y=mix(f.y,f.a.y,u)-sin(u*PI)*148;g.vy=-600*cos(u*PI)+144;
   g.glide=0;g.dive=0;
   if(u>=1){g.fall=null;g.invuln=.7;land(f.a)}
  }else{
   g.x+=g.v*dt;
   if(g.on){
    const a=g.on;
    if(a.power&&g.x>=a.trigger&&!g.used.has(a)){spring(a,false)}
    else if(g.x>a.x+a.w+4){g.on=null;g.grace=.115;g.vy=23}
   }
   if(!g.on){
    const slot=gusts.findIndex(a=>g.x>=a.x&&g.x<a.x+a.w);
    if(slot!==-1&&slot!==g.lastWind&&g.y>-254){
     g.lastWind=slot;g.wind=.99;g.vy=min(g.vy,-564);g.diving=false;flow(80);fire('wind')
    }
    const sailing=g.held&&!g.diving&&g.t-g.heldAt>.106&&g.vy>=-180;
    if(sailing&&!g.gliding)fire('glide');
    g.gliding=sailing;
    const lift=slot!==-1&&g.wind>0;
    if(lift)g.diving=false;
    g.vy=min(lift?121:sailing?132:880,g.vy+dt*(lift?916:sailing?509:g.diving?2190:1610));
    g.y+=g.vy*dt;
    if(g.vy>=0){
     let a;
     for(const b of floors){
      if(g.x<b.x-9||g.x>b.x+b.w+4||b.y<wasY-.05||b.y>g.y+.01)continue;
      if(!a||b.y<a.y)a=b
     }
     if(a)land(a)
    }
    if(!g.on&&g.y>80)fall()
   }
   for(const a of coins){
    if(a.x<wasX-39||a.x>g.x+39||g.collected.has(a))continue;
    const dy=a.y-g.y;
    if(dy< -106||dy>18||abs(a.x-g.x)>31)continue;
    g.collected.add(a);g.gold+=a.value;award(10*a.value);
    if(a.value>1){g.graceCombo=2.1;g.boost=min(1,g.boost+.084)}
    fire('gold',a)
   }
   for(const a of pots){
    if(g.broken.has(a)||a.x<g.x-9||a.x>g.x+31||g.y< -35||g.y>36)continue;
    g.broken.add(a);g.pots++;flow(65);fire('pot',a)
   }
  }
  const z=zone(g.x);if(g.zone!==z){g.zone=z;fire('gate',{z})}
  g.wind=max(0,g.wind-dt);
  g.glide=ease(g.glide,g.gliding?1:0,18,dt);
  g.dive=ease(g.dive,g.diving?1:0,22,dt);
  g.air=ease(g.air,g.on?0:1,18,dt);
  g.phase+=(g.x-wasX)*2*PI/114;
  g.score=floor(g.x/6)+g.points;
  // The win listener must see the bonus and the last coins on the same tick.
  if(g.won)fire('win');
 }
 return {g,move,press,release}
}
window.sailCourse={districts,gates,finish,zone,course,session,clamp,mix}
})();
