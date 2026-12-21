/* An open shelter at the edge of the landing. All coordinates in world metres. */
(function(){
'use strict';
window.porchParts=()=>shelter(false);
window.awningParts=()=>shelter(true);
function shelter(stall){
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
 function take(id,kind){
  const part={id,kind,positions:new Float32Array(positions),normals:new Float32Array(normals),
   colours:new Float32Array(colours),indices:new Uint32Array(indices),
   matrix:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])};
  positions.length=normals.length=colours.length=indices.length=0;
  return part;
 }
 if(stall){
  box(6.81,13.25,-.1,8.32,15.42,.436,0x903326);
  box(6.81,13.25,.436,8.32,15.42,.5,0xcb6d36,0xbf6230);
  box(6.85,12.96,-.1,8.28,13.25,.245,0x813024,0xc26a38);
  box(6.85,13.095,.245,8.28,13.25,.378,0x813024,0xde8a47);
  for(const x of [6.945,8.185])for(const y of [13.39,15.28]){
   box(x-.12,y-.12,.5,x+.12,y+.12,.7,edge);
   const rings=[[.7,.109],[.758,.104],[.79,.087,gilt],[.82,.057],[.902,.072],[.922,.068,gilt],[.947,.055],
    [2.318,.052],[2.36,.068],[2.38,.07,gilt],[2.406,.063],[2.43,.074,gilt],[2.459,.061],[2.562,.101],[2.63,.116]];
   const pt=(i,j)=>[x+rings[i][1]*cos(j*PI/5),y+rings[i][1]*sin(j*PI/5),rings[i][0]];
   for(let i=1;i<rings.length;i++)for(let j=0;j<10;j++)
    strip([pt(i-1,j),pt(i-1,j+1),pt(i,j+1),pt(i,j)],rings[i][2]||timber);
  }
  box(6.72,13.15,2.62,8.41,15.48,2.77,timber);
  // A half-hip at either end of the reed roof. Thin bands of warmer
  // fibres interrupt the ochre without drawing a line for every reed.
  const ends=[[6.5,12.71],[8.59,12.71],[8.59,15.64],[6.5,15.64]];
  const straw=[0xd8912f,0xe9a33a,0xd9892c,0xf4b343,0xe5a038,0xe9a238,0xe5a038];
  for(let k=0;k<4;k++){
   const a=ends[k],b=ends[(k+1)%4],N=k%2?54:38;
   const eave=(t,z)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z+.055*(2*t-1)**2];
   const high=t=>[7.545,k===0?13.81:k===2?14.54:k===1?13.81+.73*t:14.54-.73*t,4.74];
   for(let i=0;i<N;i++){
    const t=i/N,u=(i+1)/N,r=high(t),q=high(u),p=eave(t,2.81),v=eave(u,2.81);
    strip([p,v,...(k%2?[q]:[]),r],straw[(i+3*k)%7]);
    strip([eave(t,2.69),eave(u,2.69),v,p],oldGold);
    strip([p,eave((u+t)/2,2.643+.032*sin(i*8)),v],straw[i%7]);
    strip([[7.545,14.17,2.69],eave(u,2.69),eave(t,2.69)],shade);
   }
  }
  box(7.492,13.72,4.699,7.598,14.63,4.795,oldGold);
  const frame=take('clothStall',20);
  const ivory=0xffe8b8,madder=0xb33121,indigo=0x20244b;
  function textile(x,y,w,h,field,band,side=false){
   // Small, vertical warp folds. A narrow contrast edge and a row of
   // six-petalled printed flowers are sewn into the lower border.
   const pt=(u,v,eps=0)=>{
    const f=.018*sin(u*PI*4)+.012*sin(u*PI*2)-eps;
    const z=2.68-v+.012*sin(2*PI*u);
    return side?[x-f,y+u*w,z]:[x+u*w,y+f,z];
   };
   const bands=[[0,field],[h-.246,band],[h-.219,field],[h-.193,band],[h-.053,field],[h-.038,band],[h,field]];
   for(let j=0;j<bands.length-1;j++)for(let i=0;i<16;i++){
    const u=i/16,v=(i+1)/16,top=bands[j][0],bottom=bands[j+1][0];
    strip([pt(u,top),pt(u,bottom),pt(v,bottom),pt(v,top)],bands[j][1]);
   }
   for(let i=0;i<4;i++){
    const u=(i+.5)/4,v=h-.123;
    for(let j=0;j<6;j++){
     const p=(r,k)=>pt(u+r*cos(k*PI/3)/w,v+r*sin(k*PI/3),.005);
     strip([p(.006,j),p(.027,j+.46),p(.044,j),p(.027,j-.46)],field);
    }
   }
  }
  textile(7.052,13.345,.484,1.265,ivory,madder);
  textile(7.581,13.345,.479,1.488,madder,ivory);
  textile(8.221,13.57,.69,1.258,indigo,ivory,true);
  return [frame,take('hangingCotton',24)];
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
 return [take('landingPorch',20)];
}
})();
