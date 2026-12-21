/* Elastic landings in the harbour. Positive y points down.
   Only the midpoint springs up. The anchor knots stay at (0,0) and (w,0). */
(function(){
'use strict';
const {sin,cos,min,max,PI}=Math;
const ink='#241422',plum='#361b29',umber='#643022',ochre='#cb6d17',
      gold='#ffb41f',pale='#ffe49a',cream='#fff2c8',madder='#a7221c',
      red='#df4022',blue='#132549',indigo='#183775',
      teal='#0f4b49',peacock='#127568',reed='#87d1a6';
window.sailSpring=function(c,type,w,h,kick=0,t=0){
 if(!(w>0&&h>0))return;
 const k=max(0,min(1,kick)),mid=w*.5,up=-12*k;
 const wave=1.48*t+w*.033+h*.017;
 const rise=u=>4*up*u*(1-u);
 const start=(x,y)=>{c.beginPath();c.moveTo(x,y)};
 const line=(x,y)=>c.lineTo(x,y), q=(x,y,a,b)=>c.quadraticCurveTo(x,y,a,b);
 function stroke(col,n){c.strokeStyle=col;c.lineWidth=n;c.stroke()}
 function fill(col){c.fillStyle=col;c.fill()}
 function oval(x,y,r,s,col,angle=0){
  c.beginPath();c.ellipse(x,y,r,s,angle,0,2*PI);fill(col);
 }
 function jewel(x,y,r,s,col){
  start(x,y-s);line(x+r,y);line(x,y+s);line(x-r,y);fill(col);
 }
 function bow(y,colour,n){
  start(0,y);q(mid,2*up+y,w,y);stroke(colour,n);
 }
 // Poles remain upright as the cloth between them springs back.
 function pole(x,d){
  c.save();c.translate(x,0);c.scale(d,1);
  start(-3,6);line(3,6);line(4.5,h);line(-4.6,h);fill(ink);
  start(-1,9);line(2,9);line(2.6,h);line(-.7,h);fill('#4b212a');
  start(2.4,12);line(3.3,h-4);stroke('#8d4628',.76);
  const base=h-19;
  start(-4,base-3);q(-9,base+2,-5,base+7);line(-6,h);line(6,h);
  line(5,base+7);q(9,base+2,4,base-3);fill(plum);
  for(const y of [24,28,base-4,base+7]){
   start(-4.6,y);q(0,y+1,4.6,y-.2);stroke(ink,4.3);stroke(gold,1.66);
  }
  start(-7,h-.8);line(7,h-.8);stroke(ink,2.5);
  c.restore();
 }
 function cloth(){
  pole(7,1);pole(w-7,-1);
  const bays=2*Math.round(w/49)+1,step=w/bays;
  // Small indigo and saffron pennants at the points of the hem.
  for(let i=1;i<bays;i++){
   const u=i/bays,x=w*u,y=37+rise(u)*.6;
   const sway=2.9*sin(wave*1.5-i*.8)+k*(i%2?5:-5);
   const end=y+18+3*sin(i*3.8)-k*6;
   start(x-6,y-3);line(x+6,y-3);q(x+5,y+9,x+sway,end);line(x-6,y+3);
   fill(i%2?indigo:gold);stroke(ink,1);
   start(x-3,y+4);line(x+sway*.46,y+8);line(x+3,y+4);stroke(i%2?pale:madder,1.4);
   oval(x+sway,end,1.35,1.65,pale);
  }
  const dy=u=>36+rise(u)*.68+sin(2*PI*u)*sin(wave)*.85;
  start(0,1);q(mid,2*up+1,w,1);line(w,dy(1));
  for(let i=bays-1;i>=0;i--)q((i+.5)*step,dy((i+.5)/bays)+11,i*step,dy(i/bays));
  c.closePath();fill(madder);stroke(ink,2);
  for(let i=0;i<bays;i++){
   const u=i/bays,v=(i+1)/bays,a=i*step,b=a+step,m=(a+b)*.5;
   const l=rise(u),r=rise(v),y=rise((u+v)*.5),hem=dy((u+v)*.5);
   start(a+.3,2+l);line(b-.2,2+r);line(b-.3,dy(v)-2);q(m,hem+8,a+.3,dy(u)-1);fill(i%2?red:'#c82e1b');
   start(a+1,l+2);line(a+step*.25,l+3);q(a+4,y+16,a+1,dy(u)-3);fill('#ff813451');
   start(a+2,dy(u)-.8);q(m,hem+7,b-2,dy(v)-.8);stroke(gold,1.4);
   if(i!==Math.floor(bays/2)&&Math.abs(m-mid)>20){
    const z=y+15.5;
    c.beginPath();
    for(let j=0;j<6;j++){
     const a=PI*j/3,x=m+4*cos(a),y=z+4*sin(a);
     c.moveTo(x,y);c.ellipse(x,y,2.4,1.16,a,0,2*PI);
    }
    fill(i%2?cream:gold);oval(m,z,1.15,1.15,pale);
   }
  }
  bow(29,blue,9);bow(24.5,cream,1.3);bow(33.4,gold,1.65);
  c.beginPath();
  for(let i=1;i<bays*2;i++){
   const x=i*step*.5,y=rise(x/w)+29;
   c.moveTo(x-2,y);line(x,y-1.9);line(x+2,y);line(x,y+1.9);
  }
  fill(pale);
 }
 function fishing(){
  pole(4,1);pole(w-4,-1);
  // A net drawn as opposing families of knots on a hanging catenary.
  const n=Math.max(10,2*Math.round(w/20)),depth=min(h*.55,39+w*.155);
  function at(u,v){
   const a=4*u*(1-u);
   return [w*u+(1-2*u)*4*v+v*a*2.1*sin(wave),
     3+rise(u)*(1-.45*v)+v*(12+a*(depth-14+sin(wave)*1.7))];
  }
  start(0,2);q(mid,2*up+2,w,2);
  for(let i=n;i>=0;i--)line(...at(i/n,1));
  c.closePath();fill('#0a4247cf');stroke(ink,2.3);
  // The crossed cords use one path each. Leave the water visible between.
  for(const d of [-1,1]){
   c.beginPath();
   for(let i=-4;i<=n+4;i++){
    let active=false;
    for(let j=0;j<=8;j++){
     const u=(i+d*j*.5)/n,v=j/8;
     if(u<0||u>1)continue;
     const a=at(u,v);
     if(!active)c.moveTo(...a);else line(...a);
     active=true;
    }
   }
   stroke(d===1?peacock:teal,2.7);
   stroke(d===1?'#5bd6b5':'#86cab3',1.08);
  }
  start(...at(0,1));
  for(let i=1;i<=n;i++)line(...at(i/n,1));
  stroke(ink,4);stroke('#df9533',2.2);
  for(let i=1;i<n;i++){
   const [x,y]=at(i/n,1),big=(i-n/2)%2===0;
   const j=2*sin(wave*1.35+i*.5)+k*(.5-i/n)*7;
   if(big){
    start(x,y);q(x,y+4,x+j,y+6);stroke(ink,2.1);
    oval(x+j,y+6,3.8,4.7,umber,j*-.09);
    oval(x+j,y+5,3.2,3.6,gold);
    oval(x+j-1,y+4,1.77,2,cream);
   }else oval(x,y,1.55,1.7,cream);
  }
  bow(5,teal,5);bow(7,reed,1.2);
 }
 function frond(x,y,side,length,drop,bend,phase,tone){
  const flutter=sin(wave+phase)*2.3;
  c.save();c.translate(x,y);c.scale(side*length/100,(drop+flutter-k*4)/50);
  // Split blades along one edge only. The upper edge stays unbroken.
  start(0,0);q(78,-bend,100,50);
  q(91,41,81,38);line(76,27);line(78,37);
  q(73,35,69,34);line(61,21);line(65,33);
  q(57,31,51,30);line(41,18);line(47,29);
  q(18,25,0,0);c.closePath();fill(tone);stroke('#17252a',1.05);
  start(2,1);q(66,1-bend*.67,97,46);q(65,4-bend*.67,2,3);fill(gold);
  c.restore();
 }
 function palm(){
  const x=mid,y=up+7;
  const base=x-min(w*.26,h*.26),reach=x-base;
  const trunk=t=>[base+reach*(.25*t+.75*t*t),h-(h-y)*t];
  start(base-9,h);q(base+reach*.125-6,(h+y)*.5,x-4,y);
  line(x+5,y);q(base+reach*.125+6,(h+y)*.5,base+9,h);fill(ink);
  start(base-6,h);q(base+reach*.125-5,(h+y)*.5,x-3,y);
  line(x+1,y);q(base+reach*.125+1,(h+y)*.5,base+2,h);fill(plum);
  const rings=Math.round(h/21);
  for(let i=1;i<rings;i++){
   const u=i/rings,[a,b]=trunk(u),r=8-4*u;
   start(a-r,b-1);q(a,b-1,a+r,b+2);stroke(ochre,2);stroke(gold,1);
  }
  for(const dir of [-1,1]){
   const p=dir>0;
   // A broad upper blade is tied to the gold span at each end.
   c.save();c.translate(mid,0);c.scale(dir,1);
   start(0,up+1);q(mid*.5,up+1,mid,1);q(mid*.78,18+up*.45,0,up+12);
   fill('#164433');stroke(ink,1);
   start(0,up+5);q(mid*.72,up*.56+6,mid-3,3);stroke('#ba7e27',1);
   c.restore();
   frond(x,y,dir,mid*.999,p?26:30,8,dir,'#174236');
   frond(x,y+2,dir,mid*.878,p?53:48,3,dir+1.6,'#20553b');
   frond(x,y+4,dir,mid*.53,p?61:66,-6,dir+3,'#12332e');
  }
  for(let i=0;i<3;i++){
   const X=x+8*(i-1),Y=y+(i===1?26:21);
   oval(X,Y,5.45,6.35,ink,i-.5);
   oval(X,Y-.5,4.65,5.45,i===1?'#a84b1b':'#cb7523',i-.5);
   oval(X-1.4,Y-2.5,2.5,1.26,gold,-.65);
  }
 }
 function crest(){
  // A double arrow woven into the top border, never above the landing.
  c.save();c.translate(mid,up);
  start(-18,2);line(18,2);q(16,23,0,28);q(-16,23,-18,2);fill(blue);stroke(gold,1.45);
  for(let i=0;i<2;i++){
   const y=6.5+7.2*i;
   start(-9,y+5.1);line(0,y);line(9,y+5.1);stroke(cream,3.25);
  }
  c.restore();
  bow(2.6,ink,5.2);bow(2,gold,3.76);bow(.68,pale,1.35);
  for(let i=0;i<2;i++){
   const x=i?w-4:4;
   jewel(x,4.3,5,4.3,umber);jewel(x,4.3,4,3.5,gold);oval(x,3,1.6,1.35,cream);
  }
 }
 c.save();
 try{
  c.lineJoin='round';c.lineCap='round';
  if(type==='net')fishing();else if(type==='palm')palm();else cloth();
  crest();
 }finally{c.restore()}
};
})();
