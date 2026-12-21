// The shore seen above the eaves. All ink stays inside the cached painting.
(()=>{
'use strict';
const ink='#261321', plum='#411a28', shade='#60222b', lac='#842225',
 madder='#a72b1e', clay='#c43f1c', red='#e8501c', coral='#f2712e', saffron='#e09334',
 gold='#ffb82e', cream='#ffe7af', gilt='#f5bc59', leaf='#193536', palm='#143433';
const {cos,sin,PI,min,max,round}=Math;
function brushes(c){
 c.lineJoin='round';c.lineCap='round';
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function path(d,f,s,w){
  const p=typeof d==='string'?new Path2D(d):d;
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke(p)}
 }
 function line(d,s,w){path(d,null,s,w)}
 function oval(x,y,rx,ry,f,a=0){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*PI);c.fillStyle=f;c.fill()
 }
 function bloom(x,y,r,f){
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   oval(x+.67*r*cos(a),y+.67*r*sin(a),r*.39,r*.155,f,a)
  }
  oval(x,y,r*.21,r*.21,f)
 }
 function at(x,y,s,k,draw){c.save();c.translate(x,y);c.scale(s,k);draw();c.restore()}
 return {rect,path,line,oval,bloom,at}
}
window.sailTemple=function(c,t=0){
 c.save();
 c.beginPath();c.rect(-320,-268,640,268);c.clip();
 const {rect,path,line,oval,bloom,at}=brushes(c);
 const brass='#d89537', tile='#bb391e', edge='#df7330', wall='#db8c43';
 function finial(x,y,s){
  at(x,y,s,s,()=>{
   path('M-5 1L-3 -3Q-7 -9 -2 -11L0 -17L2 -11Q7 -9 3 -3L5 1Z',brass,plum,1.3);
   oval(-1,-7,1.4,2.2,cream);rect(-5,-3,10,1.3,gilt)
  })
 }
 function pennant(x,y,s,phase){
  at(x,y,s,s,()=>{
   line('M0 0V-40',plum,2.9);line('M-.6 -2V-39',brass,1);
   oval(0,-41,2.35,3.25,gilt);
   const p=new Path2D();
   const point=(u,h)=>[u*(50+2*sin(t*2)), -39+u*(8+5*sin(6*u-3*t+phase))+h*(1-u*.83)*13];
   p.moveTo(...point(0,0));
   for(let i=1;i<=18;i++)p.lineTo(...point(i/18,0));
   for(let i=18;i>=0;i--)p.lineTo(...point(i/18,1));
   p.closePath();path(p,'#d32416',lac,1.2);
   const thread=new Path2D();
   thread.moveTo(...point(0,.26));
   for(let i=1;i<=18;i++)thread.lineTo(...point(i/18,.26));
   line(thread,gilt,1)
  })
 }
 // A stack of projecting rain roofs, with an open band of timber below each.
 function tier(y,half,r,h,body,colour,base=0){
  const top=y-h;
  rect(-body,y,body*2,base-y,wall);
  rect(-body,y,body*2,min(18,base-y),plum);
  for(let x=-body+6;x<body;x+=10)rect(x,y+4,2,min(11,base-y-4),'#924025');
  for(let d of [-1,1]){
   const x=d*(body-6);
   rect(x-3,y,6,base-y,plum);rect(x-4,y+13,8,1.8,brass)
  }
  path(`M${-half} ${y} L${-half+12} ${y+8} Q0 ${y+13} ${half-12} ${y+8} L${half} ${y}Z`,plum);
  path(`M${-half} ${y}Q${-r-16} ${y-.55*h} ${-r} ${top} H${r} Q${r+16} ${y-.55*h} ${half} ${y} Q0 ${y+5} ${-half} ${y}Z`,colour,plum,1.7);
  for(let d of [-1,1]){
   const o=d*half,a=d*r;
   path(`M${a} ${top+1}Q${a+17*d} ${y-.55*h} ${o-2*d} ${y} L${o*.62} ${y}Z`,d>0?madder:edge);
   line(`M${a} ${top+1}L${o*.61} ${y+1}`,lac,1.2);
   for(let k=1;k<=4;k++){
    const f=k/5;
    line(`M${a*f} ${top+3}L${o*.6*f} ${y}`,lac,1)
   }
  }
  line(`M${-half+2} ${y}Q0 ${y+4} ${half-2} ${y}`,edge,1.8);
  line(`M${-r-3} ${top}H${r+3}`,plum,4);
  line(`M${-r-3} ${top-1}H${r+3}`,gilt,1.4)
 }
 function grove(x,y,s){
  at(x,y,s,s,()=>{
   path('M-10 6L-4 -79L-44 -112L-40 -115L-2 -91L4 -137L8 -129L6 -85L38 -111L43 -109L7 -74L11 6Z',plum);
   for(let i=0;i<3;i++){
    const px=[-32,29,-3][i],py=[-92,-100,-136][i],f=['#263638',palm,'#214139'][i];
    oval(px,py,34,28,f);
    for(let j=0;j<12;j++)oval(px+30*cos(j*PI/6),py+24*sin(j*PI/6),11+2*cos(j*2),10+sin(j),f);
    for(let j=0;j<8;j++){
     const u=px+27*cos(j*2.43)*sin(2*j),v=py-17+4*j;
     for(const d of [-1,1])oval(u+3*d,v,4,1.35,j===2?brass:'#7b7741',-.65*d)
    }
   }
  })
 }
 function hall(x,y,s){
  at(x,y,s,s,()=>{
   tier(-57,118,54,40,93,tile);
   for(let i=-2;i<=2;i++){rect(35*i-10,-39,20,39,shade);rect(35*i-7,-35,14,35,ink)}
   for(const dx of [-53,53])finial(dx,-96,.77);
   finial(0,-96,.96);rect(-96,-5,192,5,plum)
  })
 }
 grove(-205,1,.95);grove(234,1,.71);
 hall(186,0,1.075);hall(-213,0,.86);
 at(133,0,.82,.82,()=>{
  tier(-64,64,27,26,46,lac);tier(-104,54,25,30,34,tile,-90);tier(-147,42,10,29,23,clay,-134);
  rect(-18,-46,36,46,lac);rect(-14,-42,28,42,ink);rect(-20,-47,40,2.5,brass);
  pennant(0,-175,.86,3);finial(-10,-175,.74);finial(10,-175,.74)
 });
 at(-21,0,1,1,()=>{
  tier(-74,162,77,43,123,tile);
  tier(-131,122,54,36,81,madder,-117);
  tier(-182,89,25,37,53,tile,-167);
  for(const x of [-77,77])finial(x,-117,.76);
  for(const x of [-54,54])finial(x,-167,.8);
  for(const x of [-25,25])finial(x,-219,.88);
  pennant(0,-219,1.05,.1);finial(0,-218,1.32);
  for(let d of [-1,1]){
   rect(d*77-17,-56,34,56,shade);
   rect(d*77-12,-50,24,50,ink);
   bloom(d*44,-30,7,lac);
   rect(d*107-3,-64,6,64,plum)
  }
  rect(-29,-61,58,61,madder);rect(-24,-56,48,56,plum);rect(-20,-52,40,52,ink);
  line('M-25 -4V-54H25V-4',brass,1.6);
  line('M-21 -50Q0 -35 21 -50',brass,1.3);
  for(let i=-3;i<=3;i++)oval(i*6,-42.5-i*i*.56,1.7,1.7,brass);
  rect(-125,-7,250,7,plum);rect(-124,-9,248,2.7,brass)
 });
 for(const x of [-275,275])at(x,0,1,1,()=>{
  rect(-32,-16,64,20,leaf);
  for(let i=0;i<8;i++)oval(-34+i*10,-9-sin(i*.45)*11,10,11+2*sin(i),leaf)
 });
 c.restore()
};
window.sailRoof=function(c,w,h){
 if(!(w>0&&h>0))return;
 c.save();
 const {rect,path,line,oval,bloom,at}=brushes(c);
 c.beginPath();c.rect(-8,0,w+16,h);c.clip();
 const e=min(111,round(h*.35),round(58+.13*w));
 // Opposite planes. The cadence of the clay courses is constant across spans.
 const edge=y=>-6*(y-12)/(e-12);
 rect(5,e-6,w-10,h-e+8,'#ffdfac');
 rect(5,e,w-10,37,'#f6b968');
 rect(5,e+38,w-10,3,madder);
 rect(5,e+44,w-10,1.3,madder);
 const bays=max(1,round((w-19)/124)),pitch=(w-32)/bays;
 const vh=min(108,max(41,h-e-76)),vy=e+60;
 for(let j=0;j<bays;j++){
  const x=16+pitch*(j+.5),a=min(33,pitch*.236);
  rect(x-a-5,vy-4,2*a+10,vh+7,madder);rect(x-a-2,vy-2,a*2+4,vh+3,ink);
  for(let i=-2;i<=2;i++){
   rect(x+i*a*.37-1.6,vy,3.5,vh,'#8f3924');rect(x+i*a*.37-1.4,vy,1,vh,'#c2732a')
  }
  rect(x-a-6,vy-6,a*2+12,4,plum);
  rect(x-a-9,vy+vh,a*2+18,6,plum);
  rect(x-a-7,vy+vh,a*2+14,1.6,saffron);
  for(let i=-2;i<=2;i++)bloom(x+i*pitch*.145,vy+vh+22,4.4,madder);
  if(h>vy+vh+46){
   rect(x-pitch/2,vy+vh+36,pitch,h,lac);
   rect(x-pitch/2,vy+vh+37,pitch,3,gilt);
   rect(x-pitch/2,vy+vh+43,pitch,2,saffron);
   for(let i=0;i<8;i++){
    const y=vy+vh+50+22*i;
    if(y>h)break;
    rect(x-pitch/2,y,pitch,1.5,shade);
    rect(x+(i%2?.11:-.16)*pitch,y,1.4,22,shade)
   }
  }
 }
 for(let i=0;i<=bays;i++){
  const x=16+i*pitch;
  rect(x-8,e,16,h,ink);rect(x-5,e+22,2,h,plum);
  for(const y of [e+34,e+39,vy+vh+8,vy+vh+15])rect(x-9,y,18,2.5,gold);
  if(i>0&&i<bays)oval(x,vy+vh+24,11,9,plum);
  for(let d of [-1,1]){
   if(i===0&&d===-1||i===bays&&d===1)continue;
   at(x,e,d,1,()=>{
    path('M0 0H41V13Q41 19 30 18Q29 25 22 23Q22 31 14 29H3Z',ink);
    line('M9 25H15Q19 25 17 19Q25 21 24 14H34',gold,1.55);
    oval(12,19,1.7,1.7,gilt)
   })
  }
 }
 // Deep fascia and the overhanging ends of the rafters.
 rect(-5,e-3,w+10,12,ink);rect(-6,e+4,w+12,2,clay);
 for(let i=0,n=round(w/17);i<n;i++)rect((i+.5)*w/n-4,e+6,8,5,plum);
 path(`M0 9H${w}L${w+7} ${e+1}H-7Z`,madder,plum,1.4);
 const rows=max(3,round((e-12)/20)),n=max(7,round(w/18)),dy=(e-12)/rows;
 for(let j=rows-1;j>=0;j--){
  const a=12+j*dy,b=a+dy;
  const u=i=>edge(a)+(w-2*edge(a))*i/n;
  const v=i=>edge(b)+(w-2*edge(b))*i/n;
  for(let i=0;i<n;i++){
   const l=u(i),r=u(i+1),L=v(i),R=v(i+1);
   const z=b+1.24*sin(1.4*j+2.7*i),m=(L+R)*.5;
   path(`M${l} ${a-1}L${r} ${a-1}L${R} ${z-2}Q${m} ${z+2} ${L} ${z-2}Z`,
    [clay,red,'#d5431c','#d94b21'][((i*7+j*11+(i%3)*i)%4)],lac,1.33);
   line(`M${l+2} ${a+1}L${L+2} ${z-3}`,coral,2.4);
   line(`M${L+3} ${z-3}Q${m} ${z-.5} ${R-4} ${z-3}`,saffron,.98)
  }
 }
 // A level, continuous band reads as the landing even at speed.
 rect(0,0,w,15,ink);rect(0,.5,w,4.8,cream);rect(0,5.2,w,4,gold);
 rect(0,9,w,2,madder);rect(0,11,w,1.6,gilt);
 for(const x of [2,w-9]){rect(x,3,7,9,'#db7926');rect(x+2,3,2,8,cream)}
 c.restore()
};
})();
