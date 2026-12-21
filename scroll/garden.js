// Western court, Mangalore. Painted in local stage coordinates with the floor at y = 0.
(()=>{
'use strict';
const ink='#2b1422',wood='#361822',umber='#6d3020',gold='#f4a126',gilt='#ffca51',
  paper='#ffe7b8',madder='#ad3016',bay='#122f32',leaf='#174436',sea='#0f332e';
const {PI,sin,cos,sqrt}=Math;
function brushes(c){
 c.lineJoin=c.lineCap='round';
 function mark(d,f,s,w=1){
  const p=typeof d==='string'?new Path2D(d):d;
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 }
 function line(d,s=ink,w=1){mark(d,null,s,w)}
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,f,s,sw=1,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke()}
 }
 function flower(x,y,r,f=paper){
  for(let i=0;i<6;i++){const a=i*PI/3;oval(x+.6*r*cos(a),y+.6*r*sin(a),.51*r,.29*r,f,null,0,a)}
  oval(x,y,.26*r,.26*r,'#db7822');
 }
 function at(x,y,s,draw){
  c.save();c.translate(x,y);c.scale(s,s);draw(c);c.restore();
 }
 return {mark,line,box,oval,flower,at};
}
// Banana leaves are built from an arch and two separately split margins.
function plant(c){
 c.save();const {mark,line,oval}=brushes(c);
 mark('M-9 0Q-7 -43 -16 -95L13 -87Q2 -58 9 0Q1 -3 -9 0',leaf);
 mark('M-2 0L-11 -102L-5 -93L4 -8Z','#94612d');
 const blades=[
 [-96,-187,-114,-208,19,sea], [84,-204,32,-212,19,'#174234'],
 [10,-228,-42,-196,21,leaf], [-128,-103,-51,-187,24,'#103831'],
 [124,-122,63,-193,23,sea],[-106,-64,-72,-134,19,'#215641'],
 [105,-47,66,-139,20,'#164734'],[27,-13,-23,-96,18,'#0c372f']];
 blades.forEach(([x,y,h,k,size,col],id)=>{
  const ox=0,oy=-72+id*1.6;
  function pt(t,a){
   const u=1-t,dx=(h-ox)*u+(x-h)*t,dy=(k-oy)*u+(y-k)*t;
   const e=a*size*sin(t*PI)**.79/Math.hypot(dx,dy);
   return [ox*u*u+2*u*t*h+x*t*t-dy*e,oy*u*u+2*u*t*k+y*t*t+dx*e]
  }
  let d='M'+pt(0,0);
  for(const sign of [-1,1]){
   for(let i=0;i<=44;i++){
    const t=(sign<0?i:44-i)/44;
    if(t>.24&&t<.97&&(i+id*2+(sign<0?1:4))%7===0){
      const cut=.2+.53*Math.abs(sin(i*13.7+id));
      d+='L'+pt(t-.057,sign*cut);
    }
    d+='L'+pt(t,sign*(1+.047*sin(i*.75+id)));
   }
  }
  mark(d+'Z',col);
  for(let i=3;i<10;i+=2){
   const t=i/11;
   line('M'+pt(t-.086,0)+'L'+pt(t,.96),'#ae822e66',.8)
  }
  line('M0 '+(id%2?-19:-9)+' Q'+(x*.017)+' -58 0 '+oy+' Q'+h+' '+k+' '+x+' '+y,'#df902d',1.35);
  oval(0,oy,1.4,1.8,gold)
 });
 c.restore()
}
function tree(c){
 const {mark,line,oval}=brushes(c);
 mark('M-16 0Q-12 -105 -19 -154Q-62 -212 -96 -215L-91 -223Q-47 -210 -18 -182Q-18 -222 -47 -255L-37 -256Q-1 -205 0 -174Q33 -216 86 -243L89 -230Q30 -202 8 -151Q4 -45 27 0Z',wood);
 line('M-8 -8Q-3 -96 -12 -155Q-36 -207 -82 -218','#ac6528',2);
 for(let j=0;j<3;j++){
  const col=[bay,'#123e35','#204c38'][j];
  const x=[0,75,-60][j],y=[-274,-230,-215][j],r=[123,84,93][j];
  oval(x,y,r,.76*r,col);
  for(let i=0;i<22;i++){
   const a=2*PI*i/22,h=(.204+.101*sin(i*7.82))*r;
   oval(x+r*.89*cos(a),y+.67*r*sin(a),1.39*h,1.05*h,col)
  }
  for(let i=0;i<18;i++){
   const t=i*2.42+.2*j,q=.83*sqrt(i/18),u=x+r*cos(t)*q,v=y+.77*r*sin(t)*q;
   for(const sign of [-1,1])oval(u+5*sign,v,7,2.25,i%6?'#77904a6b':'#bd8b38',null,1,-sign*.72);
  }
 }
}
function shrub(c){
 const {mark,line,oval,flower}=brushes(c);
 for(let i=0;i<12;i++)oval(-76+14*i,-22-15*sin(.29*i),27+5*sin(i),26+7*sin(2*i),sea);
 for(let i=0;i<26;i++){
  const x=i*6-75,y=-8-22*Math.abs(cos(i*1.85))-21*sin(i*PI/26);
  oval(x,y,9,3.5,i%4?'#27553b':'#455f35',null,1,i*2.37);
  if(i%3===1)flower(x+7,y-9,3.2+i%4);
 }
}
function column(c){
 const {mark,line,box,oval}=brushes(c);
 mark('M-51 -172H51L40 -157Q27 -157 28 -146Q14 -146 13 -135L7 -129L10 -57C20 -40 9 -39 12 -29H17V0H-17V-30H-12C-10 -40 -19 -43 -10 -57L-7 -129L-14 -135Q-15 -149 -28 -146Q-27 -157 -40 -157Z',ink);
 line('M-43 -166Q-30 -166 -31 -158Q-22 -159 -22 -150L-14 -150L-11 -144H11L14 -150L22 -150Q22 -159 31 -158Q30 -166 43 -166',gold,2);
 for(const y of [-136,-131,-58,-54,-34]){oval(0,y,12.5,2,gold);line('M-9 '+(y-.5)+' h11',gilt)}
 box(-6,-123,2,62,'#602928')
}
function house(c){
 const {mark,line,box,oval,flower,at}=brushes(c);
 // Stone courses, lime plaster and a pair of recessed shuttered windows.
 box(-263,-175,526,156,'#a64a23');box(-258,-158,516,118,'#eb9950');
 box(-240,-144,480,84,'#ffd08b');box(-257,-70,514,4,madder);
 for(const s of [-1,1]){
  box(s*146-37,-140,74,61,wood);
  for(let u=-29;u<=29;u+=8)box(s*146+u,-137,2.6,54,'#90411e');
  for(let y=-137;y<-82;y+=12)box(s*146-34,y,68,2.6,'#914622');
  box(s*146-43,-81,86,7,umber);
  for(let i=0;i<4;i++)flower(s*(75+i*56),-53,4,madder)
 }
 box(-56,-159,112,125,ink);box(-43,-140,86,105,'#5c2019');
 for(let j=-40;j<42;j+=10)box(j,-139,1.3,104,'#80381f');
 for(const x of [-49,-2,45]){box(x,-142,3,110,ink);box(x,-137,1,102,'#e28727')}
 for(const x of [-28,25])for(const y of [-122,-98,-75,-52])oval(x,y,3,3,gold);
 box(-275,-39,550,43,umber);
 box(-282,-38,564,5,gold);box(-278,-31,556,11,'#ae4422');
 box(-290,-18,580,4,'#df7832');box(-290,-13,580,17,'#922f19');
 for(let x=-260;x<290;x+=53)line('M'+x+' -14v14 m-24 -21v-10','#672120',1.4);
 for(const x of [-237,-77,77,237])at(x,0,1,column);
 mark('M-317 -167L-287 -191L285 -191L319 -167Q260 -160 0 -162Q-260 -160 -317 -167Z',ink);
 for(let i=-15;i<16;i++){
  const x=i*18;
  mark('M'+x+' -164q3 9 1 15l8 -14Z',i%3?leaf:'#a9531c')
 }
 // Three bands of overlapping palm thatch. Each course follows its own eave.
 const span=[119,194,261,323],levels=[-333,-287,-223,-178];
 for(let j=0;j<3;j++){
  const sx=span[j],ex=span[j+1],y=levels[j],b=levels[j+1];
  const g=(x,f)=>[x*(sx+(ex-sx)*f),y+(b-y)*f+(1-x*x)*(5+j*3)-5*Math.abs(x)**8];
  mark('M'+g(-1,0)+' Q0 '+(y+19)+' '+g(1,0)+'L'+g(1,1)+' Q0 '+(b+26)+' '+g(-1,1)+' Z',['#efa12e','#ee9521','#ffb339'][j],ink,1.2);
  const n=Math.floor(ex*.6);
  for(let i=0;i<=n;i++){
   const u=2*i/n-1;
   const e=.93+.085*cos(i*3.1+j)+.073*sin(i*2.35);
   line('M'+g(u,.09+.33*Math.abs(cos(i*3.81)))+'L'+g(u,e),i%3?'#eb7f21':'#ffd971',1.3);
   line('M'+g(u,.81+.07*cos(i*2.4))+'L'+g(u-.007,e+.048),i%4?'#843417':'#ffdb69',1.21)
  }
  line('M'+g(-1,1)+' Q0 '+(b+27)+' '+g(1,1),'#652516',2);
 }
 line('M-145 -335Q-121 -322 0 -325Q121 -322 145 -335',wood,7);
 line('M-144 -338Q-121 -326 0 -328Q121 -326 144 -338',gold,2.5);
 for(const x of [-120,0,120]){
  const s=x?.73:1.21;
  at(x,-330,s,()=>{
   box(-2,-34,4,35,umber);
   oval(0,-1,9,3,gold,ink);oval(0,-9,6,6,gilt,ink);
   mark('M-7 -14C-8 -22 -2 -24 0 -31C3 -22 9 -22 7 -14Z',gold,ink);
   oval(0,-13,7,2.3,gilt,ink);oval(0,-32,2,2.5,gilt,ink)
  })
 }
}
function grove(c){
 c.save();
 const {at}=brushes(c);
 at(-425,0,1.24,tree);at(-224,0,.96,tree);at(49,0,.82,tree);at(254,0,1.08,tree);at(464,0,.84,tree);
 at(-70,-5,1,house);
 at(439,-5,1.52,plant);at(-479,-10,1.12,plant);at(246,-6,.79,plant);
 for(const x of [-530,-421,-338,174,280,478,550])at(x,-7,.81+.11*cos(x),shrub);
 c.restore()
}

function well(c,t=0){
 c.save();
 const {line,mark,oval,flower,at,box}=brushes(c);
 // Copper-tipped wooden uprights, turned axle and fibre rope.
 for(const x of [-95,78]){
  box(x-8,-264,16,232,ink);box(x-7,-245,2,184,'#783922');
  for(const y of [-263,-248,-96,-91]){
   oval(x,y,11,3,wood,ink);oval(x,y-1,10,1.6,gold)
  }
  oval(x,-271,11,10,wood,ink);
  oval(x,-282,9,3,gold,ink);
  mark('M'+(x-6)+' -285l6 -9 6 9Z',ink)
 }
 line('M-116 -258H100',ink,12);
 line('M-114 -260H99',gold,1.4);
 for(const x of [-100,73])for(let i=0;i<5;i++)line('M'+(x+i*3)+' -265l-4 14','#b47733',2.6);
 const h=5*sin(t*.87);
 line('M-25 -257L-25 -62M11 -255L11 '+(-148+h),umber,3.7);
 line('M-24 -257L-24 -62M12 -255L12 '+(-148+h),gilt,1);
 oval(-7,-255,21,21,wood,ink,2);oval(-7,-255,17,17,null,gold,1.4);
 c.save();c.translate(-7,-255);c.rotate(h/18);
 for(let i=0;i<4;i++){line('M-15 0H15','#e08f29',1.75);c.rotate(PI/4)}
 oval(0,0,5,5,gilt,ink,2);c.restore();
 function vessel(c){
  mark('M-18 -44Q-10 -37 -22 -33C-34 -24 -29 -7 -18 -2Q0 3 18 -2C29 -7 34 -24 22 -33Q10 -37 18 -44Z','#c15c16',ink,1.4);
  mark('M-16 -40Q-15 -35 -23 -30C-32 -20 -24 -6 -12 -4Q7 -4 16 -9C26 -13 25 -28 17 -31Q12 -34 14 -40Z','#f0a021');
  oval(-14,-19,6,8,gilt);oval(-15,-22,2.1,3.7,paper);
  oval(0,-44,20,4,umber,gold,2.5);
  line('M-17 -37Q0 -34 17 -37M-25 -30Q0 -25 25 -30',umber,1.7);
  line('M-23 -7Q0 1 23 -7M-26 -28Q0 -23 25 -28',gilt,1.8);
  line('M-22 -4Q-1 2 21 -4',ink,1.42)
 }
 at(11,-125+h,.78,()=>{
  line('M-16 -45Q0 -100 16 -45',ink,2.8);line('M-16 -45Q0 -96 16 -45',gold,1.2);
  vessel(c)
 });
 // Elliptical masonry courses follow the contour of the well.
 oval(0,-28,125,22,umber,ink);
 oval(0,-33,123,19,'#da5824',umber);
 mark('M-117 -93V-30C-117 -9 117 -9 117 -30V-93Z',umber);
 const clay=['#bd3919','#a9351b','#dc5b20','#ab3619','#ce431c','#db5026'];
 for(let j=0;j<3;j++){
  const y=-86+j*18.2,pt=(a,v)=>[-117*cos(a),y+v+15*sin(a)];
  const start=j%2?-.5:0;
  for(let i=start;i<7;i++){
   const a=Math.max(0,PI*i/7),b=Math.min(PI,PI*(i+1)/7);
   const corners=[pt(a+.008,0),pt(b-.008,1),pt(b-.008,17),pt(a+.008,16.7)];
   mark('M'+corners.join('L')+'Z',clay[(Math.floor(i)+j*3+6)%6]);
   line('M'+corners[0]+'L'+corners[1],'#f78936',1.7)
  }
 }
 mark('M-125 -98V-86C-125 -61 125 -61 125 -86V-98Z','#b93b17',umber,1.4);
 oval(0,-98,125,21,'#e76e26',umber,1.3);
 oval(0,-98,97,14,ink,umber);
 mark('M-95 -99Q0 -123 94 -99Q0 -111 -95 -96Z','#79331f');
 line('M-25 -110v24','#c57e29',2.6);
 line('M-123 -98C-121 -72 122 -71 124 -98',gilt,2);
 for(let i=0;i<10;i++){
  const a=PI*i/5;
  line('M'+[98*cos(a),-98+14*sin(a)]+'L'+[124*cos(a),-98+20*sin(a)],umber,1.2)
 }
 at(-136,-7,1.33,vessel);at(-94,-3,.86,vessel);
 at(142,-11,1.02,vessel);
 for(let i=0;i<3;i++)flower(41+i*9,-81+4*cos(i),5.21-i*.42);
 // A continuous white loop circles each dot.
 c.save();c.translate(21,2);c.scale(1,.254);
 for(let i=0;i<4;i++){
  line('M-19 0Q0 -19 19 -38Q38 -57 51 -38Q63 -23 38 -9L0 19',paper,2.9);
  oval(37,-30,3.6,3.6,paper);c.rotate(PI/2)
 }
 oval(0,0,4,4,paper);c.restore();
 c.restore()
}
window.wellGarden={grove,well,plant};
})();

