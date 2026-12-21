/* The cloth seller's landing and the verandah framing the seaward view.
   Coordinates on the 1672 × 941 painting. Nothing here depends on the camera. */
(function(){
'use strict';
const ink='#24131f', plum='#321828', light='#48212a', gold='#ffb01c',
      darkGold='#be5b16', saffron='#f59b0d', rust='#b5291e', milk='#ffe7bd',
      blue='#142b5c', deep='#19362e', teal='#244c38';
const {sin,cos,PI}=Math;
let c,seed;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
function paint(ctx,start,fn){
 c=ctx;seed=start;c.save();
 c.lineCap='round';c.lineJoin='round';
 try{fn()}finally{c.restore()}
}
function d(path,fill,line,w=1){
 const a=typeof path==='string'?new Path2D(path):path;
 if(fill){c.fillStyle=fill;c.fill(a)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
 return a;
}
const stroke=(path,col,w)=>d(path,null,col,w);
function ell(x,y,a,b,col,line,w=1,r=0){
 const p=new Path2D();p.ellipse(x,y,a,b,r,0,2*PI);return d(p,col,line,w);
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function fade(x,y,a,b,...cols){
 const g=c.createLinearGradient(x,y,a,b);
 cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));
 return g;
}
function clip(path,fn){c.save();c.clip(path);fn();c.restore()}
function dots(x,y,r,col,mid){
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  ell(x+cos(a)*r*.69,y+sin(a)*r*.69,r*.34,r*.209,col,null,1,a);
 }
 ell(x,y,r*.16,r*.16,mid||col);
}
function band(x,y,w,h,col=gold){
 const s=w/2;
 d('M'+(x-s)+' '+y+'q'+s+' '+(-h*.6)+' '+w+' 0q'+h+' '+(.61*h)+' 0 '+h+
 'q-'+s+' '+(-.25*h)+' -'+w+' 0q-'+h+' -'+(.4*h)+' 0 -'+h,col);
}
// Thatch tied into four courses, with differently cut tips at the eaves.
function roof(){
 d('M1108 281Q1376 80 1678 18L2036 270Q1803 251 1566 262Q1291 263 1108 281',ink);
 const outline='M1109 278 Q1218 202 1330 147 Q1490 50 1666 13 Q1690 7 1712 19 Q1908 112 2038 265 Q1797 239 1530 251 Q1276 250 1109 278Z';
 const straw=d(outline,fade(0,14,0,281,'#ffc047','#f8a820','#ef8917','#ffac25'),'#a93e16',1.3);
 // Each blade follows an arc from the crown to its own point in the fringe.
 function point(x,t){
  const h=(x-1682)/563;
  return [1683+h*90+(x-1683-h*90)*t+16*h*sin(PI*t),
   8+(249+25*h*h-8)*t+21*Math.abs(h)*(1-t)-8*sin(PI*t)];
 }
 clip(straw,()=>{
  for(let x=1040;x<2145;x+=1.5+random()*3.2){
   const p=new Path2D(),a=.23+random()*.77,j=random();
   for(let i=0;i<=24;i++){
    const q=point(x,1-a*i/24),f=q[0]+random()*1.8;
    if(i===0)p.moveTo(f,q[1]);else p.lineTo(f,q[1]);
   }
   stroke(p,j<.22?'#622715':j<.42?'#cb5b13':j<.78?'#ffcf63':'#ffb727',.39+random()*1.25);
  }
  for(let i=0;i<790;i++){
   const x=1100+random()*910,y=10+random()*258,t=1+random()*5;
   stroke('M'+x+' '+y+'l'+(x<1670?-t:t*.7)+' '+t,random()<.7?'#ffdc74':'#914119',.38+random()*.79);
  }
  const rows=[
   [1314,1840,84,58,55], [1260,1917,141,94,103],
   [1150,1998,176,129,158],[1100,2060,225,179,211]
  ];
  for(const [a,b,l,m,r] of rows){
   const at=t=>l*(1-t)*(1-t)+m*2*t*(1-t)+r*t*t;
   const p=new Path2D();p.moveTo(a,l);
   for(let x=a+4;x<=b;x+=2+random()*6){
    const y=at((x-a)/(b-a));
    p.lineTo(x,y+random()*2);
    if(random()<.58){
     const dx=(1680-x)*.018+random()*4;
     stroke('M'+x+' '+(y+2)+'l'+dx+' -'+(2+random()*6),'#672815',.65+random());
    }
   }
   stroke(p,'#64211a',1.8);
  }
 });
 for(let x=1110;x<2036;x+=2.3+random()*4.4){
  const y=x<1530?251+27*((1530-x)/420)**2:249+16*((x-1625)/411)**2;
  const dx=(1680-x)*.016,dy=1+random()*6;
  d('M'+(x+dx)+' '+(y-9)+'l'+(-dx)+' '+(dy+9)+'l3 -1l'+dx+' -10',
   random()<.57?'#f7a323':'#ffc04b');
 }
}
function hanging(x,y,w,h,field,trim,type){
 c.save();c.translate(x,y);c.scale(w/64,h/120);
 const cloth=d('M2 1L64 0Q61 69 63 119 Q41 117 30 119Q12 117 0 120Q0 44 2 1',field);
 clip(cloth,()=>{
  for(let i=0;i<4;i++){
   const X=5+i*13+random()*7;
   d('M'+X+' 0l-2 '+(24+random()*60)+'l5 -86','#5c202238');
   d('M'+(X+3)+' 0l-1 '+(13+random()*42)+'l3 -62','#ffdfa930');
  }
  if(type===0){
   for(const xx of [10,32,53])dots(xx,80,9.1,trim);
   rect(0,94,65,3,trim);rect(0,100,65,9,trim);rect(0,112,65,1.6,trim);
  }else if(type===1){
   for(let i=0;i<4;i++)ell(8+i*15,93,3.3,3.6,trim);
   stroke('M0 110Q12 106 23 110T44 109T64 111',trim,2.2);
  }else{
   for(const xx of [5,56])rect(xx,0,1.6,120,trim);
   rect(0,80,64,4,trim);rect(0,92,64,4,trim);rect(0,111,64,9,trim);
   for(let i=0;i<6;i++)ell(9+i*9,88,1.15,1.5,trim);
  }
 });
 for(let i=0;i<21;i++)stroke('M'+(i*3)+' 118l'+(random()*3-1)+' '+(2+random()*(type===2?13:2)),field,2.6);
 c.restore();
}
function post(x,scale=1){
 c.save();c.translate(x,0);c.scale(scale,1);
 const wood=fade(-23,0,23,0,ink,plum,'#3a1c29',ink);
 d('M-40 267L40 266L29 288Q29 307 12 312L23 449L16 463Q41 477 22 495L15 499L16 509Q34 511 36 529L-36 529Q-35 514 -18 511L-15 499Q-38 486 -20 466L-16 462L-23 449L-12 309Q-35 308 -32 291Z',wood);
 d('M-52 268Q-52 289 -34 290Q-34 301 -21 301L-15 311L15 311L21 300Q34 301 34 287Q48 289 52 266Z',plum);
 stroke('M-46 274Q-44 282 -30 281Q-33 292 -18 292L-17 304M46 271Q45 281 31 280Q32 291 18 290L16 304',gold,2.65);
 stroke('M-29 291L-25 296L-22 292M29 291L25 296L22 292',gold,1.4);
 for(const [y,w,h] of [[314,33,3],[323,32,4],[442,36,4],[451,32,4],[460,37,4],[500,33,4],[509,43,5]]){
  band(0,y-3,w+5,h+6,ink);band(0,y,w,h);
 }
 stroke('M-10 329Q-10 383 -17 436','#592833',1);
 stroke('M-14 468Q-29 482 -16 494','#58222c',1.1);
 c.restore();
}
function back(ctx){paint(ctx,42,()=>{
 d('M1296 405L1359 402L1360 287L1387 288L1396 397L1396 527L1294 527Z',ink);
 rect(1552,293,266,234,plum);rect(1594,315,30,212,ink);
 rect(1295,282,18,244,'#65301d');rect(1381,281,15,245,plum);rect(1383,479,9,47,gold);
 rect(1552,281,9,246,ink);rect(1820,282,14,244,light);
 d('M1150 274Q1674 225 2011 269L1994 289L1293 297L1167 294Z',ink);
 stroke('M1239 291Q1594 281 1931 284',darkGold,3);
 for(const X of [1410,1828]){
  c.save();c.translate(X,0);
  d('M-36 258L41 257L29 279Q22 280 15 296L-14 298Q-24 283 -24 277Z',plum);
  stroke('M-37 265L-24 265Q-25 282 -13 280Q-13 294 -9 293L11 293Q18 289 18 280Q30 282 31 265L43 265M-9 289L10 289',gold,2.6);
  c.restore();
 }
 hanging(1260,286,68,119,milk,rust,0);
 hanging(1334,285,51,103,'#a92c23',milk,1);
 hanging(1564,279,60,116,blue,gold,2);
 hanging(1848,280,72,124,'#235039',gold,0);
 hanging(1774,283,60,100,milk,rust,2);
 post(1211);post(1666);post(1964,.93);
 roof();
})}
function basket(x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/72,h/68);
 const a=d('M1 8L71 8L64 65Q38 70 9 66Z',fade(2,0,70,0,'#80301a','#e38424','#ffce6d','#bf6016','#713118'),'#61241b',1.6);
 clip(a,()=>{
  for(let i=0;i<17;i++){
   const x=i*8-30;
   stroke('M'+x+' 10l43 61M'+x+' 10l-43 61','#70321b',.76);
  }
  for(let i=0;i<8;i++){
   const y=i*7+14;
   stroke('M2 '+y+'q30 4 69 0','#763514',2.8);
   stroke('M6 '+(y-1)+'q20 4 48 1','#eca339',1.4);
  }
  for(let i=0;i<7;i++){
   const x=i*11+4;
   stroke('M'+x+' 8l'+((36-x)*.21)+' 61','#773317',2.7);
   stroke('M'+(x-.8)+' 8l'+((36-x)*.21)+' 61','#df8826',1.1);
  }
 });
 ell(36,8,35.5,6.5,'#562117',gold,2);
 ell(36,9,27,4.5,'#3c1820');
 stroke('M2 10Q38 19 70 10','#ffcf62',1.4);
 c.restore();
}
function bundles(x,y,cols){
 c.save();c.translate(x,y);
 cols.forEach((col,i)=>{
  c.save();c.translate((i%2)*2,-12*i);
  d('M1 0C-2 -4 3 -12 12 -13 Q39 -15 66 -13Q74 -9 68 0Q29 -1 2 0',col,'#69271e',.85);
  stroke('M6 -11Q24 -14 63 -12',i%2?'#fff0ad':'#ffe29488',1.25);
  stroke('M64 -12Q56 -10 61 -1M57 -12Q52 -10 55 -1','#74251988',1.1);
  if(i===1){
   stroke('M3 -3Q28 -4 65 -3',gold,2);
   for(let a=7;a<51;a+=15)ell(a,-8,1,2,gold);
  }
  c.restore();
 });
 c.restore();
}
function front(ctx,t){paint(ctx,17,()=>{
 basket(1274,460,72,69);
 for(const x of [1517,1742]){
  const w=x===1517?131:181;
  rect(x,497,w,32,'#863021');
  for(let i=0;i<w;i+=48)stroke('M'+(x+i)+' 498l2 31','#501827',1.8);
  rect(x-1,488,w+3,10,'#bd6324');band(x+w*.5,489,w,5,gold);
 }
 bundles(1517,487,[rust,milk,saffron,gold,milk]);bundles(1580,488,[deep,blue,blue,rust]);
 bundles(1748,487,[blue,rust,milk]);bundles(1819,487,[milk,deep,saffron,rust,deep]);basket(1874,445,70,84);
})}
function leaf(x,y,a,w,h){
 c.save();c.translate(x,y);c.rotate(a);c.scale(w/181,h/100);
 const p=d('M0 64C8 8 58 -6 103 6Q151 13 181 67Q144 36 99 65Q49 92 0 81Z',fade(0,0,0,81,teal,deep,'#172e29'));
 clip(p,()=>{
  for(let i=0;i<7;i++){
   const X=i*20+20,b=35-.12*X+.0026*(X-91)**2;
   d('M'+X+' '+b+'q-14 -27 -7 -51q-1 22 16 50','#37604175');
   d('M'+X+' '+b+'q11 4 27 50l8 -5q-16 -45 -33 -46','#2d553b');
   if(i%2===1)stroke('M'+X+' '+b+'q16 5 23 45','#bf601c',1.3);
  }
 });
 d('M1 71Q82 -17 173 57Q85 -13 1 74',gold);
 c.restore();
}
function jar(x,y,s,small=false){
 c.save();c.translate(x,y);c.scale(s,s);
 const pot=d('M-59 1C-48 21 -63 23 -75 32Q-128 81 -75 166Q-58 187 58 187Q133 93 76 32Q49 15 61 2Z',
   small?fade(-92,0,87,0,ink,plum,light):fade(-92,0,91,0,'#592021','#942c1b','#a7381f','#80231c'),'#49171b',1.6);
 clip(pot,()=>{
  stroke('M-70 11Q-7 28 67 13','#571719',2.5);
  stroke('M-85 27Q-10 47 80 29',gold,2);
  if(small){
   stroke('M-87 43Q4 60 88 43M-92 61Q3 77 90 61',gold,6);
   stroke('M63 19Q115 59 92 114',gold,3);
  }else{
   for(let i=-3;i<3;i++){
    const X=i*38+10,b=74-(X+19)**2*.00093;
    for(let j=0;j<2;j++)stroke('M'+X+' '+(b-11*j)+'q16 -24 38 0',j?'#f8b96d':'#ffce8c',4.1);
   }
   stroke('M-109 70Q-2 96 107 70','#ffd08a',3.3);
   stroke('M-89 27Q4 51 82 30','#e5a035',1.35);
   stroke('M-106 144Q3 161 104 142',darkGold,3);
  }
 });
 ell(0,1,66,11,small?ink:'#9c361c','#48191b',1.3);
 ell(0,-2,61,7,ink,gold,2.4);
 stroke('M-22 4Q7 7 40 2',saffron,1.8);
 c.restore();
}
function bigPost(x){
 c.save();c.translate(x,0);
 const body=fade(-54,0,54,0,'#211120','#321727','#301427','#1e1120');
 d('M-56 153L56 153L53 197L35 214C65 243 50 267 34 275L34 309L46 640L39 681C67 699 76 735 41 754L51 779L58 805L77 805L80 968L-76 966L-69 802L-48 800L-40 777L-38 755C-66 737 -65 700 -35 686L-44 644L-34 301L-33 276Q-71 247 -33 214L-53 198Z',body);
 ell(0,190,53,21,'#271322');ell(0,244,53,38,body);
 ell(4,665,48,21,body);ell(6,720,60,39,body);
 stroke('M29 310Q30 506 37 634M40 692Q70 704 54 738','#4b2130',1.5);
 for(const [X,y,w,h] of [[0,181,93,5],[0,284,71,5],[1,298,70,6],[4,636,87,6],[5,651,87,6],[7,757,70,5],[7,775,88,6]]){
  band(X,y-7,w+9,h+13,'#211121');band(X,y,w,h);
 }
 stroke('M45 691Q86 715 48 751M55 781L57 802L76 802','#f8a411',1.7);
 c.restore();
}
function porch(ctx){paint(ctx,49,()=>{
 d('M-520 939 L-458 927 L-170 962 L-13 929 L364 966 L459 990 L457 1022 L-525 1022Z','#45162bb8');
 ell(-313,991,130,15,'#39142ac9');ell(283,988,161,14,'#39142ad4');
 leaf(53,649,-.43,182,113);leaf(46,690,.12,216,107);leaf(36,704,.52,147,70);
 leaf(-402,685,-.42,159,128);leaf(-449,728,-.2,133,97);
 jar(375,865,.635,true);jar(232,802,1.014);
 jar(-324,849,.8);jar(-246,892,.49,true);
 bigPost(-448); bigPost(51);
 // The long scalloped cut-out leaves a clear opening between the columns.
 const arch=d('M-510 -290H413Q385 7 332 13Q318 16 309 8Q304 34 273 33Q263 58 228 52Q216 86 182 80Q171 121 135 122Q136 169 93 178L13 181Q-1 161 -28 146Q-47 127 -63 122Q-85 105 -126 91Q-150 77 -175 77Q-199 53 -223 77Q-249 77 -273 91Q-337 115 -351 136Q-366 155 -376 181L-510 181Z',
  fade(0,0,0,179,'#2a1220','#311323','#201120'));
 clip(arch,()=>{
  stroke('M93 178Q124 165 128 115Q173 115 176 75Q213 80 222 46Q252 55 270 26Q290 31 307 1','#4e1c2c',2.5);
  stroke('M-2 175Q-26 35 -173 18Q-353 21 -393 175','#491c27',8);
 });
 stroke('M92 175L93 140Q114 128 109 111C101 93 111 84 125 87Q148 91 154 66Q156 54 173 59Q195 62 202 40Q204 28 222 32Q245 36 254 18Q255 8 268 11Q284 13 291 -2',gold,4.45);
 stroke('M-6 175Q-4 150 -21 142Q-40 138 -38 113Q-37 96 -57 93Q-78 90 -80 76Q-82 60 -104 62Q-125 64 -129 50Q-132 36 -154 39Q-166 44 -180 32Q-199 17 -216 34Q-233 45 -242 40Q-257 36 -267 51Q-272 62 -294 61Q-317 58 -319 76Q-320 90 -339 94Q-356 97 -356 114Q-354 137 -373 143Q-393 149 -391 176',gold,4.4);
})}
window.pavilionArt={back,front,porch};
})();
