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
 return [x+u*8.14,y+(y>0?1:-1)*w-1.75*u, z+(j>=8&&j<=12?w:0)+.7*S(4*u)];
}));
grid((i,j)=>i===1||i===15||j===1||j===22?gold:i===3||i===13||j===2||j===21?flame:i%4===2?wine:rust,towel,false);
for(const row of [towel[0],towel.at(-1)])for(let i=0;i<17;i+=2)cord(i%4?gold:rust,[row[i],v(row[i],[.46*S(i),.06,-2.8-.45*C(i)])],.29);
end('body');
// Continuous facial envelope. The brow, orbital sockets and cheeks share
// a surface, allowing the eye paint and smile lines to follow the skin.
const levels=[
 [-11.2,3.1,4.1,4.4],[-10.2,4.3,5.8,3.5],[-8.9,5.97,7.2,2.41],
 [-7.1,6.87,8.46,1.73],[-5.4,7.22,9.29,.83],[-3.6,7.39,9.84,.26],
 [-1.9,7.82,10.14,-.19],[-.82,7.69,10.17,-.37],[0,7.51,10.14,-.51],
 [1.25,7.67,10.11,-.22],[2.36,7.92,9.93,-.14],[4.8,7.91,9.93,-.41],
 [7.9,7.39,9.34,-.67],[10.47,5.06,6.33,-.71],[11.44,2.21,2.73,-.7]
];
const gauss=x=>Math.exp(-x*x);
function relief(x,z){
 const u=Math.abs(x);
 return .48*gauss((u-4.4)/2.18)*gauss((z+1.98)/1.54)
     +.48*gauss((u-3.1)/2.76)*gauss((z-1.58)/.72)
     -.55*gauss((u-3.25)/1.67)*gauss(z/.92)
     +.24*gauss(x/1.89)*gauss((z+5.7)/1.32);
}
function faceY(x,z){
 const j=levels.findIndex(p=>p[0]>=z),p=levels[j-1],q=levels[j];
 const f=(z-p[0])/(q[0]-p[0]),w=p[1]+(q[1]-p[1])*f,ry=p[2]+(q[2]-p[2])*f;
 return p[3]+(q[3]-p[3])*f+ry*Math.sqrt(Math.max(.002,1-(x/w)**2))+relief(x,z)
}
const pen=(t,d,series,r,f=.04)=>cord(t,series.map(([x,z])=>[x*d,faceY(x,z)+f,z]),r,6);
begin();
turned(skin,levels.map(([z,a,b,y])=>[z,a,b,0,y]),56,([x,y,z],a)=>[x,y+(S(a)>0?relief(x,z):0),z]);
ball(iron,0,-5.79,1.64,7.96,6.29,9.34,18,9);
for(const d of [-1,1]){
 // Brows, fine creases in the corners and a slight pouch beneath each eye.
 pen(0x46271e,d,[[1.19,1.3],[1.92,1.59],[3.15,1.87],[4.31,1.95],[5.42,1.64],[5.98,1.25]],[.11,.27,.31,.26,.16,.04],.14);
 pen(0x957563,d,[[1.48,1.61],[2.5,1.96],[3.21,2.04],[4.82,2.08]],[.03,.09,.08,.02],.25);
 pen(brown,d,[[1.78,.22],[2.48,.72],[3.52,.84],[4.32,.64],[4.98,.26]],[.04,.096,.096,.07,.015]);
 pen(0x87422a,d,[[1.96,-.5],[2.63,-.93],[3.44,-1.04],[4.4,-.85],[4.94,-.46]],[.03,.1,.086,.07,.015],.08);
 pen(light,d,[[2.14,-.71],[3.24,-1.22],[4.22,-1.1]],[.026,.105,.025],.11);
 for(let j=0;j<3;j++)pen(0x813b25,d,[[4.79,-.16+.18*j],[5.46,.35*j-.4],[6.13,.51*j-.68]],[.025,.071,.013],.064);
 pen(brown,d,[[1.73,-3.96],[2.41,-4.22],[2.89,-4.93],[3.31,-5.84],[3.41,-6.43]],[.04,.097,.115,.087,.019],.085);
 pen(light,d,[[2.31,-4.02],[2.93,-4.48],[3.59,-5.64]],[.018,.14,.065],.071);
 // Pinna with recessed concha and a rolled helix.
 ball(skin,7.56*d,-.42,-.74,1.45,1.38,3.22,13,8);
 ball(brown,8.13*d,.19,-.58,.93,1.04,2.28,12,8);
 cord(light,[[7.41*d,.46,.37],[7.49*d,.43,1.54],[8.31*d,.25,2.14],[8.93*d,.04,1.77],[9.13*d,-.11,.4],[8.88*d,-.04,-1.28],[8.2*d,.43,-2.74]],[.28,.32,.32,.34,.28,.22,.11]);
 cord(skin,[[8.29*d,.93,1.16],[8.48*d,.96,.62],[8.05*d,1.19,-.66],[8.29*d,.98,-1.98]],.24);
 ball(skin,7.76*d,.12,-3.25,1.08,.91,1.31);
 ball(gold,8.04*d,.87,-3.51,.69,.66,.73);
 cord(gold,seq(18,i=>[d*(8.17+.83*C(i*T/18)),1.54*C(i*T/18),-5.33+1.94*S(i*T/18)]),.312,6,true);
}
for(let i=0;i<2;i++)pen(0x89452a,1,seq(17,j=>[(j-8)*.5,3.24+i*.82+.24*C(.63*j)]),seq(17,j=>.019+.058*S(j*PI/16)));
turned(skin,[[-4.53,.55,.63,0,10.12],[-4.04,1.21,1.31,0,10.88],[-3.38,1.18,1.58,0,11.34],[-2.72,1.04,1.52,0,11.12],[-1.04,.84,1.08,0,10.39],[.6,.69,.73,0,9.56],[1.69,.99,.74,0,9.23]],18);
ball(0xb7613a,0,12.05,-3.45,.85,.92,.79,15,8);
for(let d of [-1,1]){
 ball(skin,d*1.27,10.62,-3.8,.88,1.08,.79,13,8);
 ball(0x582619,d*1.19,11.48,-4.11,.48,.36,.24,9,5);
}
// Mature beard following the jawline, with irregular warm and pale tufts.
const beardAt=(d,a,f)=>[d*(8.01-2.32*f)*S(a)*(1+.056*S(f*PI)),.41+3.94*f+(10.48-4.03*f)*C(a),-8.1+5.62*S(a)-6.43*f+3.34*f*S(a)+.58*S(7*a)*f];
turned(0x63564c,[[-13.82,2,2.4,0,7.1],[-12.56,4.25,4.36,0,5.21],[-10.46,5.91,5.87,0,4.15],[-8.38,7.06,6.32,0,3.85],[-6.23,7.46,6.09,0,3.02]],28);
for(let d of [-1,1]){
 for(let i=0;i<10;i++){
   const a=.83+i*.093,q=C(a),w=S(a),p=[d*7.72*w,1+9*q,-5.8+2.47*w],
   m=[d*7.16*w,3.91+6.53*q,-8.42+.98*w],b=[d*5.69*w,4.62+5.75*q,-10.97+.53*w],
   n=[d*3.41*w,5.6+3.34*q,-13.38+.48*w];
   cord(i%2?0x816a56:grey,[p,m,b,n],[.41,.86,.79,.29],7);
   cord(i%2?0x96836f:silver,[v(p,[d*.39,.12,0]),v(m,[d*.81,.35,0]),v(b,[d*.72,.26,0]),v(n,[d*.24,.12,0])],[.08,.16,.13,.046]);
 }
 for(let i=0;i<15;i++){
  const a=(i+.28)*.106,lightGrey=[0xad9076,0x6b5548,0xbba383,0x8d7766,0x4f4138][i%5];
  const full=seq(6,j=>beardAt(d,a+.03*S(j*1.68+i),j/5));
  cord(lightGrey,full,[.51,.77,.86,.84,.62,.16],8);
  cord(i%3?0xc2ab8b:0x584541,full.map(([x,y,z],j)=>[x+.53*S(a)*d,y+.67*C(a),z+.1*S(j)]),[.11,.13,.16,.12,.08,.023]);
 }
 for(let j=0;j<4;j++)cord(j%2?grey:silver,[[d*(7.27+.17*j),1.14-.59*j,5.2],[d*(7.52+.12*j),1.41-.45*j,.7],[d*(7.37+.12*j),2.96-.42*j,-3.51],[d*(7.25+.11*j),3.47-.41*j,-5.52]],[.51,.47,.44,.21]);
 for(let j=0;j<7;j++){
   const a=.35+j*.17;
   cord(j%2?0x685245:0x8e7562,[[d*7.49*S(a),.51+10.19*C(a),-7.18+3.84*S(a)],[d*7.67*S(a),.61+10.22*C(a),-8.24+4.17*S(a)],[d*7.58*S(a),1+10*C(a),-9.46+4.45*S(a)]],[.31,.97,.59],7)
 }
}
// Smiling mouth, shaded lower lip and swept moustache.
for(const d of [-1,1]){
 cord(0x8d342a,[[0,10.69,-6.11],[.82*d,10.79,-6.12],[1.69*d,10.38,-6.04],[2.81*d,9.92,-5.75]],[.29,.38,.24,.13],7);
 cord(0xb45741,[[0,10.91,-6.77],[.87*d,10.83,-6.72],[1.67*d,10.58,-6.53],[2.81*d,10.01,-5.87]],[.47,.44,.34,.119],8);
 cord(0x441b17,[[0,11.29,-6.34],[1.18*d,11.07,-6.32],[2.12*d,10.52,-6.16],[2.94*d,10.02,-5.73]],[.146,.157,.147,.064]);
 cord(0x584339,[[0,10.55,-5],[1*d,10.71,-5.28],[2.43*d,10.29,-5.38],[3.59*d,9.62,-5.28],[4.55*d,8.76,-4.86]],[.52,.67,.62,.41,.13],8);
 cord(0xb29b7f,[[.23*d,11,-5.04],[1.04*d,11.29,-5.23],[2.49*d,10.82,-5.27],[3.44*d,10.01,-5.18],[4.79*d,8.71,-4.71]],[.16,.29,.23,.16,.05]);
}
turned(orange,[[5.7,10.33,11.56],[9,12.59,13.01],[14.85,12.4,12.98],[17.8,9.94,10.68],[18.83,4.17,5.11]],24);
for(const [z,w,t,tilt,r] of [[7.13,2.63,ochre,-.065,12.3],[8.86,3.21,gold,-.103,12.88],[10,1.15,brass,-.1,13.1],[11.57,3.51,orange,.19,13.4],[12.78,.69,gilt,.186,13.6],[14.42,2.84,gold,-.081,12.61],[16.26,1.43,brass,-.089,11.51],[17.54,1.8,orange,-.09,10.61]]){
 turned(t,[[z-w*.5,r-.69,r],[z-w*.3,r,r+.7],[z+w*.27,r,r+.69],[z+w*.5,r-.81,r-.05]],24,p=>[p[0],p[1]-.42,p[2]+tilt*p[0]],false);
}
end('head');
// Keep the cap generous while letting the forehead show.
for(let j=0;j<parts.head.positions.length;j+=3){
 const pos=parts.head.positions;
 if(pos[j+2]>.05){let f=Math.min(1,(pos[j+2]-.05)/.027);
  pos[j]*=1-.095*f;pos[j+1]*=1-.065*f}
}
// Paired pigmented eyelids pivot about the same origin as the head.
begin();
for(const d of [-1,1]){
 const eye=(u,f,o)=>{
  const w=Math.max(.007,1-u*u),x=3.28+1.84*u;
  return [d*x,faceY(x,0)+.145+.35*w+.048*f+o,.19*u+1.29*f*w]
 };
 grid(0xffdfaf,[-.43,0,.56].map(f=>seq(19,j=>eye(j/9-1,f,0))),false);
 const iris=(t,w,h,o)=>grid(t,seq(11,j=>seq(9,i=>{
  const f=j/5-1;return eye((i/4-1)*w*Math.sqrt(1-.998*f*f)-.046,f*h+.083,o);
 })),false);
 iris(0x512619,.42,.471,.055);
 iris(0x241513,.253,.36,.102);
 ball(ivory,...eye(-.19,.242,.166),.099,.078,.089,8,5);
 cord(hair,seq(15,j=>eye(j/7-1,.56,.13)),seq(15,j=>.096+.11*S(j*PI/14)));
 cord(0x5d2c23,seq(15,j=>eye(j/7-1,-.43,.11)),seq(15,j=>.038+.039*S(j*PI/14)));
}
end('eyes');
// Limbs. Each long bone points down its local minus-Z axis.
for(const side of [-1,1]){
 begin();
 ball(skin,0,0,-1.16,6.76,6.84,6.92,16,10);
 turned(skin,[[-29,4.13,4.35],[-25.6,4.23,4.38],[-23,4.82,4.83,0,.36],[-18,5.39,5.96,0,.67],[-14,5.68,5.86,0,.41],[-10.3,5.89,5.68],[-7.7,6.32,6.14],[-4.2,6.81,6.53],[-1.48,6.67,6.54],[1.8,5.8,6.03]],14);
 band(brass,-11.2,6.42,6.55,3.68);
 band(gold,-11.22,6.54,6.68,2.6);
 band(gilt,-10.53,6.65,6.8,.53);
 end('upper'+side);
 begin();
 ball(skin,0,0,0,4.51,4.47,4.5,11,6);
 turned(skin,[[-25.34,2.8,2.48],[-22.87,2.74,2.42],[-19.76,2.93,2.68],[-15.51,3.17,3.44,0,-.18],[-10.46,3.89,4.37,0,-.43],[-7.44,4.52,4.71,0,-.39],[-4.9,4.7,4.68],[-2.37,4.38,4.56],[.1,4.1,4.37]],13);
 band(brass,-22,3.3,3.45,2.4);
 band(gold,-22,3.48,3.58,1.57);
 band(gilt,-19.8,3.65,3.73,.95);
 end('lower'+side);
}
begin();
ball(skin,-3.2,-1.61,1.01,4,3.29,3.6,11,7);
for(let j=0;j<4;j++){
 const z=j*1.67-1.85;
 ball(skin,-1.33,1.92,z,1.23,1.03,1.03,10,6);
 ball(skin,1.14,1.13,z,.97,1.04,1.01,10,6);
 cord(light,[[-2.42,2.24,z+.15],[-1.21,2.78,z+.2],[.72,2.13,z+.25]],[.063,.107,.06]);
 cord(brown,[[-1.86,2.82,z+.18],[-1.72,2.93,z],[-1.64,2.76,z-.21]],.065);
 cord(skin,[[-3.23,.55,z],[-1.22,2.18,z],[1.22,1.28,z],[1.86,-.19,z],[1.48,-1.31,z]],[1.21,1.06,1.01,.93,.69],7)
}
cord(skin,[[-5.9,-3,1],[-3.61,-3.41,3.7],[-.1,-2.49,4.15],[1.78,-1.54,2.88]],[1.7,1.59,1.24,.93],7);
ball(skin,1.79,-1.55,2.84,.95,1.06,1.07);
ball(0xc47859,2.49,-1.83,2.95,.27,.6,.74);
band(gold,-.21,1.06,1.1,1.05,8,1.88,-.18);
end('grip');
begin();
ball(skin,1.5,-3.2,-1,4.71,5.61,2.1,12,7);
for(let j=0;j<4;j++){
 const x=j*1.85-1.4;
 ball(skin,x-.84,7.81-.4*Math.abs(j-1),.35,.71,.91,.72,9,6);
 ball(0xc47859,x-.85,8.21-.4*Math.abs(j-1),-.06,.51,.62,.29,8,5);
 ball(skin,x-.31,5.18,-.91,.98,1.16,.93,9,6);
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
const half=22.35;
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
// The pepper merchant leans over his scales. Keep the weight in the belly
// and in the lower folds of his wrap, with a fuller arm tapering towards the wrist.
for(const [id,part] of Object.entries(parts)){
 const p=part.positions;
 for(let i=0;i<p.length;i+=3){
  let z=p[i+2]*100;
  if(id==='head'||id==='eyes'){
   p[i]*=z>6?1.116:1.245;p[i+1]*=z>6?1.12:1.178;p[i+2]*=1.156;
  }else if(id==='body'){
   const belly=Math.exp(-(((z-13)/18)**2));
   p[i]*=1.109+.091*belly;p[i+1]*=1.131+.086*belly;
  }else if(id==='legs'){
   p[i]*=1.145+.045*Math.sin(z*.077+1.71);p[i+1]*=1.16;
   p[i]+=.031*Math.sin(z*.059);
  }else if(/^(upper|lower)/.test(id)){
   const weight=1.192+.075*Math.exp(-(((z+11)/5)**2));
   p[i]*=weight;p[i+1]*=weight;
  }
 }
}
function rod(a,b){
 const z=norm(sub(a,b)),x=norm(cross([0,1,0],z)),y=cross(z,x);
 return new Float32Array([...x,0,...y,0,...z,0,...mul(a,.01),1]);
}
window.merchantParts=function(time,attention=0){
 const out=[],add=(id,matrix)=>{out.push({...parts[id],matrix});return matrix};
 const q=.83*time, lift=.5-.5*C(q), breath=.42*S(2.41*time), stance=-.043-.06*(1-lift), look=(1-.85*attention);
 add('legs',mat(0,0,0));
 const torso=add('body',mat(-1.41,.53,86.1+breath,stance,-.048+.021*S(q),-.056+.041*S(q+.3)));
 const head=add('head',chain(torso,0,2.02,64.7,-.21*look+.09*lift+.017*S(1.87*time),.027*S(q-.3),(.13+.28*S(q+.74))*look));
 const eyes=add('eyes',new Float32Array(head)),beat=(time+.14*S(time*1.78)+.7)%4.17;
 const open=1-.937*Math.max(0,1-Math.abs(beat-.22)/.116);
 for(let j=8;j<11;j++)eyes[j]*=open;
 const arm=(d,wrist)=>{
   const shoulder=[0,1,2].map(k=>100*torso[12+k]+22.33*d*torso[k]+43.45*torso[k+8]);
   const vector=sub(wrist,shoulder),l=Math.hypot(...vector),n=norm(vector),bend=[d*.81,-.35,-1];
   const along=(l*l+29*29-25*25)/(2*l),delta=Math.sqrt(Math.max(.02,29*29-along*along));
   const elbow=v(v(shoulder,n,along),norm(cross(n,cross(bend,n))),delta);
   add('upper'+d,rod(shoulder,elbow));add('lower'+d,rod(elbow,wrist));
 };
 const grip=[-14.67+1.42*S(q+.2),41.4+2.43*lift,138+11.41*lift+.24*breath];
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
