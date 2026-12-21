/* Grove for the painted port. Metres, Z up. Each cut in a frond goes
   right through the mesh. The gilded rib shares the cut edges. */
(function(){
'use strict';
const {sin:S,cos:C,hypot:H,PI}=Math, tau=2*PI;
const plus=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],
      scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
      unit=a=>scale(a,1/(H(...a)||1)),
      cross=([a,b,c],[x,y,z])=>[b*z-y*c,c*x-a*z,a*y-b*x];
const plum=0x2c1723, copper=0xce8537, gold=0xefaa42;
const green=[[0x15372e,0x204837],[0x132f2c,0x173d32],[0x14352a,0x27533a],[0x112f29,0x1c4433]];
function mesh(id,kind){
 const positions=[],normals=[],colours=[],indices=[];
 function vertex(v,n,c){
  const k=positions.length/3;
  positions.push(...v);normals.push(...n);colours.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);
  return k;
 }
 function connect(a,b,closed=false){
  for(let i=0;i<a.length-(closed?0:1);i++){
   const j=(i+1)%a.length;indices.push(a[i],a[j],b[i],b[i],a[j],b[j]);
  }
 }
 function finish(){
  return {id,kind,positions:new Float32Array(positions),colours:new Float32Array(colours),
   normals:new Float32Array(normals),indices:new Uint32Array(indices),
   matrix:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])};
 }
 return {vertex,connect,finish,indices};
}
// Each stem follows a parabola. Tilt the bands with the tangent.
function trunk(m,root,lean,h,r,hero,broad){
 const path=t=>plus(plus(root,lean,.25*t+.75*t*t),[0,0,h],t*(1.12-.12*t));
 const sides=hero?12:6, rings=hero?11:broad?3:6;
 function ring(t,c){
  const a=unit(plus(scale(lean,.25+1.5*t),[0,0,h*(1.12-.24*t)]));
  const b=unit(cross(a,[0,-1,0])),d=cross(a,b),o=path(t);
  const rad=r*(1-.55*t+.18*Math.max(0,1-t*7));
  return Array.from({length:sides},(_,i)=>{
   const w=tau*i/sides,dir=plus(scale(b,C(w)),d,S(w));
   return m.vertex(plus(o,dir,rad),dir,c);
  });
 }
 let prev=ring(hero?0:-.145,plum);
 for(let i=1;i<=rings;i++){
  const t=(i/rings)**.88;
  const top=ring(t,plum);m.connect(prev,top,true);prev=top;
  if(i<rings&&!broad){
   const end=t+(hero?.0045:.0034)*(1.14-.44*t);
   m.connect(ring(t,hero?gold:copper),ring(end,hero?gold:copper),true);
   prev=ring(end,plum);
  }
 }
 return path(1);
}
function fruit(m,p,rx,ry,rz,c,sides=6){
 const tip=m.vertex(plus(p,[0,0,rz]),[0,0,1],c);
 const foot=m.vertex(plus(p,[0,0,-rz]),[0,0,-1],c);
 const row=z=>Array.from({length:sides},(_,i)=>{
  const a=tau*i/sides, s=.89+S(3*a+.6)*.052;
  return m.vertex(plus(p,[rx*C(a)*s,ry*S(a)*s,rz*z]),unit([C(a),S(a),z]),c);
 });
 const a=row(-.4),b=row(.44);m.connect(a,b,true);
 for(let i=0;i<sides;i++){
  const j=(i+1)%sides;m.indices.push(tip,b[i],b[j],foot,a[j],a[i]);
 }
}
// Quadratic rib and cut lower margin. All vertices along the two sides of
// the ochre inlay match the adjacent leaf, even when displaced by wind.
function blade(m,o,control,end,width,normal,col,hero,index){
 let last;
 const N=hero?22:8;
 const cuts=hero?[6+(index%3),9+(index%3),14,16]:[3,6];
 const sample=(t,notch=0)=>{
  const rib=plus(plus(o,control,2*t*(1-t)),end,t*t);
  const tangent=unit(plus(scale(control,1-2*t),end,t));
  const side=unit(cross(normal,tangent));
  const w=width*Math.pow(Math.max(0,S(PI*t)),.81);
  const line=Math.min(w*.065,width*(hero?.032:.026)*(1-.84*t));
  const row=[];
  const tones=[col[0],hero?gold:0xc38e43,col[1]];
  const spans=[-w*(1.19-notch),-line,line,.69*w];
  for(let j=0;j<3;j++){
   for(let k=j;k<=j+1;k++)row.push(m.vertex(plus(rib,side,spans[k]),normal,tones[j]));
   if(last){const a=2*j;m.indices.push(last[a],row[a],last[a+1],last[a+1],row[a],row[a+1])}
  }
  last=row;
 };
 for(let k=0;k<=N;k++){
  if(cuts.includes(k)){
   sample((k-.35)/N);
   sample((k-.14)/N,k%2?.91:.72);
  }
  sample(k/N);
 }
}
function crown(m,o,r,a,hero,seed){
 if(hero){
  // Side projected from the quay. The two foreground fronds fold down,
  // with the short spear behind and a pair of longer fronds on each side.
  const shapes=[
   [[ .06,1.22,1.17],[-.91,1.75,.57],.28,[.08,-1,.15]],
   [[-1.92,.15,1.51],[-2.66,.37,-.39],.36,[0,1,.23]],
   [[1.54,.85,1.53],[2.70,.55,.13],.34,[0,-1,.18]],
   [[-1.95,-.14,.13],[-2.31,-.35,-1.67],.33,[0,1,.26]],
   [[2.12,-.22,.32],[2.57,-.12,-1.49],.37,[0,-1,.27]],
   [[1.26,-.72,-.48],[.98,-1.69,-1.98],.32,[0,-1,.41]],
   [[.54,-1.52,-.78],[-.14,-2.36,-2.01],.37,[-.1,-1,.27]]
  ];
  shapes.forEach(([ctrl,end,w,n],i)=>blade(m,o,ctrl,end,w,unit(n),green[i%4],true,i));
 }else{
  for(let i=0;i<8;i++){
   const q=a+i*tau/8,dx=C(q),dy=S(q),rise=i%3===0?1.12:i%3===1?.32:.64;
   const reach=r*(.88+.12*C(7*seed+4*i));
   const z=rise>.7?.13:rise>.42?-.39:-.69;
   const ctrl=scale([dx*.64-dy*.086,dy*.64+dx*.086,rise*.55],reach);
   blade(m,o,ctrl,scale([dx,dy,z],reach),r*(.126+.018*S(i)),unit([dy,-dx,i%2?.52:1.05]),green[(seed+i)%4],false,i);
  }
 }
}
function bread(m,o,r,a){
 for(let i=0;i<8;i++){
  const q=a+tau*i/7, t=i===7?0:r*.54;
  const p=plus(o,[t*C(q),t*S(q),i===7?.34*r:r*.18*S(i*4)]);
  const w=r*(i===7?.76:.53+.06*S(i));
  fruit(m,p,w,w,w*.84,green[(i+2)%4][i%2],8);
  if(i%2===0&&i!==7){
   const v=plus(p,[.47*w*C(q),.47*w*S(q),-.63*w]);
   fruit(m,v,w*.069,w*.07,w*.112,copper,5);
  }
 }
}
window.palmParts=function(){
 const bark=mesh('quayPalm',20),leaves=mesh('quayFronds',19);
 const o=trunk(bark,[0,0,0],[2.4,0,0],4.6,.232,true,false);
 for(let i=0;i<4;i++){
  const q=.48+i*PI/2;
  fruit(bark,plus(o,[.128*C(q),.128*S(q),-.08]),.094,.1,.143,i%2?0x482521:0x604028);
 }
 crown(leaves,o,2.7,0,true,0);
 return [bark.finish(),leaves.finish()];
};
window.groveParts=function(meta){
 const sites=[],cells=new Map();
 for(const id of [9,14,63,4,5,6,7,8,10,11,12,13]){
  for(const inst of meta.meshes[id].instances){
   const [x,y,z]=inst.slice(13,16),broad=id===9||id===14||id===63;
   if((x<10&&y<17)||sites.some(p=>H(p[0]-x,p[1]-y)<(broad?3:2.9)))continue;
   const key=Math.floor(x/8)+'_'+Math.floor(y/8);
   if(!cells.has(key))cells.set(key,[mesh('stem'+key,20),mesh('leaf'+key,19)]);
   const [bark,leaves]=cells.get(key),seed=sites.length;
   const s=Math.min(inst[11],1.33),a=Math.atan2(inst[2],inst[1]);
   const h=s*(broad?4.3:7.1+1.3*S(4.61*seed)+.57*C(x));
   const reach=broad?.26:s*(1.38+.72*S(y*3));
   const o=trunk(bark,[x,y,z],[reach*C(a),reach*S(a),0],h,s*(broad?.295:.208),false,broad);
   if(broad)bread(leaves,o,s*3.09,a);
   else crown(leaves,o,3.04*s,a,false,seed);
   sites.push([x,y]);
  }
 }
 return [...cells.values()].flatMap(pair=>pair.map(m=>m.finish()));
};
})();
