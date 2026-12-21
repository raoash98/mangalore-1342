/* Orthographic walk surfaces. x runs along the port, y runs into the painting.
   The two walkable terraces are linked by sloping flights, with an automatic
   approach if the player walks directly up to a riser. */
(()=>{
'use strict';
const {min,max,hypot,exp,abs,sign,PI}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)),approach=(a,b,r,dt)=>a+(b-a)*(1-exp(-r*dt));
const stairs=land.stairs;
const front=749,back=548,lo=-2510,hi=4220;
const into=y=>clamp((front-y)/(front-back),0,1),mid=(x,y)=>x+105*into(y);
const width=y=>184-37*into(y);
function nearby(x,y,extra=0){return stairs.find(s=>abs(mid(s,y)-x)<width(y)+extra)}
const pads=[{name:'The well',x:-2205,y:825},{name:'Fishing steps',x:-868,y:805},{name:'Harbour',x:550,y:815},{name:'Cloth market',x:1522,y:813},{name:'Pepper court',x:3050,y:818}];
const sz=y=>.54+clamp((y-509)/314,0,1.28)*.47;
function person(){return {x:550,y:815,dir:1,gait:0,run:0,phase:0,vx:0,vy:0,step:0,rise:0}}
function arrival(p,i){
 const spot=pads[i];Object.assign(p,person(),{x:spot.x,y:spot.y,dir:i===3?-1:1})
}
function route(p,x,y){
 x=clamp(x,lo,hi);y=clamp(y,516,887);
 const queue=[],go=(x,y)=>queue.push({x,y});
 const from=nearby(p.x,p.y,7),to=nearby(x,y);
 // A blocked manual step leaves the player exactly on a terrace edge.
 // Only points strictly between the two edges require a stair.
 function bay(Y){return Y<=back?0:Y>=front?2:1}
 if(bay(y)===1&&!to)y=y<(back+front)/2?535:799;
 let start=bay(p.y),end=bay(y);
 if(start===1&&from===undefined)start=0;
 if(start===1&&end===1&&to===from){go(x,y);return queue}
 if(start===1){
  start=end===1?(p.y>650?2:0):end;
  go(from+(start===0?105:0),start===0?530:775)
 }
 if(end===1){
  go(to+(start===0?105:0),start===0?530:775)
 }else if(start!==end){
  let best=Infinity,choice;
  for(const s of stairs){
   const d=abs(p.x-(s+(start?0:105)))+abs(x-(s+(end?0:105)))+.17*abs(x-(s+(end?0:105)));
   if(d<best){best=d;choice=s}
  }
  go(choice+(start===0?105:0),start===0?529:766);
  go(choice+(end===0?105:0),end===0?528:771)
 }
 go(x,y);
 return queue
}
function step(p,dt,input,queue,footfall){
 if(!(dt>0))return;
 if(dt>1/45){
  const n=Math.ceil(dt*60);
  for(let i=0;i<n;i++)step(p,dt/n,input,queue,footfall);
  return;
 }
 const x=p.x,y=p.y;
 let {u,v,fast}=input;
 if(queue.length){
  let a=queue[0],d=hypot(a.x-x,(a.y-y)*1.32);
  while(queue.length>1&&d<13){queue.shift();a=queue[0];d=hypot(a.x-x,(a.y-y)*1.32)}
  if(d<1.5){
   queue.shift();
   p.x=a.x;p.y=a.y;p.vx=p.vy=0;
   p.gait=approach(p.gait,0,19,dt);p.run=approach(p.run,0,11,dt);p.rise=approach(p.rise,0,13,dt);
   return;
  }
  const speed=queue.length===1?clamp(d/(46+42*fast),.055,1):1;
  u=(a.x-x)/d*speed;v=1.32*(a.y-y)/d*speed;
  fast=max(fast,clamp((d-300)/300,0,.78));
 }
 let travel=hypot(u,v),factor=max(1,travel);
 const scale=sz(y),speed=(252+263*fast)*scale;
 const damp=travel>.005?(queue.length?22:16):27;
 p.vx=approach(p.vx,u/factor*speed,damp,dt);
 p.vy=approach(p.vy,v/factor*speed/1.32,damp,dt);
 let X=x+p.vx*dt,Y=clamp(y+p.vy*dt,511,890);
 const stair=nearby(x,y,.25);
 if((Y<front&&Y>back)||(y<front&&y>back)){
  // Along a flight, left/right and up/down both move the traveller.
  // Crossing a landing returns full lateral control immediately.
  if(stair===undefined){
   Y=y>=front?max(front,Y):min(back,Y);
  }else{
   if(!queue.length){
    if(abs(v)<.22&&abs(u)>=abs(v)&&abs(p.vx)>abs(p.vy)*1.3&&y>back&&y<front){
     Y=clamp(y-p.vx*dt*.67,back-5,front+5);
     X=x+p.vx*dt*.32
    }else X+=105*(into(Y)-into(y))
   }
   const m=mid(stair,Y),w=width(Y)-.1;
   X=clamp(X,m-w,m+w)
  }
 }
 const f=into(Y);
 p.x=clamp(X,lo,hi);p.y=Y;
 const dx=p.x-x,dy=Y-y;
 const along=hypot(dx,dy*1.34)/scale,rate=along/dt;
 if(abs(dx)>.026)p.dir=sign(dx);
 else if(abs(dy)>.04&&f>0&&f<1)p.dir=-sign(dy);
 p.gait=approach(p.gait,clamp(rate/115,0,1),19,dt);
 p.run=approach(p.run,clamp((rate-257)/258,0,1),11,dt);
 p.rise=approach(p.rise,f>0&&f<1?clamp(-dy/dt/170,-1,1):0,13,dt);
 if(rate>2){
  const old=Math.floor(p.phase/PI);
  p.phase+=2*PI*along/(324+161*p.run);
  if(old!==Math.floor(p.phase/PI))footfall();
 }
}
function view(p,w,h,zoom=1){
 const ratio=w/h;
 const narrow=clamp((1.67-ratio)/1.15,0,1);
 const base=min(1.31,max(.79,1.777/ratio)**.32);
 const height=941*base/zoom/(1+into(p.y)*.15);
 const width=min(2980,height*ratio);
 const at=p.x+(286*(1-narrow)+width*.09*narrow)*(p.look??p.dir);
 const left=clamp(at-width/2,-2740,4490-width);
 const top=clamp((941-width/ratio)*.68-into(p.y)*80,-201,243);
 return {left,top,width,height:width/ratio}
}
function camera(cam,desired,dt){
 const g=1-exp(-dt*5.7);
 cam.width+=(desired.width-cam.width)*g;cam.height+=(desired.height-cam.height)*g;
 cam.left+=(desired.left-cam.left)*g;cam.top+=(desired.top-cam.top)*g;
 const margin=.23*cam.width;
 cam.left=clamp(cam.left,desired.left-margin,desired.left+margin);
}
window.crossing={lo,hi,front,back,into,nearby,width,mid,sz,clamp,person,arrival,route,step,view,camera,pads};
})();
