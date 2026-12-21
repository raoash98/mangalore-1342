/* Three working residents. Movement and hits are in the same local metres as the port. */
function livingPort(walk,stage){
 const {sin,cos,atan2,hypot,PI,exp,min,max,abs}=Math;
 const clamp=(n,l,h)=>max(l,min(h,n));
 const turn=(a,b)=>atan2(sin(b-a),cos(b-a));
 const height=(x,y)=>stage.ground(x,y,walk.floor(x,y));
 const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
 const cast=[];
 function resident(role,x,y,yaw,radius,pose){
  const actor={role,pos:[x,y,height(x,y)],yaw,radius,attention:0,look:0,pitch:0,focus:0,noticed:false,seed:cast.length*2.47,
   pose(time){
    const parts=pose(time,this);
    // Rotate the head, eyelids and ornaments about the same neck pivot.
    // Multiple pieces can intentionally share a bind matrix.
    const m0=parts.find(part=>/^(head|jasmine|face)$/.test(part.id))?.matrix;
    if(m0){
     const a=cos(this.look),b=sin(this.look),c=cos(this.pitch),d=sin(this.pitch);
     const pivot=[m0[12],m0[13],m0[14]-.073];
     for(const part of parts){
      if(!/^(head|jasmine|face|eyes|sellerEyes|curls|ribbons|turban|lids|eyelids|beard)$/.test(part.id))continue;
      const m=part.matrix=new Float32Array(part.matrix);
      for(let i=0;i<=12;i+=4){
       const origin=i===12;
       const X=m[i]-(origin?pivot[0]:0),Y=m[i+1]-(origin?pivot[1]:0),Z=m[i+2]-(origin?pivot[2]:0);
       m[i]=X*a+(Y*c-Z*d)*b+(origin?pivot[0]:0);
       m[i+1]=-X*b+(Y*c-Z*d)*a+(origin?pivot[1]:0);
       m[i+2]=Y*d+Z*c+(origin?pivot[2]:0);
      }
     }
    }
    return parts;
   }};
  cast.push(actor);return actor;
 }
 resident('Pepper merchant',12.28,9.97,-2.60,.69,(t,a)=>merchantParts(t,a.attention));
 resident('Cloth seller',19.62,23.56,-2.57,.7,(t,a)=>sellerParts(t,a.attention));
 const boat=resident('Boatman',8.52,10.42,PI-.09,.58,(t,a)=>boatmanParts(a.step,a.walking,t,a.attention));
 boat.step=0;boat.walking=true;
 let direction=-1,rest=0,stop=0,clock=0;
 const lo=8.58,hi=16.72;
 const path=y=>8.6+.21*cos((y-8.58)*.78);
 function update(dt,player){
  clock+=dt;
  const a=boat.pos;
  const approach=distance(player,a);
  rest=max(0,rest-dt);stop=max(0,stop-dt);
  const remaining=direction>0?hi-a[1]:a[1]-lo;
  const speed=(1.08+.07*sin(clock*1.38))*(.28+.72*clamp(remaining/.58,0,1));
  let y=a[1]+direction*speed*dt;
  const end=y<lo||y>hi;
  y=clamp(y,lo,hi);const x=path(y);
  let aim=atan2(-.21*.78*sin(.78*(y-8.58))*direction,direction);
  if(stop>0)aim=atan2(player[0]-a[0],player[1]-a[1]);
  else if(rest>1.26)aim=-1.53;
  const delta=turn(boat.yaw,aim);
  boat.yaw+=clamp(delta*(1-exp(-6.2*dt)),-dt*2.7,dt*2.7);
  const obstructed=distance(player,[x,y])<.92&&distance(player,[x,y])<approach;
  const moving=stop===0&&!obstructed&&rest===0&&abs(delta)<.17;
  if(moving){
   const stride=distance(a,[x,y]);
   boat.step+=stride*5.4165;
   a[0]=x;a[1]=y;a[2]=height(x,y);
   if(end){direction*=-1;rest=3.5}
  }
  boat.walking=moving;
  for(const actor of cast){
   const rel=turn(actor.yaw,atan2(player[0]-actor.pos[0],player[1]-actor.pos[1]));
   const separation=distance(actor.pos,player);
   const interest=clamp((4.1-separation)/1.7,0,1)*clamp((1.9-abs(rel))/.47,0,1);
   // Acknowledge the visitor, then alternate between the visitor and the work.
   if(interest>.19&&!actor.noticed){actor.noticed=true;actor.focus=0}
   if(interest<.04)actor.noticed=false;
   if(actor.noticed)actor.focus+=dt;
   const t=actor.focus,shift=actor.seed;
   const interval=6.36+.62*sin(shift+clock*.184);
   const f=t<3.5?t:(t-3.5)%interval+3.5;
   const glance=t<3.5?1-clamp((t-1.88)/.71,0,1):
       clamp((f-4.1)/.65,0,1)*(1-clamp((f-5.72)/.61,0,1));
   const active=actor===boat?stop>0?.98:.42:glance;
   const gaze=interest*active;
   actor.attention+=(gaze-actor.attention)*(1-exp(-4*dt));
   const inclination=atan2(player[2]+1.606-actor.pos[2]-1.536,max(.8,separation));
   const greeting=t<1.21?-.108*sin(PI*clamp((t-.39)/.65,0,1))**2:0;
   const nod=greeting+.018*sin(clock*1.9+shift)+.011*cos(clock*2.9+shift);
   actor.pitch+=(actor.attention*(clamp(inclination,-.21,.2)+nod)-actor.pitch)*(1-exp(-9*dt));
   actor.look+=(actor.attention*clamp(rel,-.65,.65)-actor.look)*(1-exp(-5.2*dt));
  }
 }
 // Project a step onto the tangent of the personal space circle if it would overlap.
 function move(p,dx,dy){
  const x=p[0],y=p[1];
  for(const actor of cast){
   const q=actor.pos,l=hypot(x+dx-q[0],y+dy-q[1]);
   if(l<actor.radius&&l>.00001){
    const k=actor.radius/l-1;
    dx+=(x+dx-q[0])*k;dy+=(y+dy-q[1])*k;
   }
  }
  const d=walk.move(p,dx,dy);
  if(cast.some(o=>distance(o.pos,p)<o.radius-.001)){
   p[0]=x;p[1]=y;return 0;
  }
  return d;
 }
 // Click on a head or body as well as the nearby seal. Ignore people behind a building.
 function project(eye,basis,scale){
  for(const actor of cast){
   const [x,y,z]=actor.pos,dx=x-eye[0],dy=y-eye[1];
   const screen=h=>{
    const dot=i=>basis[i]*dx+basis[i+1]*dy+basis[i+2]*(z+h-eye[2]);
    const depth=dot(6);
    return [.5+dot(0)/(2*depth*scale[0]),.5-dot(3)/(2*depth*scale[1]),depth];
   };
   const foot=screen(0),head=screen(1.77),centre=screen(.91);
   actor.box=null;
   if(centre[2]<.3||centre[2]>10||head[2]<.1||foot[2]<.1)continue;
   if(actor===cast[1]&&eye[1]<18.4)continue;
   const w=.41/(2*centre[2]*scale[0]);
   actor.box=[centre[0]-w,head[1],centre[0]+w,foot[1],centre[2]];
  }
 }
 function hit(x,y){
  let chosen=-1,depth=Infinity;
  cast.forEach((actor,i)=>{
   const box=actor.box;
   if(box&&x>box[0]&&x<box[2]&&y>box[1]&&y<box[3]&&box[4]<depth){chosen=i;depth=box[4]}
  });
  return chosen;
 }
 function findBoatman(){
  stop=7.5;
  const [x,y]=boat.pos;
  const u=x+2.35,v=y-1.06;
  return [u,v,atan2(x-u,y-v),-.288];
 }
 return {cast,update,move,project,hit,findBoatman,greet:()=>stop=Math.max(stop,5.4)};
}
