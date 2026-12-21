/* The painted scroll. A unit on the nearest plane equals a pixel at 1672 x 941. */
(()=>{
'use strict';
const {cos,sin,PI,exp,max,min,abs,floor}=Math;
const {printed,rect,dot,path,polygon}=land;
function painting(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 const paper=c.createPattern(land.paper(),'repeat');
 const cache=new Map(),sim=[];
 // Keep the labour-intensive small marks on reusable sheets.
 const staticArt=(name,art,x,y,l,top,w,h,scale=1,dir=1)=>{
  const edge=x+(dir>0?l:-l-w)*scale;
  if(edge+w*scale<cam.left-5||edge>cam.right+5)return;
  if(!cache.has(name)){
   cache.set(name,printed(w,h,ctx=>{ctx.translate(-l,-top);art(ctx,0)},1.22));
  }
  c.save();c.translate(x,y);c.scale(dir*scale,scale);c.drawImage(cache.get(name),l,top,w,h);
  c.restore()
 };
 function stamp(art,x,y,k=1,dir=1,...args){
  c.save();c.translate(x,y);c.scale(k*dir,k);art(c,...args);c.restore()
 }
 function leaf(x,y,k,dir=1){
  staticArt('plant',wellGarden.plant,x,y,-165,-281,330,289,k,dir)
 }
 const under=(x,y,w,h,color='#55162762')=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
 };
 function figure(art,x,y,k,dir,base,t,...args){
  const w=base*k;
  if(x<cam.left-w*.75||x>cam.right+w*.75)return;
  const cast=.114*w;
  c.save();c.translate(x,y);
  c.scale(1,1);
  polygon(c,[[-.124*w,0],[-.05*w,-.012*w],[.09*w,-.012*w],[.39*w,cast*.27],[.42*w,cast*.28],[.66*w,cast*.51],[.805*w,cast*.68],[.83*w,cast*.77],[.79*w,cast*.82],[.69*w,cast*.77],[.58*w,cast*.73],[.15*w,cast*.24]],'#49152be3');
  under(0,0,w*.165,w*.016,'#44192894');c.restore();
  stamp(art,x,y,k,dir,t,...args)
 }
 // Residents inhabit the same depth and projection as the player.
 function walker(fn,base,start,y,end,speed,ratio,offset){
  sim.push({fn,base,start,end,y,speed,ratio,x:offset,dir:1,wait:0,walk:1,phase:.32})
 }
 walker(peopleArt.water,195,238,536,786,67,130,337);
 walker(quayMen.boatman,295,-1381,541,-350,75,207,-1235);
 walker(quayMen.boatman,295,1930,546,2635,71,207,2233);
 let cam;
 function move(dt){
  for(const a of sim){
   const d=a.dir>0?a.end-a.x:a.x-a.start;
   const step=a.wait<=0?min(d,a.speed*dt*min(1,.22+d/28)):0;
   a.x+=step*a.dir;
   a.phase+=step*(2*PI/a.ratio)*(a.base/196);
   a.walk+=((step>0?1:0)-a.walk)*(1-exp(-14*dt));
   if(a.wait>0){
    a.wait-=dt;
    if(a.wait<=0)a.dir*=-1;
   }else if(d<.03)a.wait=1.51+.59*cos(a.x)
  }
 }
 function canopy(x,y,s,d,t){
  if(x-s*606<cam.right&&x+s*606>cam.left)land.palm(c,x,y,s,d,t)
 }
 function landscape(t){
  land.distance(c,cam,t);
  const D=cam.delta,far=D*.071;
  // The garden and the pepper house have covered fronts on the raised lane.
  const orchard=-2230+far;
  staticArt('grove',wellGarden.grove,orchard,507,-656,-544,1312,552,.97);
  staticArt('grove',wellGarden.grove,4112+far,513,-656,-544,1312,552,.96);
  for(const [x,y,s,d] of [[-2380,495,.86,1],[-1380,493,.69,-1],[-1240,497,.52,-1],[1913,496,.71,1],[2639,499,.7,-1],[2781,490,.82,1],[3695,497,.64,1],[4210,490,.79,-1]]){
   canopy(x+D*.038,y,s,d,t)
  }
  land.wall(c,cam);
  canopy(131+D*.038,518,.925,1,t);
  staticArt('store',spiceArt.store,3020,513,-609,-545,1218,551,.934);
  staticArt('fish',spiceArt.nets,-1010,518,-291,-277,582,288,.96);
  if(cam.left<-1850)stamp(wellGarden.well,-2140,506,1,1,t);
  leaf(-2410,513,.97);leaf(-1930,515,.72,-1);
  staticArt('cloth',pavilionArt.back,0,0,1090,-8,970,549);
  if(cam.right>1090&&cam.left<2060){
   c.save();c.beginPath();c.rect(1270,212,349,315);c.clip();
   stamp(peopleArt.seller,1444,605,1,1,t);c.restore();
   staticArt('goods',pavilionArt.front,0,0,1090,-8,970,553)
  }
  staticArt('pepper',spiceArt.baskets,3220,517,-207,-152,414,163,.99);
  staticArt('pepper',spiceArt.baskets,2764,513,-207,-152,414,163,.77,-1);
  staticArt('goods2',spiceArt.baskets,2379,514,-207,-152,414,163,.57);
  leaf(3717,523,.87);leaf(4125,516,.88,-1);
  if(cam.right>2740&&cam.left<3200){
    figure(quayMen.merchant,2945,545,.779,1,295,t)
  }
 }
 function verge(t,p){
  const D=cam.delta;
  // Deep purple silhouettes slide faster than the player, briefly hiding them.
  const x=-D*.315;
  if(x-536<cam.right&&x+480>cam.left){
   const dist=min(abs(p.x-x-51),abs(p.x-x+448));
   c.save();c.globalAlpha=.17+.83*crossing.clamp((dist-41)/110,0,1);
   staticArt('porch',pavilionArt.porch,x,0,-537,-223,1000,1270);c.restore()
  }
  for(const [where,side,k] of [[-1405,1,.93],[-2663,-1,1],[2055,-1,1.21],[3673,1,1.24],[4610,-1,1.75]]){
   const X=where-(D-(where-840))*.24;
   if(X<cam.left-420||X>cam.right+420)continue;
   leaf(X,1020,k,side);
   leaf(X+87,1014,k*.8,-side)
  }
  for(const [u,k] of [[-950,.71],[2620,.78],[3710,.69]]){
   const X=u-(D-(u-836))*.24;
   if(X<cam.left-210||X>cam.right+210)continue;
   under(X+51,976,243,36);
   staticArt('pepper',spiceArt.baskets,X,992,-207,-152,414,163,k)
  }
 }
 function draw(p,view,t,goal=null){
  cam={...view,right:view.left+view.width,delta:view.left+view.width/2-836};
  const {left:L,right:R,top:T,width:W,height:H}=cam;
  c.save();
  c.setTransform(canvas.width/W,0,0,canvas.height/H,-L*canvas.width/W,-T*canvas.height/H);
  c.lineJoin=c.lineCap='round';
  landscape(t);
  land.lane(c,cam);
  const people=[];
  for(const a of sim){
   if(a.x<L-135||a.x>R+135)continue;
   people.push({y:a.y,draw:()=>figure(a.fn,a.x,a.y,195/a.base,a.dir,a.base,t,a.phase,a.walk)})
  }
  if(goal){
   const {x,y}=goal;
   c.save();c.translate(x,y);c.scale(1,.37);c.rotate(.31*t);
   for(let i=0;i<8;i++){
    path(c,'M0 1 Q-13 13 0 25 Q13 13 0 1',null,'#fff1bc',2);
    c.rotate(PI*.25)
   }
   c.restore()
  }
  const z=crossing.into(p.y),steps=z>0&&z<1;
  const bounce=steps?4.41*sin(2*PI*z*9):0;
  people.push({y:p.y,draw:()=>figure(drawCourier,p.x,p.y+bounce,crossing.sz(p.y),p.dir,345,t,p.phase,p.gait,p.run,p.rise)});
  people.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  verge(t,p);
  c.restore();
  c.save();
  c.fillStyle=paper;c.fillRect(0,0,canvas.width,canvas.height);c.restore();
 }
 return {draw,move};
}
window.painting=painting;
})();
