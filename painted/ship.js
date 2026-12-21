/* One curved sail, cut to the printed border. Units in the sculptor are cm. */
window.riverShip=function(){
 const {parts,begin,end,poly,grid,seq,turned,ball,cord,mat}=portSculptor();
 const ink=0x281427,plum=0x32192a,gold=0xffb336,red=0xc33119;
 const {sin,cos,PI,abs,pow}=Math;
 const lift=u=>106+pow(abs(u),2.7)*(u<0?53:25);
 const beam=u=>8+94*(1-u*u);
 begin();
 const sections=seq(51,i=>{
  const u=i/25-1,x=527*u,w=beam(u),z=lift(u);
  return [[x,-w,z],[x,-w*.95,z-39],[x*.97,-w*.77,8],[x*.91,0,-45],[x*.97,w*.77,8],[x,w*.95,z-39],[x,w,z]];
 });
 grid((i,j)=>i===6||i===0?ink:plum,sections);
 for(const side of [-1,1]){
  const line=(u,h,push=0)=>[u*527,side*(beam(u)*(1-h*.00122)+push),lift(u)-h];
  cord(gold,seq(67,i=>line(i/33-1,6,2)),2.6);
  cord(0x91402b,seq(67,i=>line(i/33-1,31,1.8)),1);
  for(let i=0;i<16;i++){
   const u=(i-7.5)*.118;
   poly([line(u-.035,18,2),line(u,10,2.5),line(u+.035,18,2),line(u,26,2.5)],gold);
  }
 }
 // The prow curves upward in a single continuous cut.
 for (const d of [-1,1]){
  const s=d===-1?1:.68,x=528*d;
  const profile=[[7,460,23],[80,503,30],[130,516,24],[173,534,21],[250,552,14],[258,552,23],[272,552,24]];
  turned(ink,profile.map(([z,u,r])=>[z*s,r,r*.86,u*d,0]),10);
  turned(gold,[[269*s,24,21,d*552],[273*s,25,22,d*552]],10);
  cord(gold,[[x,-11,152*s],[d*539,-14,184*s],[d*551,-11,247*s]],1.65);
 }
 turned(0x8b4124,[[87,8,8,221,12],[810,4,4,221,12]],10);
 cord(gold,[[222,5,95],[222,5,807]],2);
 for(let j=0;j<4;j++)ball(gold,222,4,792+9*j,11-j*.8,11-j*.8,5,10,5);
 ball(gold,222,4,830,7,7,10);
 // A bowed yard, the printed cloth and two seams share the same curvature.
 function cloth(u,t){
  const a=(1-t)*u+t*.747;
  return [900*(a-.5)-37*sin(PI*t),-12-61*sin(PI*u)*(1-t)*sin(PI*(.2+.8*t)),lift(u*.866-.01)*(1-t)+781*t+3];
 }
 const rows=seq(21,j=>seq(29,i=>cloth(i/28,j/20)));
 for(const k of [0,28])cord(ink,rows.map(r=>r[k]),2,5);
 cord(ink,rows[0],3.1);
 cord(0xb55d30,rows.map((r,j)=>cloth(.932,j/20)).map(([x,y,z])=>[x,y-1,z]),.94);
 end('timbers');
 begin();grid((i,j)=>[(1-j/20)*i/28+.747*j/20,1-j/20,0],rows,false);end('sail');
 begin();
 function tail(u,h){
  const f=u*PI*3;
  return [223+u*343,6+18*sin(f),804+15*sin(f)-23*u+h*19*(1-u**2)];
 }
 grid((i,j)=>i?0xe14719:0xb62717,seq(48,j=>[-1,0,1].map(k=>tail(j/47,k))),false);
 for(const d of [-1,1])cord(ink,seq(48,j=>tail(j/47,d)),1.65);
 cord(gold,seq(48,j=>{const [x,y,z]=tail(j/47,.56);return [x,y-1,z]}),1.25);
 end('pennant');
 return Object.values(parts).map((part,i)=>({...part,matrix:mat(0,0,0),kind:[22,21,23][i]}));
};
// The stones follow the actual meander of the landing.
window.quayStones=function(bank,ground){
 const {parts,begin,end,poly,mat}=portSculptor();
 begin();
 function edge(y,t){
  const x=bank(y)+t;
  return [x*100,y*100,100*ground(x,y,.012)+12];
 }
 for(let i=0;i<52;i++){
  const y=i*.54;
  const A=edge(y,.016),B=edge(y,.215),C=edge(y+.53,.215),D=edge(y+.53,.016);
  const bottom=([x,y])=>[x,y,-12];
  const colour=[0xca683d,0xb2482b,0xb9552f,0xd57538][i%4];
  poly([A,B,C,D],0xef9a54);
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])poly([a,b,bottom(b),bottom(a)],colour);
 }
 end('stone');return [{...parts.stone,matrix:mat(0,0,0),kind:20}];
};
