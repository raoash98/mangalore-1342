/* Life on the quay. Movement and collisions are in the same local metres as the port. */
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
 const boat=resident('Boatman',9.24,16.75,PI-.09,.62,(t,a)=>boatmanParts(a.step,a.walking,t,a.attention));
 const carrier=resident('Carrier',7.47,6.01,.054,.58,(t,a)=>carrierParts(a.step,a.gait,t));
 let clock=0;
 function stroll(actor,lo,hi,path,dir,rate,pace){
  Object.assign(actor,{step:.27,gait:1,walking:true});
  let rest=0;
  return (dt,player)=>{
   const a=actor.pos;
   rest=max(0,rest-dt);
   const remaining=dir>0?hi-a[1]:a[1]-lo;
   const speed=(rate+.027*sin(clock*1.38))*(.29+.71*clamp(remaining/.48,0,1));
   const y=clamp(a[1]+dir*speed*dt,lo,hi),x=path(y);
   let aim=atan2((path(y+.02)-path(y-.02))*25*dir,dir);
   if(rest>1.23)aim=-1.49;
   const delta=turn(actor.yaw,aim);
   actor.yaw+=clamp(delta*(1-exp(-7*dt)),-dt*2.6,dt*2.6);
   const blocked=distance(player,[x,y])<.86&&distance(player,[x,y])<distance(player,a);
   const moving=!blocked&&!rest&&abs(delta)<.21;
   if(moving){
    const stride=distance(a,[x,y]);
    actor.step+=stride*pace;
    a[0]=x;a[1]=y;a[2]=height(x,y);
    if(y===lo||y===hi){dir*=-1;rest=2.45+1.25*cos(clock)**2}
   }
   actor.walking=moving;
   actor.gait+=((moving?1:0)-actor.gait)*(1-exp(-dt*15));
  }
 }
 const walkBoat=stroll(boat,12.22,18.61,y=>9.12+.16*cos((y-17)*.78),-1,1.045,5.4165);
 const walkWater=stroll(carrier,4.15,10.12,y=>7.47+.072*(y-6),1,.745,6.041524);
 function update(dt,player){
  clock+=dt;walkBoat(dt,player);walkWater(dt,player);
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
   const active=actor===boat?.42:glance;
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
 return {cast,update,move};
}
