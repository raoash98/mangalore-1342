/* The landing • A rope carrier. The shoulder and gripping arm take the load together. */
(function(){
'use strict';
const {begin,end,parts,mat,chain,band,turned,ball,cord,grid,seq,hex,mul,v,norm,cross,makeFace,blink}=window.portSculptor();
const {sin:S,cos:C,PI}=Math,T=PI*2,skin=0x92452a,light=0xb45c37,umber=0x722f22,
      ink=0x24191c,hair=0x1f191d,red=0xd33c20,brick=0x8f2519,flame=0xfd6632,
      gold=0xfabb3e,gilt=0xffdc84,cream=0xffe1a4,indigo=0x243a62,navy=0x132443;
const cache={};
makeFace(true);
function borrowed(src){
  if(cache[src.id])return cache[src.id];
  const cols=src.colours.slice(),positions=src.positions.slice(),recolour=new Map([[0xac5936,skin],[0xcd7746,light],[0x823b29,umber]]);
  for(let j=0;j<cols.length;j+=3){
    const col=Math.round(cols[j]*255)*65536+Math.round(cols[j+1]*255)*256+Math.round(cols[j+2]*255);
    if(recolour.has(col))cols.set(hex(recolour.get(col)),j)
  }
  // Match the heft of the new calves and upper arm without inheriting the
  // courier's build. The sole and elbow stay at the original joint heights.
  const fore=src.id==='foreR';
  let rx=0,ry=0;
  for(let j=0;j<positions.length;j+=3){
    rx=Math.max(rx,Math.abs(positions[j]));ry=Math.max(ry,Math.abs(positions[j+1]))
  }
  for(let j=0;j<positions.length;j+=3){
    positions[j]*=(fore?.058:.062)/rx;
    if(fore)positions[j+1]*=.056/ry;
  }
  return cache[src.id]={...src,colours:cols,positions}
}
// Short curled hair held in a vermilion cloth, knotted above the nape.
begin();
ball(hair,0,-.63,7.6,10.49,11.55,7.29,16,8);
for(let ring=0;ring<3;ring++){
  const N=[22,17,10][ring],R=[9.08,7.53,4.37][ring],Z=[9.65,11.69,13.5][ring];
  for(let i=0;i<N;i++){
    const a=T*i/N+ring*.37,u=1+.14*S(i*23+ring*8);
    ball((i+ring)%3?hair:0x5d4740,R*C(a),1.09*R*S(a)-.84,Z+.76*S(7*a),1.93*u,1.98*u,1.93*u,6,4)
  }
}
for(let i=0;i<11;i++)ball(i%3?hair:0x6b5850,8.52*C(PI+.28*i),-2.94+7.11*S(PI+.28*i),1.4+1.57*S(i*31),2.04,2.47,2.51,7,4);
for(const [z,w,rx,ry,c] of [[6.45,5.48,11,12.56,brick],[6.49,4.09,11.31,12.68,red],[7.06,.51,11.49,12.85,flame],[4.76,.75,11.47,12.86,gold],[8.15,.59,11.24,12.69,cream]]){
  turned(c,[[z-w*.5,rx-.21,ry-.12],[z,rx,ry],[z+w*.5,rx-.17,ry-.16]],24,(p,a)=>[p[0],p[1]-.61,p[2]+1.71*S(a)+.87*C(a)],false)
}
ball(red,3.1,-12.23,5.12,3.01,2.3,2.68);
// Swept salt-and-pepper whiskers, with the silver towards the tips.
for(const d of [-1,1]){
  const lock=[[.14,10.16,-4.24],[1.56,10.25,-4.49],[3.24,9.77,-4.88],[4.92,8.71,-5.11],[5.83,7.21,-4.64]];
  cord(0x39241f,lock.map(([x,y,z])=>[x*d,y,z]),[.46,.81,.84,.64,.11],8);
  cord(0xb39979,lock.map(([x,y,z])=>[x*d,y+.45,z-.39]),[.04,.18,.39,.37,.05],6);
  cord(0x846f5b,[[7.8*d,2.61,3.21],[7.71*d,2.8,.05],[7.33*d,2.95,-2.49]],[.95,.6,.24],7);
  cord(umber,[[4.81*d,8.36,.23],[5.56*d,7.65,.28],[6.22*d,6.84,.35]],[.15,.13,.02]);
}
end('curls');
begin();
for(const d of [-1,1]){
  const strips=seq(12,i=>{
    const t=i/11;
    return seq(7,k=>{
      const f=k/3-1;
      return [(d*4+4)*t+f*(2.4+.54*S(T*t)), -13*t-.57*C(5*f),(-10+d*4)*t+1.35*S(T*t)+f*(1.7+.51*d)]
    })
  });
  grid((i,j)=>i===0||i===6||j===10?brick:i===1?flame:red,strips,false)
}
end('ribbons');
// A high, rounded back, sloping shoulders and a low full belly. The shoulder
// bearing the coil sits higher than the one on the swinging side.
begin();
const trunk=[[-4,19.8,14.3,0,.1],[4,19.8,14.1,0,.45],[10,19.34,14.56,0,1.14],
 [15,19.42,15.03,0,1.69],[21,18.97,14.29,0,1.03],[27,19.84,13.51,0,.16],
 [32,21.11,14.51,0,0],[36,22.02,14.78,0,-.13],[39,23.68,13.43,0,-.4],
 [42.4,23.18,12.39,0,-.38],[45.61,19.84,11.41,0,-.45],[48.91,13.29,9.35,0,-.28],
 [51.55,8.53,8.28,0,.5],[59.47,7.83,7.71,0,1.03]];
function contour(i,a){
 const [z,rx,ry,,off]=trunk[i],x=rx*C(a),y=ry*S(a)+off;
 return [x,y+(i===6||i===7?S(a)*.91*S(2*a)**2:0),z-(i>6?.047*x:0)]
}
grid(skin,trunk.map((_,i)=>seq(28,j=>contour(i,T*j/28))));
for(const d of [-1,1]){
 ball(skin,20.61*d,.01,40.31-d*.9,8.45,9.06,8.08,14,7);
 cord(umber,[[3*d,13.97,31.79],[7*d,14.32,31.23],[11*d,13.52,31.02],[15*d,10.83,31.72]],[.03,.31,.39,.04]);
}
// A hand towel folds over one shoulder. The two ends tuck into the sash.
for(const side of [-1,1]){
 const rows=trunk.slice(1,10).map((_,i)=>seq(11,j=>{
   const u=j/10,t=i/8,a=.84-.125*t+.61*(u-.5)+.12*S(PI*t);
   const [x,y,z]=contour(i+1,side*a);
   return [x+.92,y+side*(1.23+.29*S(10*u)+1.3*t*t),z+.56*S(6*u)]
 }));
 const hue=i=>[brick,gold,cream,cream,0xdaab6c,cream,cream,cream,red,cream,gilt][i];
 grid(hue,rows,false);
 if(side===1)grid(hue,seq(8,k=>seq(11,j=>{
   const f=k/7,[x,y,z]=rows.at(-1)[j];
   return [x+.73*S(PI*f),y*C(PI*f),z+(8.4-.29*C(PI*j/10))*S(PI*f)]
 })),false)
}
cord(gold,seq(29,i=>{const a=T*i/29;return [12.46*C(a),(S(a)>0?15.34:10.74)*S(a)+.24,46.79-(S(a)>0?5.84:1.48)*S(a)-.72*C(a)]}),.64,6,true);
ball(gold,-1.14,15.36,39.48,2.55,1.02,2.83,10,6);
ball(brick,-1.14,16.23,39.48,1.24,.54,1.45);
end('torso');
begin();
turned(indigo,[[-14,22.08,14.46],[-8,22.81,15.22],[1.38,21.76,15.89],[8.65,19.59,15.92]],24,(p,a,j)=>[p[0],p[1],p[2]+(3-j)*S(a*2)]);
for(const [z,w,r,c] of [[4.22,9.95,1.034,cream],[3.15,1.56,1.049,gold],[7.62,2.57,1.049,0xf7ecd1],[.74,1.17,1.055,brick]]){
 turned(c,[[z-w/2,21.68*r,16.48*r],[z,21.91*r,16.77*r],[z+w/2,21.31*r,16.36*r]],26,(p,a)=>[p[0],p[1]+.65,p[2]-1.7*S(a)-1.46*C(a+.4)],false)
}
ball(cream,-2.88,17.57,3.18,4.87,3.28,3.77);
ball(cream,2.47,17.12,3.6,3.91,3.09,3.44);
ball(gold,0,19.55,2.97,2.42,1.64,2.58);
end('wrap');
// A single diagonal overlap, gathered into three broad ink folds.
for(const side of [-1,1]){
 begin();
 const pleat=[[1,gold],[.96,cream],[.889,cream],[.86,gold],[.827,indigo],[.71,indigo],[.68,navy],[.642,indigo],[.45,indigo],[.42,navy],[.38,indigo],[.28,indigo],[.23,navy],[.17,indigo],[0,indigo]];
 const rows=pleat.map(([u],j)=>seq(20,i=>{
   const t=i/19,a=PI*(1.29*t-.233),z=1.08-41.68*u*(1-t**1.45),r=Math.min(1,Math.max(0,-z/8)),k=[6,9,12].includes(j)?-.38:0;
   return [side*(21.19+3.53*r+k-3*u*u)*C(a),side*((16.12+1.84*r+k)*S(a)+r),z]
 }));
 grid((i,j)=>pleat[j][1],rows,false);
 end(side>0?'lap':'backLap')
}
for(const d of [-1,1]){
 begin();
 const hem=[[-40.15,9.91,11.54,navy],[-39.26,10.42,12.12,gold],[-38.56,10.94,12.43,cream],
  [-36,11.15,12.52,cream],[-35.21,11.45,12.8,gold],[-34.74,11.55,12.92,indigo],[-30,12.09,13.61,indigo],
  [-22,12.61,13.96,indigo],[-12,12.33,14.42,indigo],[-4,11.87,14.38,indigo],[1.41,10.36,12.51,indigo],[5.12,7.88,8.14,navy]];
 turned((i,j)=>mul(hex(hem[j][3]),.937+.063*S(5*i*T/24+j*.33)),hem.map(row=>row.slice(0,3)),24,(p,a,j)=>{
   const v=.67*S(5*a+.33*j),f=Math.min(1,Math.max(0,-p[2]/37));
   return [p[0]+v*C(a),p[1]+v*S(a),p[2]+f*(1.14-4.41*d*C(a)+1.37*S(a))]
 });
 turned(skin,[[-45.61,6.1,5.84],[-40.14,7.36,7.67],[-27,9.33,9.69]],14);
 end(d>0?'dhotiR':'dhotiL');
}
begin();
turned(skin,[[-42.38,4.29,4.27],[-36.27,4.07,4.36],[-29.12,4.65,5.32,0,-.36],[-20.29,6.38,6.58,0,-.94],
 [-14.21,7.16,7.12,0,-.92],[-9.6,7.4,7.41,0,-.86],[-4.22,6.85,6.87],[1.82,7.24,7.52],[5,5.92,6.21]],15);
band(gold,-34.48,4.98,5.25,1.75);
end('calf');
begin();
turned(skin,[[-26.61,5.16,5.17],[-20.92,5.31,5.59],[-13.74,7.28,7.09],[-8,7.69,7.68],[-4.42,8.09,8.04],[.54,8.42,8.51],[3.14,7.29,7.63]],16);
band(gold,-11.03,7.91,7.81,3.62,16);
band(gilt,-10.64,8,7.93,1.4,16);
end('upperR');
// Four separate turns of three-strand coir. Each strand spirals along the elliptical centreline.
begin();
const fibre=[0xe9a33e,0xffc666,0xb36a28];
for(let coil=0;coil<4;coil++){
  const A=17.19+3.79*(coil%2),B=20.38+3.77*(coil%2),K=coil>1?-2.01:2.01;
  for(let j=0;j<3;j++){
    const points=seq(84,i=>{
      const a=T*i/84,theta=14*a+j*T/3;
      const off=1.03*C(theta),height=B*S(a);
      return [-28.17+K+.26*height+.158*A*C(a)+1.08*S(theta),(A+off)*C(a),27.21+height+off*S(a)]
    });
    cord(fibre[j],points,1.09,4,true);
  }
}
for(let j=0;j<5;j++){
  cord(j%2?0x6b3d21:0x995427,seq(16,i=>[-33.59+5.64*C(T*i/16),j*.87-1.74,4.8+5.45*S(T*i/16)]),.57,5,true)
}
end('coir');
// Bent left arm wraps from the shoulder through the coil, holding it on the forward turn.
begin();

cord(skin,[[-21.11,0,41.42],[-25.16,4.82,35.19],[-30.11,8.74,27.62],[-32.88,11.22,22.71]],[7.86,7.01,6.31,5.32],12);
ball(skin,-32.88,11.22,22.71,5.52,5.71,5.62);
cord(gold,[[-25.32,5.02,34.67],[-26.91,6.3,32.16]],7.34,14);
cord(skin,[[-32.88,11.22,22.71],[-30.87,15.04,27.13],[-26.42,18.91,33.45],[-23.56,19.73,38.74]],[5.56,5.63,4.57,3.58],12);
cord(gold,[[-24.62,19.23,36.44],[-23.77,19.74,38.04]],4.49,12);
ball(skin,-22.78,19.01,40.2,4.91,4.01,6.12,10,6);
for(let j=0;j<4;j++){
 const z=38.31+1.86*j;
 cord(skin,[[-22.83,20.76,z],[-19.95,21.32-j*.76,z+.51],[-17.13,20.55-j*.78,z+.66],[-15.68,18.32-j*.73,z+.14]],[1.53,1.38,1.12,.91],6);
}
ball(skin,-20.13,15.85,43.61,2.3,2.67,2.67);
// Dark edge of the forearm against the upper arm in profile.
cord(umber,[[-37.81,11.23,25.14],[-36.61,11.91,28],[-34.53,12.41,30.27],[-32.56,13.72,32.42]],[.11,.44,.43,.04],5);
end('carry');
window.boatmanParts=function(phase=0,moving=false,time=0,attention=0){
 const walk=Math.min(1,Math.max(0,+moving)),settle=(1-walk)*Math.pow(Math.max(0,C(time*1.14)),14),
   stride=walk*C(phase),weight=walk*S(phase),breath=S(2.11*time);
 const pose=Object.fromEntries(window.courierParts(phase,walk,time,0).map(p=>[p.id,p]));
 const out=[];
 function add(id,matrix,part=parts[id]){out.push({...part,id,matrix})}
 const hips=pose.belt.matrix;
 const torso=chain(hips,0,0,.44*breath+.52*settle,-.079-.042*walk-.011*breath,.07+.016*weight+.048*settle,-.113*stride);
 const neck=chain(torso,-.46,3.19,60.81,.075-.036*attention+.021*S(time*1.42),-.075,.119*S(.87*time)*(1-attention)+.066*stride);
 // Keep the face, curls and eyelids in the same frame when he turns.
 for(let i=0;i<3;i++){neck[i]*=1.26;neck[4+i]*=1.12;neck[8+i]*=1.11}
 add('face',neck);add('eyes',blink(neck,time,true));add('curls',neck);
 add('ribbons',chain(neck,3.1,-12.23,5.17,-.11*walk+.11*S(3.41*time),.12*S(time*2.28),.15*S(time*2.92)));
 add('torso',torso);add('wrap',hips);
 const sway=.021*S(time*1.7);
 add('lap',chain(hips,0,0,.84,.319+.096*walk+.164*stride+sway,.027*weight));
 add('backLap',chain(hips,0,0,.84,-.058+.083*walk-.096*stride+sway,.027*weight));
 const heft=chain(torso,0,0,1.64*settle,.042*settle+.02*weight,.036*settle,.022*settle);
 add('coir',heft);add('carry',heft);
 for(const side of ['L','R']){
   function widen(id){
     const m=pose[id+side].matrix.slice();m[12]+=side==='L'?-.018:.018;return m
   }
   add('dhoti'+side,widen('thigh'));
   add('shin'+side,widen('shin'),parts.calf);
   add('foot'+side,widen('foot'),borrowed(pose['foot'+side]))
 }
 const arm=chain(torso,21.08,.4,39.21,-.232-.378*stride-.046*S(time*2.04)+.132*attention,-.274-.069*attention);
 add('upperR',arm);
 add('foreR',chain(arm,0,0,-24.54,.703-.174*stride+.65*attention+.052*S(time*2.13),.15,-.114),borrowed(pose.foreR));
 return out
};
})();
