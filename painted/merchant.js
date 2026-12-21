/* At the scales. Centimetre mesh profiles and two arm solves, with separate
   pivots for the level pans, beam, finger ring and suspended weights. */
(function(){
'use strict';
const {C,S,PI,T,ink,hair,ivory,paper,buff,ochre,gold,gilt,brass,red,wine,flame,
       v,sub,mul,cross,norm,mix,parts,begin,end,poly,grid,seq,turned,ball,cord,band,gem,mat,chain}=window.portSculptor();
const skin=0x9f5230,brown=0x753922,light=0xb96238,rust=0xb2371b,
      flax=0xf1cb8b,grey=0x695954,silver=0xc9b290,iron=0x493734,orange=0xe8861d;
const ring=(t,r,z,w,x=0,y=0)=>cord(t,seq(24,i=>[x+r*C(T*i/24),y+r*S(T*i/24),z]),w,6,true);
const hoop=(t,r,z,w,x=0,y=0)=>cord(t,seq(18,i=>[x+r*C(T*i/18),y,z+r*S(T*i/18)]),w,6,true);
// Bare feet, ankles and pleated cotton, gathered across the waist.
begin();
for(const d of [-1,1]){
  const x=d*13.3,y=d*3.7;
  turned(skin,[[.18,4.6,9.1,x+d*1.2,y+4],[1.7,5.1,9.9,x+d*1.3,y+4],[3.5,4.8,9.5,x+d*1.2,y+3.8],[6.6,3.8,6,x,y+1],[9.6,3.4,3.9,x,y],[16,3.6,4.2,x,y],[31,5.6,5.7,x*.86,y],[42,5,5.5,x*.84,y]],14);
  for(let j=0;j<5;j++)ball(skin,x+d*(j*1.92-1.1),y+13.8-.54*j,1.65,1.45-.1*j,2.6-.18*j,1.6-.1*j,7,5);
}
const wrap=(p,a,j)=>[p[0]+(.63+1.37*Math.max(0,S(a)))*C(a)*S(16*a-.08*j),p[1]+(1.05+.74*S(a))*S(a)*S(16*a-.08*j),p[2]+2.1*S(a+.4)+.58*S(a*6)];
const skirt=[[17.4,23.7,13.6],[18.4,23.9,13.7],[19.7,24,13.7],[21,23.9,13.65],[22,23.8,13.6],[37,22.9,13.5],[53,21.7,13.3],[68,20.9,14.1],[77,21,15.6],[87,19.4,14.1],[92,17.8,13.9]];
turned((i,j)=>j<2?rust:j===2?gold:j===3?ochre:i%4===2?flax:ivory,skirt,64,wrap);
const garment=seq(14,j=>seq(15,i=>{
  const s=i/7-1,f=j/13;
  return [s*(4+5.5*f)-1+4*f,15.7+1.8*S(12*s+f)+1.7*f,90-74*f+.72*S(8*s)]
}));
grid((i,j)=>j===13?rust:i%4===0?buff:paper,garment.map(row=>row.slice().reverse()),false);
for(let j=0;j<3;j++){
 let z=84+3*j;
 turned(j===0?buff:ivory,[[z-1.6,20.3,15],[z,21.3,16],[z+2.1,20.3,15.1]],26,(p,a)=>[p[0],p[1],p[2]+3.7*C(a)*S(.4+j*1.5)],false)
}
ball(flax,-7,14.6,86.2,5.7,4,4.6);
end('legs');
// Broader torso, shoulder towel with gold selvage and individually tied ends.
begin();
turned(skin,[[-5,17.9,13.8],[1,18.7,14.9],[9,19.3,15.7,0,1.4],[15,18.6,15.3,0,1.6],[22,18,13.8,0,1.4],[31,20.6,13.7],[39,22.1,14.4],[44,21.7,13],[48,18.2,10.7],[51,12.9,8.1],[54,7.4,7.1],[64,6.5,6.3]],24);
for(const d of [-1,1]){
 ball(skin,d*9.5,9.22,34.8,8.42,4.56,5.14,13,7);
 ball(brown,d*10.9,13.62,34.2,.88,.51,.66,7,4);
}
ball(brown,0,16.96,10,.75,.45,1);
const necklace=i=>{let a=T*i/36;return [12.3*C(a),13*S(a)+1,49.8-4.6*S(a)]};
cord(gold,seq(36,necklace),.54,6,true);
for(let i=0;i<36;i+=2)ball(gilt,...necklace(i),.86,.88,.93,7,4);
gem(0,14.5,45.1,2.1,wine);
const path=[[13,-16,-25],[13,-16,-23],[13,-16,-21],[13,-16,-18],[13,-15,-3],[12,-14,10],[12,-13,25],[12,-13,39],[13,-10,48],[13,-6,51],[13,0,52.1],[13,6,50.8],[13,11.9,46],[13,13.6,40],[13,14,32],[12,14.7,24],[11,16.9,13],[10,16,4],[10,16.1,-3],[10.7,17.3,-18],[10.7,17.6,-22],[10.7,17.7,-24],[10.7,17.7,-26],[10.8,17.7,-28]];
const towel=path.map(([x,y,z],j)=>seq(17,i=>{
 const u=i/8-1,w=.95*S(11*u-.2*j)+.22*C(j);
 return [x+u*6.4,y+(y>0?1:-1)*w-1.75*u, z+(j>=8&&j<=12?w:0)+.7*S(4*u)];
}));
grid((i,j)=>i===1||i===15||j===1||j===22?gold:i===3||i===13||j===2||j===21?flame:i%4===2?wine:rust,towel,false);
for(const row of [towel[0],towel.at(-1)])for(let i=0;i<17;i+=2)cord(i%4?gold:rust,[row[i],v(row[i],[.46*S(i),.06,-2.8-.45*C(i)])],.29);
end('body');
// Angular profile, curved eye paint, silver beard and a wrapped saffron cap.
begin();
turned(skin,[[-10,4.3,5.9,0,2.5],[-7.5,7.2,8.1,0,1.8],[-4.2,8.6,9.6,0,.86],[1.2,9.21,10.1,0,.33],[7.2,9.4,10.14],[12,7.2,8.3],[14,3.6,4]],24);
ball(iron,0,-4.7,1.3,9.58,7.25,10.7,18,8);
turned((i,j)=>i%5===0?silver:i%3===0?grey:0x94806a,[[-14.5,3.33,4.3,0,4.28],[-12.8,6.56,6.9,0,3.2],[-8,8.65,9.63,0,1.9],[-5.6,8.9,9.12,0,1.65],[-2.8,9,8.7,0,.12]],32,(p,a)=>[p[0],p[1],p[2]+.47*S(14*a)-1.23*S(a)]);
for(const d of [-1,1]){
 const eye=(t,k,o)=>{
  const pts=seq(16,i=>{
   const a=T*i/16,x=4.46+k*3.53*C(a);
   return [x*d,.33+10.16*Math.sqrt(1-(x/9.29)**2)+o,1.55+k*1.54*S(a)*(.69+.31*Math.abs(S(a)))+.13*(x-4.46)]
  });
  for(let j=0;j<16;j++)poly([[4.46*d,9.3+o,1.55],pts[j],pts[(j+1)%16]],t);
 };
 eye(ink,1.14,.12);eye(paper,.866,.36);
 ball(ink,d*4.38,9.49,1.52,1.27,.92,1.45,12,6);
 ball(ivory,d*4.1,10.28,1.91,.36,.31,.33,7,5);
 cord(iron,[[1.25*d,10.44,4.07],[3.7*d,9.82,4.98],[6*d,8.37,5.23],[7.97*d,5.41,4.65]],[.41,.82,.72,.24],6);
 cord(brown,[[d*3,10.22,-.47],[d*5,9.26,-.92],[d*7,7.62,-.59]],[.12,.22,.12]);
 ball(skin,9.03*d,-.18,-1.58,2.14,1.32,3.96);
 ball(brown,9.68*d,.59,-1.48,1.27,.78,2.23);
 ball(gold,9.73*d,.81,-4.58,1.13,1.26,1.17);
 cord(gold,seq(18,i=>[d*(10.1+1.29*C(i*T/18)),2.34*C(i*T/18),-7+2.72*S(i*T/18)]),.49,6,true);
 for(let j=0;j<5;j++)cord(j%2?grey:silver,[[d*(8.65+.16*j),2-j*1.1,6],[d*(8.94+.16*j),1.9-j*.82,-.19],[d*(8.72+.14*j),3.7-j*.7,-5]],.56);
 for(let i=0;i<=7;i++){
  const a=i*.18;cord(i%3===0?grey:i%2?silver:0x968873,
   [[d*8.75*S(a),1.77+9.71*C(a),-6.76+1.56*S(a)],[d*8.26*S(a),2.43+9.16*C(a),-9.48+1.6*S(a)],[d*6.27*S(a),3.74+6.65*C(a),-13.89+2.65*S(a)]],[.76,.75,.29])
 }
}
turned(light,[[-3.63,1.69,1.7,0,10.36],[-2.48,1.5,2.6,0,11.55],[-1.16,1.31,2.36,0,10.87],[3.3,.83,.69,0,9.95]],10);
cord(ink,[[-2.3,11.67,-6.72],[0,12.09,-6.37],[2.3,11.67,-6.72]],.38);
for(const d of [-1,1]){
 ball(brown,d*1.42,11.68,-3.02,.84,.77,.46);
 cord(grey,[[0,10.85,-4.73],[d*2.3,10.94,-4.9],[d*4.3,10.13,-5.38],[d*6.14,9.03,-5.08]],[.77,1.17,1.01,.5],7);
 cord(silver,[[0,11.39,-4.54],[d*2.51,11.83,-4.9],[d*4.61,10.87,-5.25],[d*6.4,9.03,-4.99]],[.18,.41,.33,.23]);
}
turned(orange,[[5.7,10.33,11.56],[9,12.59,13.01],[14.85,12.4,12.98],[17.8,9.94,10.68],[18.83,4.17,5.11]],24);
for(const [z,w,t,tilt,r] of [[7.13,2.63,ochre,-.065,12.3],[8.86,3.21,gold,-.103,12.88],[10,1.15,brass,-.1,13.1],[11.57,3.51,orange,.19,13.4],[12.78,.69,gilt,.186,13.6],[14.42,2.84,gold,-.081,12.61],[16.26,1.43,brass,-.089,11.51],[17.54,1.8,orange,-.09,10.61]]){
 turned(t,[[z-w*.5,r-.69,r],[z-w*.3,r,r+.7],[z+w*.27,r,r+.69],[z+w*.5,r-.81,r-.05]],24,p=>[p[0],p[1]-.42,p[2]+tilt*p[0]],false);
}
end('head');
// Limbs. Each long bone points down its local minus-Z axis.
for(const side of [-1,1]){
 begin();
 ball(skin,0,0,-.82,6.65,6.54,6.81,12,8);
 turned(skin,[[-29,4.21,4.23],[-24,4.43,4.63],[-15,5.78,5.92],[-5.1,6.18,6.12],[.4,6.44,6.45]],14);
 band(brass,-11.2,6.42,6.55,3.68);
 band(gold,-11.22,6.54,6.68,2.6);
 band(gilt,-10.53,6.65,6.8,.53);
 end('upper'+side);
 begin();
 ball(skin,0,0,0,4.51,4.47,4.5,11,6);
 turned(skin,[[-25,2.6,2.74],[-18.4,3.16,3.24],[-9,4.4,4.6],[-4,4.8,4.84],[.15,4.4,4.49]],13);
 band(brass,-22,3.3,3.45,2.4);
 band(gold,-22,3.48,3.58,1.57);
 band(gilt,-19.8,3.65,3.73,.95);
 end('lower'+side);
}
begin();
ball(skin,-3.2,-1.61,1.01,4,3.29,3.6,11,7);
for(let j=0;j<4;j++){
 const z=j*1.6-1.85;
 cord(skin,[[-3.23,.55,z],[-1.22,2.18,z],[1.22,1.28,z],[1.86,-.19,z],[1.48,-1.31,z]],[1.21,1.06,1.01,.93,.69],7)
}
cord(skin,[[-5.9,-3,1],[-3.61,-3.41,3.7],[-.1,-2.49,4.15],[1.78,-1.54,2.88]],[1.7,1.59,1.24,.93],7);
band(gold,-.21,1.06,1.1,1.05,8,1.88,-.18);
end('grip');
begin();
ball(skin,1.5,-3.2,-1,4.71,5.61,2.1,12,7);
for(let j=0;j<4;j++){
 const x=j*1.8-1.4;
 cord(skin,[[x,-2.9,-1],[x,1.88,-1],[x-.3,5.2,-.82],[x-.84,7.81-.4*Math.abs(j-1),.35]],[1.22,1.19,.926,.662],7);
}
cord(skin,[[4.22,-4.05,-1.7],[6.23,-2.91,-1.37],[7.31,-.87,-.89],[7.69,1.65,.35]],[1.6,1.48,1.24,.86],7);
end('palm');
// Brass suspension ring, beam and fulcrum.
begin();
hoop(gold,4.1,-2.6,.72);
hoop(gilt,4.1,-2.6,.22,0,.61);
turned(brass,[[-12.2,.86,.89],[-10,1.28,1.3],[-9,2.1,2.2],[-7.43,1.23,1.24],[-6.3,.76,.76]]);
band(gold,-9.4,2.09,2.12,.92);
end('lift');
const half=23.6;
begin();
cord(brass,[[-half,0,0],[-5,0,0],[0,0,0],[5,0,0],[half,0,0]],[.87,1.26,1.63,1.26,.87],8);
cord(gold,[[-half,.77,.24],[0,1.35,.24],[half,.77,.24]],.59,6);
for(const d of [-1,1]){
 ball(gold,d*half,0,0,1.55,1.5,1.54);
 ball(gilt,d*half,1.18,.24,.72,.58,.73);
 gem(0,1.51*d,0,2.48,wine);
}
end('beam');
for(const d of [-1,1]){
 begin();
 for(let j=0;j<3;j++){
  const x=10.15*C(T*j/3+PI*.5),y=10.15*S(T*j/3+PI*.5);
  cord(ochre,[[0,0,0],[x,y,-26.1]],.355,6);
  cord(gold,[[0,.2,0],[x,y+.23,-26.1]],.19,5);
  ball(gold,x,y,-26,1,1,.97);
 }
 turned((i,j)=>[brass,orange,gold,gilt,brass,ochre,brass][j],
 [[-32.2,2.2,2.2],[-31.5,5.93,5.93],[-30.37,8.29,8.29],[-28.32,9.82,9.82],[-26,10.65,10.65],[-26.17,9.87,9.87],[-28.77,8.39,8.39],[-31.54,3.28,3.28]],24,null,false);
 ring(gilt,10.48,-26,.46);
 ring(brass,10.23,-27.21,.37);
 if(d<0){
  ball(ink,0,0,-26.68,9.07,9.07,5.72,16,8);
  for(let n=0;n<82;n++){
    const r=8.82*Math.sqrt(n/82),a=n*2.399963;
    ball([ink,hair,iron,0x2c2118][n%4],r*C(a),r*S(a),-26.5+5.76*Math.sqrt(1-(r/9.13)**2),1.04,1.06,.99,6,4)
  }
 }else for(let i=-1;i<=1;i++){
  const x=4.8*i,y=i===0?3:-1.51;
  turned(brass,[[-30.5,2.53,2.53,x,y],[-27.38,2.82,2.82,x,y],[-25.03,1.46,1.46,x,y],[-24.52,1,1,x,y]]);
  band(gold,-26.88,2.69,2.69,1,12,x,y);ball(gilt,x,y,-24.64,1.51,1.52,1.19);
 }
 end('pan'+d)
}
function rod(a,b){
 const z=norm(sub(a,b)),x=norm(cross([0,1,0],z)),y=cross(z,x);
 return new Float32Array([...x,0,...y,0,...z,0,...mul(a,.01),1]);
}
window.merchantParts=function(time,attention=0){
 const out=[],add=(id,matrix)=>{out.push({...parts[id],matrix});return matrix};
 const q=.83*time, lift=.5-.5*C(q), breath=.42*S(2.41*time), stance=-.043-.06*(1-lift), look=(1-.85*attention);
 add('legs',mat(0,0,0));
 const torso=add('body',mat(0,0,87.2+breath,stance,.014*S(q),.023*S(q+.3)));
 add('head',chain(torso,0,1.48,64,-.26*look+.07*lift,.041*S(q-.3),(.17+.31*S(q+.74))*look));
 const arm=(d,wrist)=>{
   const shoulder=[0,1,2].map(k=>100*torso[12+k]+20.4*d*torso[k]+43.45*torso[k+8]);
   const vector=sub(wrist,shoulder),l=Math.hypot(...vector),n=norm(vector),bend=[d*.81,-.35,-1];
   const along=(l*l+29*29-25*25)/(2*l),delta=Math.sqrt(Math.max(.02,29*29-along*along));
   const elbow=v(v(shoulder,n,along),norm(cross(n,cross(bend,n))),delta);
   add('upper'+d,rod(shoulder,elbow));add('lower'+d,rod(elbow,wrist));
 };
 const grip=[-7.4+1.13*S(q+.2),43.87+1.84*lift,137+16*lift+.24*breath];
 const raise=add('grip',mat(...grip));
 arm(-1,v(grip,[-5.11,-3.1,-.3]));
 add('lift',raise);
 const tilt=.122*S(2*q+.42)+.042*S(4.84*time)*(.62+.38*C(q)),
       swivel=.081*S(q-.34),sway=.033*S(q*3+.17);
 const beam=add('beam',chain(raise,0,0,-12.2,0,tilt,swivel));
 for(const d of [-1,1]){
  const pos=[0,1,2].map(i=>100*beam[i+12]+d*half*beam[i]);
  add('pan'+d,mat(...pos,0,0,swivel+sway));
  if(d>0){
    const palm=v(pos,[0,-1.46-2.68*lift,-33.35-3.1*lift]);
    add('palm',mat(...palm));
    arm(1,v(palm,[2.5,-6.55,-1.14]))
  }
 }
 return out;
};
})();
