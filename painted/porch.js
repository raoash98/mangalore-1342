/* An open shelter at the edge of the landing. All coordinates in world metres. */
(function(){
'use strict';
window.porchParts=function(){
 const positions=[],normals=[],colours=[],indices=[];
 const {sin,cos,PI,hypot}=Math;
 const timber=0x281721,edge=0x381c27,shade=0x211421,red=0x702527,gilt=0xf2b042,oldGold=0xc27b2d;
 function strip(p,c){
  const a=p[0],x=p[1].map((v,i)=>v-a[i]),y=p[2].map((v,i)=>v-a[i]);
  const n=x.map((_,i)=>x[(i+1)%3]*y[(i+2)%3]-x[(i+2)%3]*y[(i+1)%3]);
  const len=hypot(...n)||1,k=positions.length/3;
  for(const v of p){
   positions.push(...v);normals.push(...n.map(d=>d/len));
   colours.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);
  }
  for(let i=2;i<p.length;i++)indices.push(k,k+i-1,k+i);
 }
 function box(l,b,u,r,t,v,c,top=c){
  const pts=[[l,b],[r,b],[r,t],[l,t]];
  for(let i=0;i<4;i++){
   const a=pts[i],d=pts[(i+1)%4];
   strip([[...a,u],[...d,u],[...d,v],[...a,v]],c);
  }
  strip(pts.map(a=>[...a,v]),top);
  strip(pts.reverse().map(a=>[...a,u]),shade);
 }
 // On the seaward side the bank falls to z=.11. A stepped laterite
 // footing supports one continuous deck above the sloping shore.
 box(4.8,-.95,-.19,8.6,2.405,.605,0x813528);
 box(4.82,-.93,.605,8.58,2.385,.639,0x522326);
 box(4.8,-.95,.639,8.6,2.405,.704,0xa95032,0xb55939);
 function column(x,y){
  box(x-.28,y-.28,.699,x+.28,y+.28,.813,timber);
  box(x-.256,y-.256,.813,x+.256,y+.256,.874,edge);
  // A turned base, tapered shaft and inverted lotus capital.
  const profile=[
   [.874,.248],[.899,.248,oldGold],[.905,.21],[.956,.247],[.992,.245],
   [1.052,.174],[1.093,.186],[1.122,.18,gilt],[1.17,.151],[1.22,.171],
   [1.26,.178],[1.312,.165],[1.336,.16,gilt],[1.358,.15],
   [3.213,.124],[3.269,.168],[3.299,.174,gilt],[3.349,.144],
   [3.38,.172],[3.412,.174,gilt],[3.451,.151],[3.535,.155],
   [3.632,.264],[3.669,.281],[3.701,.273,oldGold],[3.72,.239],
   [3.767,.274],[3.817,.29],[3.886,.271],[3.926,.236],[3.977,.243]
  ];
  function at([z,r],j){return [x+r*cos(j*PI/6),y+r*sin(j*PI/6),z]}
  for(let i=1;i<profile.length;i++){
   const lo=profile[i-1],hi=profile[i];
   for(let j=0;j<12;j++){
    strip([at(lo,j),at(lo,j+1),at(hi,j+1),at(hi,j)],hi[2]||(j===3?edge:timber));
   }
  }
  box(x-.31,y-.31,3.974,x+.31,y+.31,4.063,timber);
 }
 for(const x of [5.16,8.24])for(const y of [-.61,2.105])column(x,y);
 for(const y of [-.61,2.105])box(4.65,y-.134,4.061,8.75,y+.134,4.234,timber);
 for(const x of [5.16,8.24])box(x-.129,-1.05,4.071,x+.129,2.395,4.243,shade);
 // Each eave is built from one continuous strip. The ends turn up, and
 // the lobes of the cut valance carry a narrow line of gold leaf.
 const corners=[[3.95,-1.66],[9.25,-1.66],[9.25,2.439],[3.95,2.439]];
 const ridge=[[5.52,.42,6.36],[7.68,.42,6.36],[7.68,.42,6.36],[5.52,.42,6.36]];
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(let side=0;side<4;side++){
  const next=(side+1)%4,left=corners[side],right=corners[next];
  const peak=t=>mix(ridge[side],ridge[next],t);
  const lobes=side%2?10:13,N=lobes*8;
  function hem(t){
   const [x,y]=mix(left,right,t),lift=1.22*Math.pow(Math.abs(t*2-1),4);
   const z=4.285+lift,cut=z-.238-.084*sin(PI*(t*lobes%1))**.6;
   return [[x,y,cut],[x,y,cut+.025],[x,y,cut+.057],[x,y,z],[x,y,z+.128]];
  }
  let a=hem(0);
  for(let i=1;i<=N;i++){
   const t=i/N,t0=(i-1)/N,b=hem(t);
   [edge,gilt,shade,timber].forEach((c,j)=>strip([a[j],b[j],b[j+1],a[j+1]],c));
   const p=peak(t0),q=peak(t);
   const roof=(l,r,w,h)=>side%2?[l,r,w]:[l,r,h,w];
   const under=k=>[k[0],k[1],k[2]-.14];
   strip(roof(a[3],b[3],under(p),under(q)).reverse(),shade);
   strip(roof(a[4],b[4],p,q),[0xbf732f,0xc87b30,0xc6782e,0xd18a35,0xb86b29,0xc77c2e,0xd18b39][i%7]);
   // Alternating straw ends at the lip of the roof.
   const u=mix(a[4],b[4],.52);
   const dx=(right[1]-left[1])*.0015,dy=(left[0]-right[0])*.0015;
   strip([a[4],b[4],[u[0]+dx,u[1]+dy,u[2]-.06-.038*sin(7*i)]],i%3?0xb86927:0xde9339);
   a=b;
  }
 }
 box(5.44,.347,6.302,7.76,.493,6.405,red,oldGold);
 return [{id:'landingPorch',kind:20,positions:new Float32Array(positions),normals:new Float32Array(normals),
   colours:new Float32Array(colours),indices:new Uint32Array(indices),
   matrix:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}];
};
})();
