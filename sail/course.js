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
   gaps.push({x,w});arc(x-50,-55,w+105,w>200?108:85,w>200?9:5,true)
  }
  edge=x+w
 }
 function balcony(x,w,y=105,kind='beam'){
  surface(x,w,-y,kind);
  row(x+28,-y-38,max(2,floor(w/44)),42,true)
 }
 function pot(...xs){for(const x of xs)pots.push({x,y:0,style:pots.length%3})}
 // The first stretch teaches one hazard at a time. Each encounter has
 // at least a full run-up without an offscreen obstacle on the landing.
 const hazards=[];
 const high=x=>hazards.push({x,kind:'load'});
 const low=x=>hazards.push({x,kind:'crate'});
 const throwAt=x=>hazards.push({x,kind:'nut'});
 const switchAt=(x,kind,other,bit)=>hazards.push({x,kind,other,bit});
 row(68,-41,3);low(430);high(796);gap(1092,101);
 gap(1490,163,'cloth',750);balcony(1630,233,106);
 gap(2074,256,'elephant',791);balcony(2445,145,115);
 throwAt(2780);pot(3022);
 // A longer crossing requires a glide, then a low line under the sling.
 low(3325);gap(3725,227);high(4177);
 switchAt(4496,'crate','nut',1);
 gap(4860,149,'cloth',822);balcony(5015,260,127);gap(5240,116);
 throwAt(5675);pot(5880);gap(6100,134);high(6525);
 // The grove mixes high and low routes with consecutive throws.
 gap(6802,172,'palm',791);balcony(6983,199,106);gap(7350,119);
 throwAt(7780);switchAt(8132,'nut','load',2);
 gap(8420,150,'palm',787);balcony(8620,175,137);
 high(9020);gap(9304,242);switchAt(9822,'crate','load',1);throwAt(10153);
 // The fishing village keeps the gusts and nets as opportunities to recover.
 gap(10455,252,'wind');gap(10991,207,'net',810);balcony(11172,178,138);
 high(11586);low(11903);gap(12248,263);
 switchAt(12802,'nut','crate',4);gap(13170,170,'net',779);
 high(13660);
 // Keep the sash open across two stacked loads, then drop to the dock.
 low(14036);low(14154);high(14444);gap(14695,255,'elephant',808);
 balcony(15105,166,116);switchAt(15493,'crate','nut',2);
 gap(15797,175,'cloth',774);throwAt(16356);
 gap(16686,152);high(17077);low(17374);
 const last=finish-292;
 surface(edge,last-edge,0,'land',4);gaps.push({x:last,w:finish-last});arc(last-61,-50,380,108,9,true);
 surface(finish,440,0,'ship',4);
 for(const x of [3196,13003,16135])silks.push({x:x-133,y:17,w:248});
 const path=floors.filter(a=>a.kind!=='beam').sort((a,b)=>a.x-b.x);
 return {floors,path,gaps,coins,pots,gusts,silks,hazards}
}
const course=build();
const ease=(a,b,spd,dt)=>a+(b-a)*(1-exp(-spd*dt));
// The same analytic trajectory drives rendering and contact. A coconut
// bounces once before reaching the courier. A red mark predicts the crossing.
function threat(a,g){
 const d=g.x-a.x;
 if(a.kind==='crate')return {x:a.x,y:-30};
 if(a.kind==='load')return {x:a.x+10*sin(g.t*2.6+a.x),y:-120+5*sin(g.t*3.1+a.x)};
 const handX=72,handY=-245;
 const act=d< -184?clamp((d+357)/173)*1.25:min(2,1.25+(d+184)/85);
 const u=(d+184)/129;
 const bounce=(d+55)/104;
 const y=u<1?mix(handY,-17,u*u):-17-26*max(0,sin(PI*clamp(bounce)));
 const x=u<1?a.x+mix(handX,36,u):a.x+36-(d+55)*.66;
 return {x,y,act,live:d>=-184&&d<=126}
}
function session(send=()=>{},variant=0){
 const g={t:0,x:0,y:0,vy:0,v:211,pace:0,rot:0,on:course.path[0],air:0,held:false,heldAt:-10,buffer:0,grace:0,
  glide:0,dive:0,diving:false,gliding:false,jumps:0,phase:0,run:1,squash:0,combo:0,multi:0,graceCombo:0,boost:0,
  lives:3,score:0,points:0,gold:0,pots:0,zone:0,best:0,invuln:0,fall:null,over:false,won:false,hit:0,lastWind:-1,
  cause:'',struck:new Set(),cleared:new Set(),warned:new Set(),wind:0,collected:new Set(),broken:new Set(),used:new Map(),bounced:0,marker:0};
 const {floors,path,pots,gusts}=course;
 const hazards=g.hazards=course.hazards.map(a=>({...a,kind:(a.bit&variant)?a.other:a.kind}));
 const coins=g.coins=course.coins.slice();
 for(const a of hazards){
  if(a.x===14154)continue;
  const tall=a.kind==='load',wide=a.x===14036;
  const n=wide?9:5;
  for(let i=0;i<n;i++){
   const u=i/(n-1),x=a.x-(a.x===430?85:99)+(wide?342:185)*u,y=tall?-40:-65-93*4*u*(1-u);
   if(!coins.some(b=>abs(b.x-x)<23&&abs(b.y-y)<29))coins.push({x,y,value:tall||i!==(n-1)/2?1:3})
  }
 }
 function hurt(cause){
  g.cause=cause;g.lives--;g.combo=0;g.boost=0;g.hit=1;g.invuln=.84;
  fire('hurt',{cause})
 }
 function avoid(){
  for(const a of hazards){
   const d=g.x-a.x;
   if(d< -400||g.struck.has(a)||g.cleared.has(a))continue;
   if(d>84){
    g.cleared.add(a);
    if(d<92&&g.invuln<0){flow(90);fire('dodge',{a})}
    continue
   }
   if(g.invuln>0||g.y>15)continue;
   const h=threat(a,g),dx=abs(h.x-g.x);
   const hit=a.kind==='load'?dx<45&&g.y-83<h.y:
    a.kind==='crate'?dx<34&&g.y>-51:
    h.live&&dx<27&&g.y>h.y-13&&g.y-80<h.y+12;
   if(hit){
    g.struck.add(a);hurt(a.kind);
    if(!g.lives){g.over=true;g.score=floor(g.x/6)+g.points;fire('lose');return}
    break
   }
  }
 }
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
  g.held=false;g.gliding=g.diving=false;g.grace=0;g.buffer=0;
  const a=path.find(a=>a.x+a.w>g.x+57&&a.x>=g.x-55)||path[path.length-1];
  const last=a.kind==='ship';
  // Fall back onto the launch pier. A rescue can never board the ship.
  g.fall={t:0,x:g.x,y:g.y,to:last?finish-541:max(a.x+min(a.w*.4,69),g.x+52),a:last?path[path.length-2]:a};
  g.on=null;hurt(last?'ship':'water');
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
   if(u>=1){g.fall=null;g.invuln=.7;land(f.a);if(g.cause==="ship")fire("retry")}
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
  if(!g.fall&&!g.won&&g.lives>0)avoid();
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
window.sailCourse={threat,districts,gates,finish,zone,course,session,clamp,mix}
})();
