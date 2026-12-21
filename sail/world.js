/* Painted layers, laid out in world units. The runner's physics never depend
   on screen orientation. Detailed fixed marks are cached on small sheets. */
(()=>{
'use strict';
const {PI,sin,cos,min,max,abs,floor,ceil,exp}=Math;
const {clamp,mix,gates,course,finish,zone}=sailCourse;
const {rect:R,dot:O,path:P,printed,rng}=land;
const ink='#291426',blue='#162859',gold='#ffb735',light='#ffebaf',red='#be391b';
const palettes=[
 ['#b72d20','#fa7540','#ffc064','#92362a','#2e4140','#142958'],
 ['#ca4926','#f99848','#ffd17d','#994027','#443245','#20315d'],
 ['#245558','#9fb577','#ffce71','#266058','#153c35','#115259'],
 ['#493458','#976286','#f0ac82','#563156','#282d50','#172858'],
 ['#972335','#e14827','#ffa340','#862b34','#302136','#101e4c']
];
function blend(a,b,t){
 const k=parseInt(a.slice(1),16),j=parseInt(b.slice(1),16);
 const lerp=n=>Math.round(mix(k>>n&255,j>>n&255,t));
 return 'rgb('+lerp(16)+','+lerp(8)+','+lerp(0)+')'
}
function makeWorld(canvas){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:false});
 const grain=c.createPattern(land.paper(),'repeat'),store=new Map();
 const sprite=document.createElement('canvas');sprite.width=304;sprite.height=296;
 const source=sprite.getContext('2d');
 const shadow=document.createElement('canvas');shadow.width=304;shadow.height=296;
 const sc=shadow.getContext('2d');
 let W,H,base,L,k,horizon,now,pig,airY=0,view;
 const effects=[];
 const random=rng(579);
 const ellipse=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()};
 const put=(a,x,y,s=1,d=1,...args)=>{c.save();c.translate(x,y);c.scale(s*d,s);a(c,...args);c.restore()};
 function art(key,fn,x,y,k,d,l,top,w,h,r=1){
  if(x+max(d*l,d*(l+w))*k<-4||x+min(d*l,d*(l+w))*k>W+4)return;
  let img=store.get(key);
  if(!img){
   img=printed(w,h,b=>{b.translate(-l,-top);fn(b)},r);
   store.set(key,img)
  }
  c.save();c.translate(x,y);c.scale(k*d,k);c.drawImage(img,l,top,w,h);c.restore()
 }
 const palm=(x,y,s,d=1)=>art('palm',b=>land.palm(b,0,0,1,1,0),x,y,s,d,-62,-700,663,713,.89);
 const leaves=(x,y,s,d=1)=>art('leaves',wellGarden.plant,x,y,s,d,-165,-281,330,289,.97);
 function storehouse(x,y,s){art('store',spiceArt.store,x,y,s,1,-609,-545,1218,551,.77)}
 function spice(x,y,s,d=1){art('spices',spiceArt.baskets,x,y,s,d,-207,-152,414,163,1)}
 function temple(x,y,s){art('temple',sailTemple,x,y,s,1,-320,-269,640,271,1.34)}
 function nets(x,y,s){art('fish',spiceArt.nets,x,y,s,1,-291,-277,582,288,.93)}
 function grove(x,y,s){art('grove',wellGarden.grove,x,y,s,1,-656,-544,1312,552,.68)}
 const blocks=printed(420,320,b=>{
  const rand=rng(77),cols=['#a13b2a','#9c3021','#842332','#ad3821','#842920','#83302c','#b73d21'];
  R(b,0,0,420,320,'#662029');
  for(let j=0;j<10;j++){
   const y=j*32;
   for(let i=-1;i<6;i++){
    const x=i*70+(j%2)*35;
    R(b,x+1,y+1,69,31,cols[floor(rand()*7)]);
    R(b,x+2,y+1,66,1,'#fca05e76');R(b,x+2,y+3,1,25,'#ffd0793d');
    for(let q=0;q<94;q++)R(b,x+rand()*69,y+rand()*31,.72+rand()**2*2,.9+rand(),q%3?'#390e2026':'#ffae573b')
   }
  }
 },1.6);
 const surf=printed(330,38,b=>{
  R(b,0,0,330,38,'#192958');
  for(let j=0;j<2;j++)for(let i=-1;i<=5;i++){
   const x=i*66+j*33,y=j*19+16;
   P(b,'M'+(x-33)+' '+y+' q33 -28 66 0',null,'#f5b451',1.6);
   P(b,'M'+(x-19)+' '+(y-2)+'q15 -12 33 -3',null,'#ea9743',.91)
  }
 },2);
 const waves=printed(240,80,b=>{
  for(let k=0;k<5;k++)for(let j=-1;j<8;j++){
   const x=j*40+(k%2)*20,y=k*16+14;
   P(b,'M'+(x-20)+' '+y+'q20 -14 40 0 m-32 0q10 -6 21 -3',null,'#ffce75',.96)
  }
 },1.55);
 function field(D,t,title=false){
  const i=zone(max(0,D+288)),j=zone(max(0,D-288)),r=clamp((D+288-gates[i])/576);
  pig=palettes[i].map((x,n)=>i===j?x:blend(palettes[j][n],x,r));
  const sky=c.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,pig[0]);sky.addColorStop(.74,pig[1]);sky.addColorStop(1,pig[2]);
  R(c,-5,-5,W+10,H+10,sky);
  let size=min(W*.105,H*.094);
  const sunX=W*(title?.716:.73+.047*sin(D*.00144));
  const sunY=horizon*(title?.727:.695-.124*sin(D*.00072));
  c.save();c.translate(sunX,sunY);
  O(c,0,0,size,'#ffd368');c.strokeStyle='#ffc24f';c.lineWidth=1.15;
  c.beginPath();c.arc(0,0,size*1.11,0,PI*2);c.stroke();
  c.rotate(t*.024);
  for(let j=0;j<52;j++){
   c.rotate(PI/26);
   P(c,'M0 '+(-size*1.16)+'v'+(-size*(j%2?.07:.16)),null,'#ffd565',1.45)
  }
  O(c,0,0,size*.95,'#ffdd7a');
  c.restore();
  
  for(let j=0;j<7;j++){
   const x=((j*241-D*.053-t*6+57000)%(W+260))-130,y=horizon*(.19+(j*7%9)*.061);
   c.save();c.translate(x,y);c.scale(1.18,.8);c.globalAlpha=.45;
   P(c,'M-66 0H-31Q-17 0 -8 -6Q9 -18 32 -11Q42 -7 55 -7H84 M-21 5H29 M48 -3H62',null,'#ffe396',1.36);c.restore()
  }
  for(let j=0;j<5;j++){
   const x=((D*.08+t*16+W*.348+j*19)%(W+112))-50,y=horizon*.81-(j%3)*9+7*sin(t*.8+j*.42);
   c.save();c.translate(x,y);const h=3+sin(t*4+j)*3;P(c,'M-8 '+(-h)+' Q-4 '+(-h)+' 0 0 Q5 '+(-h-1)+' 9 '+(-h),null,'#5e2635',1.8);c.restore()
  }
  for(let j=0;j<2;j++){
   const step=j?48:88;
   const dx=-D*(j?.14:.078),i0=floor((-dx-step)/step);
   for(let n=i0;n<=i0+W/step+3;n++){
    const x=n*step+dx,y=horizon-((j?12:34)+(j?8:21)*sin(n*53.17)),w=step*.73;
    c.fillStyle=pig[3+j];c.beginPath();c.moveTo(x-w,horizon+2);
    c.bezierCurveTo(x-w*.68,y-4,x+w*.35,y-28,x+w,horizon+2);
    c.closePath();c.fill()
   }
  }
  R(c,0,horizon,W,H,pig[5]);R(c,0,horizon,W,1.8,'#ffc358');
  c.save();
  for(let j=0;j<6;j++){
   c.globalAlpha=.38+j*.063;
   const dx=-((D*(.21+.028*j)+6*sin(t*.94)+260)%240);
   for(let x=dx;x<W;x+=240)c.drawImage(waves,x,horizon+3+j*80,240.2,80)
  }
  c.restore();
 }
 function backdrop(g){
  field(g.x,now);
  const D=g.x,at=W*.259;
  const cycle=(n,s,cb)=>{
   const start=floor((D*s-at)/n)-1;
   for(let j=start;j<start+ceil(W/n)+4;j++)cb(j,j*n-D*s+at,j*n/s)
  };
  // The far side of the river. Give the playable platforms stronger contrast.
  c.save();c.globalAlpha=.89;
  cycle(524,.29,(j,x,d)=>{
   const z=zone(d);
   if(z===1){temple(x+10,horizon,1.01);return}
   if(z===2){grove(x,horizon+1,.46);return}
   if(z===4||z===3||z===0){
    if(j%2===0)put(shipArt.ship,x-302,horizon+19-143+.94*sin(now*1.7),.354,1,now);
    else put(sailDhow,x-80,horizon+4+sin(now*2),.415,1,now)
   }
  });
  c.restore();
  const ground=base-22;
  c.save();
  cycle(461,.486,(j,x,d)=>{
   if(d>17750)return;
   const z=zone(d),flip=j%2?-1:1;
   if(z===0){
    palm(x-187,ground,.61,1);
    if(j%2===0){
     storehouse(x+28,ground,.34);spice(x-36,ground,.39);spice(x+91,ground,.36,-1);
     put(quayMen.merchant,x+24,ground,.31,1,now)
    }else{
     const r=.425,offset=x-1578*r,bot=ground-526*r;
     art('stall',pavilionArt.back,offset,bot,r,1,1090,-8,970,549,.76);
     c.save();c.beginPath();c.rect(x-153,ground-132,306,132);c.clip();
     put(peopleArt.seller,x+(1444-1578)*r,bot+605*r,r,1,now);
     c.restore();
     art('stallFore',pavilionArt.front,offset,bot,r,1,1090,-8,970,553,.76)
    }
   }
   if(z===1){palm(x-195,ground,.56,1);temple(x+68,ground,.747);leaves(x+175,ground,.57)}
   if(z===2){
    grove(x,ground,.42);palm(x+188,ground,.68,-1);palm(x-157,ground,.87,1);palm(x-174,ground,.48,1);
    leaves(x-175,ground,.57);leaves(x+53,ground,.83,-1);leaves(x+125,ground,.54)
   }
   if(z===3){palm(x-180,ground,.52,1);nets(x,ground,.453);put(quayMen.boatman,x+114,ground,.355,flip,now,.24,0)}
   if(z===4){palm(x+195,ground,.64,-1);spice(x-88,ground,.46);put(peopleArt.water,x+12,ground,.51,flip,now,.355,0);leaves(x+122,ground,.36)}
  });
  if(g.x<finish+W){
   const end=clamp(finish-63-L,0,W);
   R(c,0,ground,end,4,'#f2a459');R(c,0,ground+4,end,17,'#633142');
   R(c,0,ground+4,end,13,'#b44936');
   for(let x=-((g.x*.486)%59);x<end-59;x+=59)R(c,x,ground+4,1.2,10,'#702237')
  }
  c.restore();
  // A thin veil of pigment separates the runner from the buildings.
  const shade=c.createLinearGradient(0,horizon-88,0,base);
  shade.addColorStop(0,'#48234000');shade.addColorStop(.66,'#471b3e62');shade.addColorStop(1,'#2a153091');R(c,0,horizon-88,W,H,shade);
  for(const g of course.gaps){
   const x=g.x-L;if(x<-g.w-4||x>W||g.wind)continue;
   c.save();c.beginPath();c.rect(x-4,base-20,g.w+8,184);c.clip();
   R(c,x-4,base-20,g.w+8,188,'#291328');
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    c.drawImage(surf,x-54+330*i+6*sin(now*1.4+j),base+52+j*38+2.5*sin(now*2-j),330.1,38.2)
   }
   c.restore()
  }
 }
 function azulejo(x,y,w,h,style){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
  if(style===4||style===3){
   R(c,0,0,w,h,ink);
   for(let j=15;j<w+30;j+=67){
    R(c,j,26,19,h,'#4e2024');R(c,j+1,26,6,h,'#9f4529');R(c,j+9,28,1,h,'#fe9543');
    for(let i=0;i<3;i++)R(c,j-3,37+i*5,25,2.5,'#e99440')
   }
   R(c,0,0,w,28,'#843020');R(c,0,5,w,13,'#af5828');R(c,0,21,w,2,'#ffb640');
   for(let i=0;i<w;i+=32){R(c,i,4,1.6,15,'#5a1726');O(c,i+6,12,1.6,'#ffc95b')}
  }else{
   for(let i=0;i<w;i+=420)c.drawImage(blocks,i,12,420.5,320);
   if(style===2){
    R(c,0,0,w,h,'#0b423659');R(c,0,0,w,21,'#204932');
    for(let i=0;i<w+10;i+=10)O(c,i,20,7+3*sin(i*1.3),'#235139')
   }
   R(c,0,0,w,15,style===2?'#154635':'#631725');
   R(c,0,9,w,2,'#dc7026');
   for(let i=5;i<w;i+=22){O(c,i,6,1.3,'#f8b345');O(c,i+5,6,.86,'#ffba32')}
  }
  R(c,0,0,w,3.2,'#ffdf95');R(c,0,3.2,w,1.27,'#ff992f');
  for(const i of [0,w-5]){R(c,i,0,5,25,'#e38737');R(c,i,.4,3,23,gold)}
  c.restore()
 }
 function plank(x,y,w,z){
  c.save();c.translate(x,y);
  R(c,0,0,w,16,ink);R(c,0,1,w,3,light);R(c,2,4,w-4,2,gold);
  R(c,4,8,w-8,5,z===2?'#248474':'#9c3931');
  for(let j=9;j<w-6;j+=17)O(c,j,11,1.34,light);
  for(const i of [8,w-10]){
   R(c,i,0,5,25,ink);O(c,i+2,4,4,gold);O(c,i+2,26,3,gold)
  }
  for(let j=0;j<3;j++){
   const a=w*j/3,b=w/3;
   P(c,'M'+a+' 14 q'+(b/2)+' 25 '+b+' 0',null,'#532226',2.84);
   O(c,a+b*.5,27,3.1,'#f8bc32')
  }
  c.restore()
 }
 function foreground(g){
  const h=ceil(H-base)+6;
  {
   c.save();c.beginPath();c.rect(0,base+49,W,H);c.clip();
   for(let y=base+47;y<H+60;y+=38)
    for(let x=-(g.x%330)-35;x<W+1;x+=330)c.drawImage(surf,x+7*sin(y+now*1.3),y,330.4,38.5)
   c.restore()
  }
  for(const a of course.floors){
   const {w,kind,style}=a,x=a.x-L,y=base+a.y;
   if(x+w<-34||x>W+34)continue;
   if(kind==='land'){
    if(style===1){
     art('roof'+w,b=>sailRoof(b,w,314),x,y,1,1,-10,0,w+20,316,1.13)
    }else azulejo(x,y,w,h,style)
   }else if(kind==='beam'){
    plank(x,y,w,style)
   }else if(kind==='ship'){
    put(sailDhow,x,base,1,1,now)
   }else{
    const since=g.t-(g.used.get(a)??-20),kick=since<.48?sin(min(1,since/.36)*PI)*exp(-since*2):0;
    if(kind==='elephant'){
     R(c,x,base+139,w,h,ink);R(c,x,base+139,w,3,gold);
     put(sailElephant,x+122,base+140,1,1,now,kick)
    }else put(sailSpring,x,y,1,1,kind,w,max(170,h-3),kick,now)
   }
   if(kind==='land'&&course.gaps.some(b=>abs(b.x-a.x-w)<1&&!b.wind)){
    for(let j=0;j<3;j++)P(c,'M'+(x+w-32+j*10)+' '+(y+7)+'l4 4 -4 4',null,'#ffdb80',2.05)
   }
  }
  for(const a of course.gusts){
   const x=a.x-L;if(x+a.w<0||x>W)continue;
   for(let i=0;i<22;i++){
    const f=(now*.85+i*.234)%1,X=x+((i*97)%a.w)+f*73,y=base+54-(321+i%5*13)*f;
    c.save();c.translate(X,y);c.globalAlpha=.96*sin(f*PI);
    P(c,'M0 27 Q-5 7 6 -9C21 -30 32 -10 21 -7 Q15 -6 17 -12 M6 25Q2 10 9 4',null,light,1.9);
    if(!(i%3))P(c,'M-7 0q-10 -7 0 -14q5 7 0 14','#fada4c');
    c.restore()
   }
  }
 }

 function pot(b,x,y,k,d,style=0){
  b.save();b.translate(x,y);b.scale(k*d,k);
  P(b,'M-11 -34Q-7 -29 -14 -24Q-25 -14 -12 -1Q0 2 12 -1Q25 -14 14 -24Q7 -29 11 -34Z',[red,'#af4c2a','#392344'][style],ink,1.51);
  P(b,'M-12 -33 Q0 -30 12 -33 M-13 -26Q0 -23 13 -26M-18 -16Q0 -12 18 -16M-15 -6Q0 -3 15 -6',null,gold,1.52);
  for(let j=-2;j<=1;j++)P(b,'M'+j*8+' -17q4 -7 8 0',null,light,1.24);
  P(b,'M-12 -34Q0 -38 12 -34 Q1 -30 -12 -34',ink,gold,1.2);b.restore()
 }
 const coin=printed(32,32,b=>{
  b.translate(16,16);
  O(b,0,1,11.7,ink);O(b,0,0,10.74,'#ffe689');O(b,0,0,9.18,'#e87612');O(b,0,0,8.06,'#ffb21a');
  for(let i=0;i<8;i++){b.rotate(PI/4);P(b,'M0 -1 Q-3 -4 0 -7.7 Q3 -4 0 -1Z','#fffaaf')}
  O(b,0,0,2.53,'#aa3a1f');O(b,0,0,1.41,'#ffe376')
 },2);
 function shine(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r);
  P(c,'M0 -1 Q.066 -.13 .81 0 Q.08 .17 0 1 Q-.1 .12 -.81 0 Q-.09 -.12 0 -1Z','#fff4b3');
  c.restore()
 }
 function danger(g){
  for(const a of g.hazards){
   const x=a.x-L,d=g.x-a.x;
   if(x>W+98||x< -350)continue;
   const h=sailCourse.threat(a,g),spent=g.struck.has(a);
   if(a.kind==='crate'){
    if(!spent){ellipse(x+15,base+1,43,4,'#351323a0');put(quayCrate,x,base,1,1,now)}
   }else if(a.kind==='load'){
    // The lowest tassel stays clear of a running character's head.
    c.save();c.translate(h.x-L,base+h.y);
    c.rotate(-.024*cos(g.t*2.6+a.x)+(spent&&g.hit?.23*g.hit:0));quayLoad(c,now);c.restore()
   }else{
    c.save();c.translate(x+133,base-206);
    P(c,'M-30 -2Q90 0 135 -17L136 -4Q82 5 27 8L-19 6Z','#50202a','#351023',2.2);
    P(c,'M-23 0Q64 2 135 -16',null,'#ffb345',2.5);
    P(c,'M110 -12Q87 -114 103 -120Q118 -112 121 -14L125 -10Z','#173b32',ink,1.2);
    for(let j=0;j<4;j++){
     c.save();c.translate(105,-13);c.rotate(1.2*j-1.8);
     P(c,'M-2 1Q-16 -39 7 -72Q20 -22 -2 1','#15523c','#183735',1.2);
     P(c,'M-1 0L7 -65',null,'#e0a441',1.1);c.restore()
    }
    for(const p of [-24,38,48,81]){
     R(c,p,-2,3,10,gold);O(c,p+1,9,2.14,light)
    }
    sailMonkey(c,now,h.act);c.restore();
    if(d<-13&&d>-450){
     c.save();c.translate(x,base-2);
     const u=clamp((d+355)/350),pulse=sin(now*10);
     c.globalAlpha=clamp((d+420)/70);
     ellipse(0,0,38+3*pulse,7,'#b02e19');ellipse(0,0,27,3.9,'#ffca36');
     R(c,-28,-1,56,2,'#f93920');
     c.translate(0,-32-4*pulse);
     c.scale(1+.12*u,1+.12*u);
     P(c,'M0 -19L19 0L0 19L-19 0Z','#c12725','#ffecb0',2.3);
     P(c,'M-2.3 -10H2.3L1.56 2H-1.56Z',light);O(c,0,7.3,2.45,light);
     c.restore()
    }
    if(h.live&&d>-184&&!spent){
     const X=h.x-L,Y=base+h.y;
     c.save();c.lineCap='round';
     for(let i=3;i>0;i--){
      const prev=sailCourse.threat(a,{x:max(a.x-184,g.x-i*7)});
      c.globalAlpha=(4-i)*.141;
      O(c,prev.x-L,base+prev.y,16-i*1.5,i===1?'#ff5a18':light)
     }
     c.restore();
     put(sailCoconut,X,Y,1,1,(184+d)/255)
    }
   }
  }
  // A long channel gets a blue arched sash inlaid in the launch pier.
  for(const a of course.gaps){
   if(a.wind||a.w<200)continue;
   const x=a.x-L;if(x< -40||x>W+84)continue;
   c.save();c.translate(x-38,base+28);
   P(c,'M-36 -13H36V9L0 21L-36 9Z',blue,gold,2);
   P(c,'M-22 4Q0 -19 22 4Q0 -6 -22 4Z',light);
   P(c,'M-19 4L0 13L19 4M0 9V3',null,light,1.7);c.restore()
  }
 }

 function pickup(g){
  for(const a of g.coins){
   const x=a.x-L;if(x<-28||x>W+28||g.collected.has(a))continue;
   const big=a.value>1,amp=sin(now*3.64+a.x*.024),y=base+a.y+amp*3;
   const size=big?20:15;
   if(big){O(c,x,y,17,'#ffbf4152');O(c,x,y,20+amp*1.4,'#ffdf612c')}
   c.drawImage(coin,x-size,y-size,size*2,size*2);
   if(amp>.27||big)shine(x+size*.4,y-size*.52,(big?4:0)+max(0,amp)*6)
  }
  for(const a of course.pots){
   if(a.x-L<-30||a.x-L>W+36||g.broken.has(a))continue;
   pot(c,a.x-L,base,1.17,1,a.style)
  }
 }
 function fx(name,a,g){
  const {x,y}=a;
  if(name==='hurt'&&a.cause!=='water'&&a.cause!=='ship')name='impact';
  let n=0;
  switch(name){
   case 'pot':n=14;break;
   case 'gold':n=a.value===3?9:4;break;
   case 'bounce':n=13;break;
   case 'impact':n=16;break;
   case 'hurt':n=23;break;
   case 'jump':case 'clean':n=5;break;
   case 'win':n=56;break;
   case 'dive':n=6;break
  }
  for(let i=0;i<n;i++){
   const vx=(random()-.31)*(name==='win'?677:292),vy=-random()*(name==='win'?819:440);
   const r=(random()+.52)*(name==='pot'?7:4);
   const life=.27+random()*.46+(name==='win'?1:0);
   effects.push({x,y:y+(name==='pot'?-22:name==='dive'||name==='impact'?-54:-5),vx,vy,r,life,left:life,spin:(random()-.5)*17,name,i})
  }
 }
 function fragments(dt){
  for(let i=effects.length-1;i>=0;i--){
   const a=effects[i];a.left-=dt;
   if(a.left<0){effects.splice(i,1);continue}
   a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=1030*dt;
   c.save();c.globalAlpha=min(1,a.left*5);c.translate(a.x-L,base+a.y);c.rotate(a.spin*a.left);
   c.scale(a.r,a.r);
   if(a.name==='pot')P(c,'M-.8 .86 L-.78 -.88 L.97 -.5L.5 .35Z',a.i%2?red:'#6c242a',gold,.17);
   else if(a.name==='impact')P(c,'M0 -1L1 0 0 1 -1 0Z',a.i%2?'#cf3623':ink,light,.25);
   else if(a.name==='hurt')P(c,'M0 -1 Q-2 .82 0 1 Q1.64 1 0 -1',a.i%2?light:'#8cdbcf');
   else if(a.i%3===0)shine(0,0,1.4);
   else P(c,'M-1 0Q.31 -1.2 1 -.41 Q.62 .63 -1 0',a.i%2?gold:light);
   c.restore()
  }
 }
 function runner(g){
  const x=g.x-L,y=base+g.y;
  const a=course.floors.filter(a=>a.x<x+L&&a.x+a.w>x+L&&a.y>=g.y-1).sort((a,b)=>a.y-b.y)[0];
  if(a)ellipse(x+12,base+a.y+2,clamp(32-(a.y-g.y)*.09,9,32),3.7,'#321329a0');
  if(g.combo>=3&&g.boost>.33){
   for(let i=0;i<6;i++){
    const u=(now*2.2+i/6)%1;
    c.save();c.globalAlpha=.79*(1-u);
    shine(x-22-u*69,y-49+9*sin(i*2.4+u*5),5-u*3);c.restore()
   }
  }
  function hero(b,X,Y){
   b.save();b.translate(X,Y);if(g.hit>0&&!g.fall)b.rotate(-.27*g.hit);const s=.285;
   b.scale(s*(1+g.squash*.089),s*(1-.115*g.squash));sailRunner(b,now,g.phase,g.won?0:1,g.won?0:1,g.air,g.vy,g.glide,g.dive);b.restore()
  }
  source.setTransform(2,0,0,2,151,268);source.clearRect(-80,-142,161,161);
  hero(source,0,0);
  sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation='source-over';
  sc.clearRect(0,0,304,296);
  sc.drawImage(sprite,0,0);
  sc.globalCompositeOperation='source-in';R(sc,0,0,304,296,'#fff0c6');
  c.save();
  if(g.invuln>0&&!g.fall)c.globalAlpha=.76+.24*cos(now*23);
  if(g.fall){c.beginPath();c.rect(0,0,W,base+79);c.clip()}
  for(let i=0;i<6;i++){
   const angle=i*PI/3;
   c.drawImage(shadow,x-75.5+1.56*cos(angle),y-134+1.56*sin(angle),152,148)
  }
  c.drawImage(sprite,x-75.5,y-134,152,148);c.restore()
  // When silk passes in front, the puppeteer's silhouette is confined to the sail.
  for(const a of course.silks){
   const X=a.x-L;if(X+306<0||X>W)continue;
   const s=a.w/440;
   c.save();c.translate(X,base+a.y);c.scale(s,s);sailMask(c,now);
   sailDhow(c,now);c.restore();
   if(x<X-27||x>X+a.w+33)continue;
   sc.globalCompositeOperation='source-in';R(sc,0,0,304,296,'#48293b');
   c.save();c.translate(X,base+a.y);c.scale(s,s);sailMask(c,now);
   c.scale(1/s,1/s);c.translate(-X,-base-a.y);c.drawImage(shadow,x-75.5,y-134,152,148);c.restore()
  }
 }
 function cover(){
  horizon=H*.532;field(0,now,true);
  const narrow=W/H<.83,wide=W/H>1.44,unit=min(W,H);
  const walkway=H*.717;
  const d=min(W*.585/440,H*.332/266);
  const shipX=W*(narrow?.697:.701)-d*220;
  if(!narrow){temple(W*.022,horizon,unit*.0011);palm(W*.997,walkway,.00087*H,-1)}
  else temple(-.12*W,horizon,.00124*W);
  if(!narrow)palm(-.04*W,walkway,1.18*H/700,1);
  else palm(-.238*W,walkway,.000603*H,1);
  put(sailDhow,shipX,walkway*.864+sin(now*1.6)*1.8,d,1,now);
  const s=H*(narrow?.23:.322)/345,X=W*(narrow?.274:.302);
  if(!narrow){
   const a=H*.00084;
   spice(W*.95,walkway,a,-1);leaves(W*.046,walkway,H*.001,1);
   put(peopleArt.water,W*.126,walkway-.4,H*.00074,1,now,1,0)
  }
  R(c,0,walkway,W,H,'#3d1829');
  for(let i=0;i<W;i+=420)c.drawImage(blocks,i,walkway,420.7,320);
  R(c,0,walkway,W,4.1,'#ffd081');R(c,0,walkway+5,W,4,'#8e2221');
  R(c,0,walkway+9,W,2,'#e99443');
  const gradient=c.createLinearGradient(0,walkway+5,0,H);
  gradient.addColorStop(0,'#43112835');gradient.addColorStop(1,'#1c1029e8');
  R(c,0,walkway+4,W,H,gradient);
  ellipse(X+34,walkway+1,98*s,7*s,'#400e27c9');
  put(sailRunner,X,walkway,s,1,now,3.14+.098*sin(now*2),1,.375,0,0,0,0);
  const z=min(W*.002,H*.002);
  pot(c,W*.754,walkway,z,1,0);pot(c,W*.809,walkway,z*.71,1,2);
  if(narrow){leaves(W*1.11,walkway,W*.00145,-1);leaves(-.043*W,walkway,W*.00091,1)}
  for(let j=0;j<6;j++){
   const a=j/5;
   shine(X+(.124+.268*a)*W,walkway-H*(.05+.042*a+.035*sin(PI*a))+.004*H*sin(3*now+4*a),3.5+sin(now*3+j*2)*1.48)
  }
 }
 function draw(g,dt,t,mode){
  now=t;view=canvas.width/canvas.height;
  const title=mode==='title';
  H=title?min(1220,max(501,505/view)):min(1220,max(505,465/view));
  W=H*view;
  k=canvas.height/H;
  c.save();c.setTransform(k,0,0,k,0,0);c.lineJoin=c.lineCap='round';
  if(title)cover();
  else{
   const target=max(0,-g.y-78);
   airY+=(target-airY)*(1-exp(-6.2*dt));
   const result=g.won?min(1,(t-g.endedAt)*1.7):0;
   const x=W*(.215+.055*clamp(view-.58,0,1)+result*.016);
   L=g.x-x;
   base=H*(view>1.25?.762:.726)+min(airY*.62,H*.182);
   horizon=H*.468+airY*.22;
   if(g.hit>.4)c.translate(sin(now*108)*g.hit*2.6,cos(now*64)*g.hit*3);
   backdrop(g);foreground(g);pickup(g);danger(g);runner(g);fragments(dt);
   if(g.zone===3){
    c.save();c.globalAlpha=.4;
    for(let j=0;j<62;j++){
     const u=((now*373+j*83)%H),x=(((j*197+now*157)%(W+36))-20);
     P(c,'M'+x+' '+u+' l7 14',null,'#ffdeb7',1.05)
    }
    c.restore()
   }
   if(g.hit>0){c.globalAlpha=g.hit*.31;R(c,-6,-6,W+12,H+12,'#ff742e')}
  }
  c.restore();
  R(c,0,0,canvas.width,canvas.height,grain)
 }
 return {draw,fx,reset(){airY=0;effects.length=0}}
}
window.sailWorld=makeWorld
})();

