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
  const cols=src.colours.slice(),recolour=new Map([[0xac5936,skin],[0xcd7746,light],[0x823b29,umber]]);
  for(let j=0;j<cols.length;j+=3){
    const col=Math.round(cols[j]*255)*65536+Math.round(cols[j+1]*255)*256+Math.round(cols[j+2]*255);
    if(recolour.has(col))cols.set(hex(recolour.get(col)),j)
  }
  return cache[src.id]={...src,colours:cols}
}
// Short curled hair held in a vermilion cloth, knotted above the nape.
begin();
ball(hair,0,-.63,7.6,10.49,11.55,7.29,16,8);
for(let ring=0;ring<3;ring++){
  const N=[22,17,10][ring],R=[9.08,7.53,4.37][ring],Z=[9.65,11.69,13.5][ring];
  for(let i=0;i<N;i++){
    const a=T*i/N+ring*.37,u=1+.14*S(i*23+ring*8);
    ball((i+ring)%3?hair:0x322123,R*C(a),1.09*R*S(a)-.84,Z+.76*S(7*a),1.93*u,1.98*u,1.93*u,6,4)
  }
}
for(let i=0;i<11;i++)ball(hair,8.52*C(PI+.28*i),-2.94+7.11*S(PI+.28*i),1.4+1.57*S(i*31),2.04,2.47,2.51,7,4);
for(const [z,w,rx,ry,c] of [[6.45,5.48,11,12.56,brick],[6.49,4.09,11.31,12.68,red],[7.06,.51,11.49,12.85,flame],[4.76,.56,11.47,12.86,flame]]){
  turned(c,[[z-w*.5,rx-.21,ry-.12],[z,rx,ry],[z+w*.5,rx-.17,ry-.16]],24,(p,a)=>[p[0],p[1]-.61,p[2]+1.71*S(a)+.87*C(a)],false)
}
ball(red,3.1,-12.23,5.12,3.01,2.3,2.68);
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
begin();
turned(skin,[[-1.42,13.8,9.66],[8,12.14,8.74],[17,11.94,8.42],[25,14.74,9.83],[34,17.27,11.82],[39.8,18.74,12],[44.16,20.2,10.43],[48,16.65,8.75],[51.42,8.33,6.37],[54,5.91,5.71],[63.53,5.92,5.84]],22);
for(const d of [-1,1]){
  ball(skin,d*7.56,8.2,37.93,8.73,4.21,6.44,12,6);
  ball(umber,d*10.54,12.15,36.17,.68,.32,.51,7,4)
}
cord(gold,seq(25,i=>{const a=T*i/25;return [8.22*C(a),8.04*S(a),51.74-1.4*S(a)]}),.49,6,true);
ball(gilt,0,8.61,49.69,1.22,.87,1.72);
end('torso');
begin();
turned(indigo,[[-12.01,17.29,11.31],[-7,17.77,12.14],[1.38,16.76,11.59],[7.66,13.65,9.53]],24,(p,a,j)=>[p[0],p[1],p[2]+(3-j)*S(a*2)]);
turned(cream,[[5.3,15.29,11.56],[6.28,15.68,11.75],[8.82,15.02,10.91]],24,(p,a)=>[p[0],p[1],p[2]-1.7*S(a)-.83*C(a+.4)]);
ball(cream,-2.27,11.1,5.07,3.61,2.32,2.37);
ball(cream,1.42,11.66,4.3,2.43,2.27,2.92);
ball(navy,0,11.55,1.96,2.75,2.02,2.32);
end('wrap');
begin();
const stripes=[navy,cream,cream,indigo,indigo,navy,indigo,indigo,navy];
grid((i,j)=>j===10||j===11?cream:stripes[i],seq(13,j=>seq(9,i=>{
 const t=j/12,x=i/4-1;return [x*(3.2+7*t)-t*3.51,12.72+t*2.7+S(9*x),-31*t+.82*x]
})),false);
end('lap');
begin();
turned((i,j)=>mul(hex(indigo),.862+.138*S(i*2.1+.29*j)),[[-31,9.51,10.9],[-25,9.32,10.85],[-15,9.08,10.61],[-6,9.52,11.29],[1,8.83,10.74],[4.47,6.52,7.1]],30,(p,a,j)=>[p[0]+.41*C(a)*S(10*a+j*.31),p[1]+.41*S(a)*S(10*a+j*.31),p[2]+1.23*C(a)]);
for(const [z,t,w] of [[-31.42,navy,1.36],[-29.53,cream,2.51],[-27.34,0xd3aa64,.49]]){
  turned(t,[[z-w*.5,10.18,11.57],[z+w*.5,10.11,11.42]],24,(p,a)=>[p[0],p[1],p[2]+1.23*C(a)],false)
}
turned(skin,[[-43.33,4.63,4.74],[-39.04,5.84,6.07],[-26,7.47,7.44]],12);
end('dhoti');
// Four separate turns of three-strand coir. Each strand spirals along the elliptical centreline.
begin();
const fibre=[0xe9a33e,0xffc666,0xb36a28];
for(let coil=0;coil<4;coil++){
  const A=17.19+3.79*(coil%2),B=20.38+3.77*(coil%2),K=coil>1?-2.01:2.01;
  for(let j=0;j<3;j++){
    const points=seq(128,i=>{
      const a=T*i/128,theta=17*a+j*T/3;
      const off=1.03*C(theta),height=B*S(a);
      return [-23.53+K+.251*height+.158*A*C(a)+1.08*S(theta),(A+off)*C(a),29.45+height+off*S(a)]
    });
    cord(fibre[j],points,1.04,5,true);
  }
}
for(let j=0;j<5;j++){
  cord(j%2?0x6b3d21:0x995427,seq(16,i=>[-28.98+5.64*C(T*i/16),j*.87-1.74,7.08+5.45*S(T*i/16)]),.57,5,true)
}
end('coir');
// Bent left arm wraps from the shoulder through the coil, holding it on the forward turn.
begin();
ball(skin,-18.66,.53,44.67,6.03,6.28,6.22,12,6);
cord(skin,[[-18.66,0,44.58],[-22.21,5.51,37.87],[-25.87,9.66,30.09],[-28,13.05,25.63]],[6.03,5.47,4.22,3.71],12);
ball(skin,-28,13.05,25.62,4.21,4.48,4.49);
cord(gold,[[-22.93,6.25,36.74],[-23.82,7.32,34.66]],5.48,14);
cord(skin,[[-28,13.05,25.63],[-26.47,16.35,29.53],[-22.74,18.18,35.71],[-19.62,18.33,41.21]],[4.21,4.32,3.41,2.84],12);
cord(gold,[[-21.37,18.25,38.45],[-20.91,18.25,39.4]],3.55,12);
ball(skin,-18.77,17.61,43.21,4.01,3.31,5.31,10,6);
for(let j=0;j<4;j++){
 const z=41.77+1.53*j;
 cord(skin,[[-19.23,18.76,z],[-16.13,20.13-j*.76,z+.51],[-13.67,18.75-j*.78,z+.66],[-12.33,16.53-j*.73,z+.14]],[1.31,1.09,.91,.82],6);
}
ball(skin,-16.91,14.43,45.81,1.82,2.47,2.14);
end('carry');
window.boatmanParts=function(phase=0,moving=false,time=0,attention=0){
 const gesture=attention,walk=moving?1:0,adjust=(1-walk)*Math.pow(Math.max(0,C(time*1.43)),16),stride=walk*C(phase),weight=walk*S(phase);
 const courier=window.courierParts(phase,moving,time,0),pose=Object.fromEntries(courier.map(p=>[p.id,p]));
 const out=[];function add(id,matrix){out.push({...parts[id],matrix})}
 function use(id,matrix){out.push({...borrowed(pose[id]),matrix:matrix||pose[id].matrix})}
 const hips=pose.belt.matrix;
 const torso=chain(hips,0,0,.38*S(2.72*time)+.37*adjust,-.045-.033*walk,.077+.019*weight+.041*adjust,-.122*stride);
 const neck=chain(torso,-.76,1.33,67.01,.029-.048*gesture+.018*S(time*1.6),-.093,.13*S(.91*time)*(1-gesture)+.073*stride);
 add('face',neck);add('eyes',blink(neck,time,true));add('curls',neck);
 add('ribbons',chain(neck,3.1,-12.23,5.17,-.11*walk+.11*S(3.41*time),.12*S(time*2.28),.15*S(time*2.92)));
 add('torso',torso);add('wrap',hips);
 add('lap',chain(hips,0,0,3.19,.36*Math.abs(stride)+.037*S(time*1.7),.04*weight));
 const heft=chain(torso,0,0,1.82*adjust,.033*adjust+.017*weight,.028*adjust,.025*adjust);
 add('coir',heft);add('carry',heft);
 for(const d of ['L','R']){add('dhoti',pose['thigh'+d].matrix);out[out.length-1].id='dhoti'+d;use('shin'+d);use('foot'+d)}
 const arm=chain(torso,18.62,0,44.7,-.227-.49*stride-.059*S(time*2.04)+.156*gesture,-.135-.08*gesture);
 use('upperR',arm);
 use('foreR',chain(arm,0,0,-24.54,.533-.161*stride+.65*gesture+.073*S(time*2.13),.104,-.07));
 return out
};
})();
