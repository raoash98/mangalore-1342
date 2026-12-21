// The Last Sail • the elephant's feet are at y=0. Back and resting trunk at y=-140.
(()=>{
'use strict';
const ink='#281420',black='#1e111b',shadow='#4a3545',skin='#705263',lit='#926c77',
 rose='#bd6e5e',ivory='#ffe7bd',pale='#ffdc70',gold='#ffb22d',brass='#bd621d',
 navy='#122459',blue='#244583',red='#c82e18',madder='#8c211c';
const {PI,sin,cos}=Math,paths=new Map();
function get(d){
 if(typeof d!=='string')return d;
 if(!paths.has(d))paths.set(d,new Path2D(d));
 return paths.get(d)
}
window.sailElephant=function(c,time=0,kick=0){
 const t=time,k=Math.max(0,Math.min(1,kick)),up=k*(1.64-.64*k),sigh=sin(2.04*t);
 c.save();c.lineCap=c.lineJoin='round';
 function draw(d,f,s=ink,w=1.32){
  const p=get(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 function line(d,s=ink,w=1){draw(d,null,s,w)}
 function oval(x,y,a,b,f,s,w=1,ang=0){
  c.beginPath();c.ellipse(x,y,a,b,ang,0,2*PI);
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 function at(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
 function bell(x,y,r){
  at(x,y,r);
  draw('M-1 -4Q-3.5 -3 -3 -1L-4.5 2Q0 4 4.5 2L3 -1Q3.5 -3 1 -4Z',gold,ink,.88);
  line('M-3 1H3',brass,.95);oval(-.9,-1,1,1.6,pale);oval(0,3.3,1.4,1.75,gold,ink,.62);
  c.restore()
 }
 function foot(x,y,a,near){
  at(x,y);c.scale(a,1);
  const f=near?skin:shadow;
  draw('M-12 -26Q-10 -21 -13 -12Q-16 -2 -11 -1Q-2 .6 12 -.6Q20 -.9 16 -7Q14 -12 10 -16L11 -28Z',f);
  draw('M-11 -24Q-8 -17 -12 -7L-12 -3Q-5 -5 -5 -12L-4 -24Z',near?'#584052':'#392537',null);
  for(let i=0;i<3;i++){
   at(i*6.1+1,-1.1-i*.12,-.046*i);
   draw('M-2.35 0Q-2.7 -5 0 -5.4Q2.6 -5.6 2.85 -.14Z',near?ivory:'#b8916d',ink,.55);c.restore()
  }
  draw('M-13 -24Q0 -21 12 -24L12 -17Q0 -14 -13 -17Z',near?gold:brass,ink,1);
  line('M-12 -21Q-1 -18 11 -21',madder,1.6);
  for(let i=-9;i<=10;i+=6)oval(i,-19.35-i*i*.01,1.3,1.3,near?pale:gold);
  c.restore()
 }
 // The far legs are offset in both gait and colour.
 draw('M-101 -72Q-91 -58 -79 -47Q-74 -33 -74 -23L-50 -23Q-55 -42 -55 -62L-64 -77Z',shadow);
 foot(-62,-3,.92,false);
 draw('M11 -86Q21 -61 30 -47L32 -23H54Q49 -40 48 -64Q49 -76 43 -85Z',shadow);
 foot(43,-3,.91,false);
 // Tail hangs from the slope of the rump.
 at(-112,-112,.072+.101*sin(2.3*t)+.044*sin(3.11*t));
 line('M0 0C-18 9 -7 48 -20 65',ink,4.7);
 line('M0 0C-18 9 -7 48 -20 65',skin,2.2);
 at(-20,64,.117*sin(3.1*t-.64));
 draw('M0 -4Q-10 1 -12 13Q-8 10 -6 6Q-9 13 -8 17Q0 10 1 6L1 11Q5 4 1 -3Z',ink);
 line('M-3 4L-8 11',lit,.73);c.restore();c.restore();
 // Breathing lifts the belly slightly. The planted feet and top of the cloth stay fixed.
 at(0,-139);c.scale(1,1+.01*sigh+.018*up);c.translate(0,139);
 draw('M-96 -136C-112 -130 -124 -116 -121 -86C-119 -68 -114 -55 -115 -44L-93 -40Q-85 -54 -80 -56C-60 -40 -27 -44 -9 -51Q-2 -51 5 -46L30 -48Q33 -65 43 -74L52 -94L29 -132Q13 -131 -3 -136Q-49 -142 -96 -136Z',skin);
 draw('M-118 -78C-110 -59 -95 -58 -79 -72Q-46 -46 -7 -64L-7 -53C-37 -39 -65 -44 -80 -56Q-85 -55 -88 -45L-114 -43Z',shadow,null);
 draw('M-116 -100Q-114 -121 -102 -124Q-108 -106 -106 -90Q-113 -98 -116 -83Z',lit,null);
 line('M-116 -85Q-111 -88 -108 -85M-113 -81L-109 -82M-68 -59Q-50 -51 -41 -55',shadow,.86);
 c.restore();
 // Near hip and front shoulder blend into the warm broad planes of the flank.
 draw('M-117 -71Q-111 -59 -115 -43L-116 -23L-91 -22Q-94 -38 -85 -54Q-78 -60 -81 -71',skin);
 draw('M-117 -71Q-114 -64 -115 -43L-116 -24L-109 -22Q-112 -49 -106 -54Z',shadow,null);
 line('M-117 -71Q-111 -59 -115 -43L-116 -23M-92 -39Q-90 -47 -85 -54',ink,1.25);
 line('M-99 -45Q-92 -42 -89 -47M-96 -41Q-92 -40 -90 -43',shadow,1.1);
 foot(-103,0,1.04,true);
 draw('M-10 -74Q-12 -63 -7 -48Q-4 -38 -8 -22L18 -21Q16 -35 21 -50Q27 -67 22 -76',skin);
 draw('M-10 -70Q-12 -62 -6 -47Q-5 -39 -8 -23L-3 -24Q3 -46 -2 -51Z',shadow,null);
 line('M-10 -74Q-12 -63 -7 -48Q-4 -38 -8 -22',ink,1.25);
 line('M10 -47Q16 -44 20 -49M12 -43Q16 -42 18 -45M-104 -32Q-98 -30 -95 -32M6 -31L11 -32',shadow,1);
 foot(5,0,1.05,true);
 // The saddlecloth has a vermilion outer band and a central eight-petal flower.
 draw('M-99 -138Q-89 -141 -63 -140H-2L-5 -82Q-50 -74 -103 -85Z',madder);
 draw('M-98 -139H-1L-3 -84Q-47 -78 -100 -87Z',red,ink,1);
 line('M-96 -137H-3L-5 -86Q-48 -81 -98 -88Z',gold,2.25);
 draw('M-89 -134L-12 -135L-14 -92Q-48 -88 -90 -95Z',navy,gold,1.6);
 line('M-86 -132L-15 -133L-17 -95Q-48 -91 -87 -97Z',blue,2.5);
 for(let j=0;j<8;j++){
  const x=-93+j*12.3,y=-85+.108*(x+94)-.00112*(x+61)**2;
  at(x,y,.11*sin(t*2.6+j*.74));
  draw('M-5 0L0 6L5 0Z',gold,madder,.68);oval(0,6,1.35,1.54,pale);c.restore();
 }
 for(let j=0;j<4;j++)for(const x of [-94,-8])oval(x,-128+9.9*j,1.43,1.39,pale);
 for(const x of [-76,-51,-26]){
  const y=x===-51?-112:-113;
  if(x===-51){
   oval(x,y,15.1,15.1,red,gold,1.3);
   for(let j=0;j<8;j++)oval(x+8.4*cos(j*PI/4),y+8.4*sin(j*PI/4),4.5,1.94,gold,null,0,j*PI/4);
   oval(x,y,3.58,3.58,pale,ink,.68)
  }else{
   at(x,y);
   draw('M0 -11L7 0L0 11L-7 0Z',blue,gold,1);
   draw('M0 -5L3 0L0 5L-3 0Z',pale,null);oval(0,-14,1.5,1.5,gold);oval(0,14,1.5,1.5,gold);
   c.restore()
  }
 }
 line('M-96 -138Q-86 -141 -61 -140H-3',pale,2.3);
 // A far tusk, then the face and loop of the lifting trunk.
 draw('M47 -94Q71 -69 92 -93C78 -70 59 -69 42 -83Z','#d9ae78');
 draw('M9 -121C10 -137 26 -143 38 -138Q54 -145 62 -128Q67 -122 65 -108L60 -89Q54 -78 39 -81Q34 -73 26 -73L6 -89Z',skin);
 const h=-140-33*up,d=-91-16*up+.85*sigh;
 const trunk=new Path2D();
 trunk.moveTo(64,-116);
 trunk.bezierCurveTo(71,-97-8*up,67,d-4,80,d-6);
 trunk.bezierCurveTo(96+8*up,d-14,72-7*up,h+1,94,h);
 trunk.bezierCurveTo(106,h-1,122,h+1,129,h-.6);
 trunk.quadraticCurveTo(136,h-5,134,h+3.5);
 trunk.quadraticCurveTo(137,h+14.3,129,h+12);
 trunk.bezierCurveTo(119,h+14,93-2*up,h+6,100,h+28);
 trunk.bezierCurveTo(109+3*up,d-3,103,d+13,81,d+14);
 trunk.bezierCurveTo(61,d+16,54,-78,50,-98);
 draw(trunk,skin);
 const under=new Path2D();
 under.moveTo(57,-85);
 under.bezierCurveTo(69,d+13,96,d+18,97,h+25);
 under.quadraticCurveTo(97,h+9,124,h+11);
 under.bezierCurveTo(115,h+12,97,h+11,99,h+28);
 under.bezierCurveTo(107+3*up,d-3,102,d+12,81,d+13);
 under.quadraticCurveTo(65,d+15,57,-85);draw(under,shadow,null);
 for(let i=0;i<4;i++){
  const y=h+24+i*6.5+i*3.4*up;
  c.beginPath();c.moveTo(88.5,y);c.quadraticCurveTo(93,y-1.5,97.5,y+.3);c.strokeStyle=shadow;c.lineWidth=.88;c.stroke()
 }
 at(0,h);
 line('M95 1Q112 -.5 128 .4',pale,1.54);
 draw('M106 .1Q103 4 106 12H113Q109 5 113 .2Z',gold,ink,.9);
 line('M109 1Q107 5 109 11',madder,1.66);
 oval(131,6.2,1.9,4.2,ink);oval(126.5,6.9,1.13,1.42,rose);
 c.restore();
 line('M59 -93Q64 -96 68 -94M63 -89Q67 -91 69 -91',shadow,.96);
 draw('M43 -93C55 -81 72 -67 99 -79C79 -61 48 -70 38 -84Z',ivory,ink,1.17);
 draw('M39 -84Q67 -67 87 -73Q63 -65 39 -84Z','#d39a51',null);
 line('M42 -94Q47 -90 39 -83',shadow,1.4);
 line('M30 -83Q32 -79 39 -84',ink,1.2);
 for(let i=0;i<4;i++)oval(53+2.39*i,-99.3-1.24*sin(i),1.12,.92,rose);
 // Neck ornaments swing in the same direction as the chest.
 line('M5 -120Q-4 -76 26 -68Q39 -68 40 -79',ink,5.4);
 line('M5 -120Q-4 -76 26 -68Q39 -68 40 -79',gold,3.3);
 bell(26,-62,.164*sin(t*2.3)-.45*up);
 // Eyebrow and kohl line. A brief close of the eyelid every few seconds.
 draw('M36 -116Q45 -125 56 -119Q46 -120 36 -116Z',ink,null);
 const blink=Math.max(0,1-Math.abs((t+.46)%4.62-3.4)/.107);
 at(46,-111,-.097-.13*up);
 c.scale(1,1-.93*blink);
 draw('M-10 0Q-2 -6 7 -1Q1 4 -7 1Z',ivory,ink,1.32);
 oval(2,-.7,2.83,2.74,black);oval(2.7,-1.83,.8,.8,'#fff4d9');
 line('M-11 -2Q-2 -7 7 -1',black,1.2);c.restore();
 line('M40 -104Q46 -101 49 -103M54 -112L57 -110',shadow,.87);
 draw('M60 -125Q56 -116 61 -109Q65 -115 60 -125Z',red,gold,.8);
 oval(61,-105,1.62,1.64,gold);
 // Double-domed crown and a small forehead medallion.
 line('M9 -128Q29 -145 43 -135L58 -132',ink,5.3);
 line('M9 -128Q29 -145 43 -135L58 -132',gold,3.2);
 oval(55,-132,4,5.13,gold,ink,1);oval(55,-132,2.2,2.98,red);
 at(23,-126,-.078-.062*sin(2.14*t)+.036*sin(3.57*t)-.22*up);
 c.scale(1+.057*sin(2.14*t+.32),1);
 draw('M5 4C-2 -8 -23 -11 -29 3C-36 10 -24 28 -16 35Q-10 46 -4 42Q2 41 3 31Q10 24 8 11Z','#886071',ink,1.46);
 draw('M1 5C-7 -2 -22 -4 -25 4Q-29 15 -9 34Q-7 28 -1 22Q3 14 1 5Z',rose,null);
 draw('M-21 4Q1 -1 -4 25Q-7 11 -21 4Z','#704551',null);
 line('M3 8Q6 19 1 27M-23 13Q-20 22 -12 25',shadow,.97);
 for(let i=0;i<5;i++)oval(-23+3.2*i,19+3.65*i,1.14,1.04,pale);
 oval(-7,40,2.5,2.5,gold,ink,.83);
 oval(-7,45,4.72,5.88,null,ink,3.3);oval(-7,45,4.72,5.88,null,gold,1.96);
 oval(-7,51,1.63,2,gold,ink,.7);
 c.restore();c.restore()
};
})();
