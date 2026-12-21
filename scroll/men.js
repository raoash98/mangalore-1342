/* Harbour figures • All distances below are in the 295 px figure plane. */
(()=>{
'use strict';
const ink='#31161a',black='#1e1218',umber='#702a1d',wine='#85221c',red='#c93920',madder='#ed5024',
 gold='#ffbd31',light='#ffe593',brass='#b46821',ivory='#ffe9bf',ochre='#cc8952',navy='#13255a',
 blue='#1d407d',deep='#0f1739',grey='#523938',salt='#b99b79',cache=new Map();
const {sin:S,cos:C,PI,atan2,hypot,acos}=Math;
// Cache the coir twists as two paths so each frame needs only two strokes.
let twists;
function makeTwists(){
 const paths=[new Path2D(),new Path2D()];
 for(let j=0;j<4;j++){
  const a=30+4.64*j,b=31+4.74*j;
  for(let i=0;i<34;i++)for(let k=0;k<2;k++){
   const u=2*PI*(i+j*.21)/34+.04*k;
   paths[k].moveTo((a-2)*C(u-.042),(b-2)*S(u-.042));
   paths[k].lineTo((a+2)*C(u+.045),(b+2)*S(u+.045))
  }
 }
 return paths
}
function paint(c,t,old){
 const skin=old?'#c76b32':'#a64824',shadow=old?'#9d411f':'#7e2d20',lit=old?'#e68a40':'#c6602d';
 c.lineCap=c.lineJoin='round';
 function p(path,fill,stroke=ink,w=1.13){
  let o=cache.get(path);if(!o){o=new Path2D(path);cache.set(path,o)}
  if(fill){c.fillStyle=fill;c.fill(o)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(o)}
 }
 function l(path,col=ink,w=1){p(path,null,col,w)}
 function oval(x,y,a,b,f,k=ink,w=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);
  if(f){c.fillStyle=f;c.fill()}
  if(k){c.lineWidth=w;c.strokeStyle=k;c.stroke()}
 }
 function line(x,y,u,v,k=ink,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=k;c.lineWidth=w;c.stroke()
 }
 function at(x,y,a=0){c.save();c.translate(x,y);c.rotate(a)}
 function end(){c.restore()}
 function face(nod,step){
  at(old?11:9,-104,nod);
  // Curled nape, clean silhouette from forehead through nose to lip.
  p('M-24 -14 Q-33 -2 -27 2 Q-30 7 -24 9 Q-24 16 -18 14 Q-14 21 -10 15 L-3 8 L5 -21Z',old?grey:black);
  p('M-11 -19 Q4 -27 17 -20 Q21 -16 20 -9 L19 -6 Q20 -4 25 -.2 Q26 2 20.7 2.5 L21 5 L19.8 6 L21 7 Q19.8 8 20.3 11 Q21 15 16 15.6 Q7 16 2 14 L-8 10 L-13 -1Z',skin);
  p('M19 -13 Q17 -16 14 -16 L18 -10 L17 -7 L20.5 -.2 L23 .2 L18 -6Z',lit,null);
  p('M-22 -18 Q-9 -30 17 -20 Q7 -17 2 -10 L-2 -1 L-6 2 L-10 9 L-19 10 L-24 -3Z',old?grey:black);
  p('M-10 1 C-18 -10 -20 6 -12 8 Q-8 9 -8 6',skin);
  l('M-14 1 Q-12 -1 -11 4 M19 2 Q17 1 16 2',umber,1.05);
  p('M6 -10 C11 -15 17 -13 19 -10 Q15 -11 12 -10.6 Z',black,null);
  const close=Math.max(0,1-Math.abs((t+(old?.24:2.13))%4.17-1.13)/.106);
  at(0,-6);c.scale(1,1-.95*close);
  p('M7 -.8 Q12 -4.4 17 -.6 Q13 2.5 7 -.8Z',ivory,black,.82);
  oval(14,-.58,1.78,1.88,black,null);oval(14.5,-1.26,.52,.52,ivory,null);
  l('M5 -2 Q10 -1 12 -2.2 Q15 -2.8 17 -.6',black,1.13);end();
  l('M17 6 Q19 6.6 21 6 M19 8 L17 8',ink,.78);
  if(old){
   p('M-6 -7 Q-8 6 4 6 Q4 12 14 12 L20 10 Q24 14 19 19 L21 20 Q14 25 5 22 L6 24 Q-5 22 -7 11Z',grey);
   p('M-5 0 Q-2 9 7 12 Q13 16 20 12 L17 17 Q9 21 3 16 L4 20 Q-4 16 -5 0',salt,null);
   l('M-1 8 Q1 15 8 17 M11 18 L9 15 M-12 -11 L-6 -5 M-15 -10 L-9 -3',ivory,.94);
   l('M8 -3 L5 -3 M6 -2 L10 0',umber,.82);
  }
  p('M21 4 Q19 2.2 15 3.3 Q8 6.8 4 3 Q6 8 11 7 Q17 4.8 20.6 5.1Z',black,black,.59);
  if(old)l('M6 5 Q10 7 16 4',salt,1.1);
  oval(-11,11.4,3.4,5.55,null,ink,3.36);
  oval(-11,11.4,3.4,5.55,null,gold,2.16);
  oval(-11.5,6.6,1.95,2.14,light,umber,.71);
  if(old){
   p('M-25 -7 Q-37 -14 -30 -29 Q-30 -41 -9 -43 Q7 -48 19 -39 Q28 -31 24 -18 L16 -18 Q3 -18 -13 -9Z',gold);
   p('M-30 -21 C-16 -23 -4 -15 21 -34 C23 -31 24 -26 21 -24 Q0 -10 -26 -10Z',madder,wine,.97);
   p('M-28 -12 C-9 -15 1 -27 20 -27 L24 -19 Q3 -21 -18 -7Z',gold);
   l('M-27 -28 Q-10 -27 11 -41 M-30 -23 Q-19 -19 0 -28 M-18 -39 Q-5 -40 6 -33',brass,1.6);
   l('M-28 -15 Q-12 -13 10 -29 M0 -20 L17 -25',ivory,1.75);
   oval(17,-22,3.5,3.5,light,brass);oval(17,-22,1.95,1.95,wine,null);
  }else{
   at(-22,-12,.08*S(4*t)+.074*S(step*2));
   p('M0 0 Q-10 8 -18 5 Q-25 4 -30 12 L-22 12 L-20 16 C-14 5 -2 16 3 0Z',red);
   l('M-3 4 Q-12 10 -17 8 L-23 10',gold,1.4);end();
   p('M-25 -4 Q-37 -17 -27 -31 Q-24 -39 -8 -40 Q8 -44 16 -34 Q24 -33 24 -19 Q5 -22 -18 -6Z',red);
   p('M-30 -22 Q-10 -27 15 -34 Q-5 -39 -27 -29Z',wine,null);
   p('M-29 -14 Q-2 -18 18 -34 L23 -28 Q-1 -14 -24 -8Z',madder,wine,.9);
   l('M-28 -12 Q-2 -17 20 -31 M-25 -30 Q-15 -34 -7 -34',gold,1.4);
   p('M-25 -6 Q-11 -21 21 -25 L24 -19 Q8 -21 -21 -4Z',red);
   l('M-21 -7 Q9 -22 22 -21',ivory,1.6);
   p('M-24 -6 Q-35 -4 -32 -15 Q-28 -20 -20 -14Z',madder);
  }
  end()
 }
 function body(h){
   p('M-7 -98 Q-10 -86 -19 -85 Q-39 -82 -36 -59 Q-29 -35 -32 -7 Q-7 2 34 -5 Q39 -16 34 -34 Q33 -45 38 -56 Q39 -72 21 -82 L19 -94Z',skin);
   p('M-30 -66 Q-20 -36 -28 -13 Q-11 -8 24 -17 Q9 -8 -31 -6Z',shadow,null);
   p('M30 -45 Q37 -58 24 -73 Q31 -61 30 -45',lit,null);
   l('M10 -49 Q23 -43 31 -51 M28 -53 L25 -53 M30 -27 Q27 -25 29 -24',umber,1.15);
   l('M-11 -87 Q5 -83 19 -61 Q28 -65 26 -78',gold,2.23);
   oval(19,-61,2.91,3.46,gold,umber,.93);
   if(old){
    p('M-32 -77 C-25 -89 -9 -90 -4 -89 Q15 -52 -1 -21 L-25 -11 Q-6 -41 -32 -77Z',red);
    l('M-8 -86 Q9 -46 -7 -22',gold,2.63);
    l('M-19 -85 Q-3 -56 -13 -27',wine,2);
   }
   face(h,.86*t);
 }
 // A foot rotates around whichever part of the sole bears the weight.
 function foot(x,y,r,b){
  at(x,y,r);
  p('M-8 -6 Q-8 -1 -10 4 Q-13 11 -6 11 L1 11 Q8 9 13 11 L25 11 Q34 11 32 7 Q33 5 26 5 Q13 4 7 -4 L6 -9',b);
  l('M31 7 L27 7 M29 9 L25 9 M-5 1 Q-3 3 0 2',umber,.94);end()
 }
 function leg(q,side,height,w){
  const far=side>0,f=(q/PI+(far?1:0))%2,u=f<1?f:2-f,
    lift=Math.max(0,S((f-1)*PI)),
    r=w*(-.144*Math.max(0,1-5*u)+.58*Math.max(0,4*u-3)+.18*lift),
    x=side*(1-w)*24+w*(f<1?51.75-103.5*f:51.75*C(PI*f)+9*S(2*PI*f)*-1),
    z=Math.max(11*C(r)-7*S(r),29.5*S(r)+10.09*C(r),32*S(r)+7*C(r))+15*w*lift,
    y=height-z,ox=side*7,dx=x-ox,D=hypot(dx,y),a=atan2(-dx,y)-acos(Math.min(1,D/144)),
    kneeX=ox-72*S(a),kneeY=72*C(a),b=atan2(kneeX-x,y-kneeY),tone=far?shadow:skin;
  at(kneeX,kneeY,b);
  p('M-13 -4 C-12 9 -19 13 -14 32 Q-9 48 -8 66 L-8 72 L7 72 L8 62 Q10 31 14 17 C17 0 11 -18 -4 -15 Q-13 -13 -13 -4Z',tone);
  p('M-14 13 Q-14 28 -6 40 L-6 61 Q-10 45 -14 32Z',far?umber:shadow,null);
  p('M-10 57 Q-1 59 9 57 L9 60 Q-1 62 -10 60Z',gold,umber,.86);end();
  foot(x,y,r,tone);
  at(ox,0,a);
  p('M-18 2 Q-27 33 -13 74 Q2 82 13 75 Q22 38 18 4Z',tone);
  oval(0,71,12.6,10.6,tone,null);
  p('M-24 -7 Q-37 30 -20 76 Q-3 68 22 73 Q30 53 22 13 L19 -9Z',far?deep:navy);
  p('M-23 67 Q-10 59 24 65 L22 73 Q0 68 -20 76Z',ivory);
  l('M-23 68 Q0 61 24 66',gold,2.4);
  l('M-19 62 Q4 49 12 15 M-20 44 Q-2 31 10 6',far?navy:blue,2.42);
  end();
 }
 function waist(){
   p('M-34 -11 Q4 -17 34 -9 C29 31 6 47 -24 65 Q-44 31 -34 -11Z',navy);
   p('M-26 56 Q11 40 32 -4 C21 30 9 45 -24 65Z',ivory);
   l('M-26 54 Q10 38 32 -5',gold,2.45);
   p('M-35 33 Q-3 17 24 -4 Q-2 24 -35 33 M-36 14 Q-5 8 16 -4 Q-2 11 -36 14',blue,null);
   p('M-34 -15 Q-4 -18 34 -13 L37 -4 Q12 -7 -35 -1Z',ivory);
   l('M-34 -9 Q1 -15 35 -8',brass,1.64);
   p('M23 -6 Q38 -15 39 -7 Q40 2 28 1Z',light)
 }
 return {p,l,oval,line,at,end,body,skin,shadow,lit,leg,foot,waist}
}
function boatman(c,t,phase=0,walk=0){
 c.save();
 const {p,l,oval,line,at,end,body,skin,shadow,lit,leg,waist}=paint(c,t,false);
 const w=Math.max(0,Math.min(1,+walk)),q=(phase%(2*PI)+2*PI)%(2*PI),s=w*C(q),
   h=148-w*(2.66+2.35*C(2*q-.47)),breath=S(2.21*t);
 at(0,-h);
 leg(q,1,h,w);
 at(0,.69*breath,.009+.046*w+.016*s);
 // Free hand swings against the near knee.
 at(10+8*s,-69,.152-.883*s-.033*S(t*2.28));
 p('M-11 1 Q-6 -14 8 -8 Q15 -4 12 18 L9 45 Q6 54 -7 49 Q-14 24 -11 1Z',shadow);
 p('M-11 16 Q2 21 13 16 L12 21 Q1 26 -11 21Z',gold,umber,.94);
 at(0,44,-.334-.123*s);
 p('M-8 -2 C-15 16 -6 23 -5 40 Q-12 48 -6 56 L-2 55 Q1 60 5 58 L9 56 L9 45 L6 38 Q13 14 9 -1',shadow);
 p('M-6 37 Q-1 40 8 37 L8 41 Q0 44 -7 40Z',gold);
 l('M-5 55 L-5 50 M0 57 L0 51 M5 57 L4 50',ink,.9);end();end();
 body(.023*S(t*1.38)+.039*w*S(q-.34));
 end();
 leg(q,-1,h,w);waist();
 // Bound coils. Paired strokes articulate each twist against the dark edges.
 at(-10,-39+.7*breath+1.29*w*S(q)-1.87*Math.max(0,C(1.07*t))**12,.06+.082*s);
 for(let j=0;j<4;j++){
  const a=30+4.64*j,b=31+4.74*j;
  oval(0,0,a,b,null,ink,6.03);
  oval(0,0,a,b,null,j%2?'#d4852a':'#eda536',4.97);
 }
 if(!twists)twists=makeTwists();
 c.strokeStyle=brass;c.lineWidth=1.6;c.stroke(twists[0]);
 c.strokeStyle=light;c.lineWidth=1.35;c.stroke(twists[1]);
 p('M-8 28 L5 28 L8 49 L-7 49Z',wine);
 l('M-5 29 L-4 48 M-1 29 L0 48 M3 29 L4 48',madder,1.92);
 // Bent shoulder and forearm lie over the forward loop.
 p('M-23 -17 C-29 -37 -10 -48 0 -28 Q7 -18 4 -9 Q1 6 5 11 L13 5 L27 -17 L35 -13 C35 -2 21 25 7 29 Q-2 34 -10 22 Q-22 2 -23 -17Z',skin);
 p('M-19 -9 Q-12 16 0 25 Q6 30 14 24 Q3 37 -7 25 Q-17 13 -19 -9',shadow,null);
 p('M-24 -17 Q-14 -22 4 -18 L5 -13 Q-13 -17 -23 -11Z',gold);
 oval(-13,-16,4.53,4.53,light,brass);oval(-13,-16,2.22,2.22,red,null);
 p('M23 -11 L24 -25 L30 -28 L33 -26 L30 -21 Q41 -24 44 -18 L43 -10 Q42 -6 34 -7Z',skin);
 l('M42 -17 L36 -18 M43 -14 L37 -15 M42 -11 L37 -12 M25 -17 L30 -21 M4 11 L-2 18',ink,1.1);
 p('M20 -7 L26 -13 L37 -6 L34 -1Z',gold);
 end();end();c.restore()
}
function merchant(c,t){
 c.save();
 const {p,l,oval,line,at,end,skin,shadow,lit,body,foot}=paint(c,t,true);
 c.scale(-1,1);
 const cycle=2*PI*(t/6.81),b=S(cycle),lean=.037*S(cycle-.48),breath=S(1.94*t);
 at(0,-146);
 // Ankles and the lower fall of a full-length, crossed cotton wrap.
 p('M-34 59 L33 67 L39 137 L23 137 L-6 96 L-20 137 L-36 137Z',shadow);
 foot(31,135,0,shadow);foot(-28,135,0,skin);
 p('M-30 -9 Q-48 36 -41 77 Q-48 109 -45 123 L-10 129 L3 103 Q11 118 16 123 L49 119 Q34 85 40 63 Q45 20 32 -7Z',ivory);
 p('M-32 2 Q-42 54 -30 90 L-19 72 Q-27 103 -34 124 L-23 126 Q-2 90 5 60 Q15 99 33 110 Q10 79 16 39Z','#e5b77e',null);
 p('M-45 113 L-7 121 L-10 128 L-45 123Z M12 114 L46 109 L49 119 L16 123Z',red,umber,.88);
 l('M-44 118 L-9 125 M15 119 L47 114',gold,2.27);
 p('M-30 -2 Q-44 28 -37 84 Q-11 67 4 49 Q7 82 -17 113 C10 83 15 41 34 -4Z',ivory);
 l('M-38 79 Q7 53 29 0 M-37 55 Q-5 42 25 2 M-36 22 Q-2 21 24 -1 M15 38 Q19 67 34 85',ochre,2.36);
 l('M-36 82 Q10 54 30 -3 M17 42 Q21 62 36 71',umber,1.3);
 // Loose tail of madder cloth behind the arm.
 at(-22,-79,.039*C(t*1.54));
 p('M0 0 C-29 29 -7 79 -36 141 L-12 148 Q12 72 15 33Z',red);
 l('M-3 11 Q-4 98 -29 143 M-32 133 L-10 141',gold,2.63);end();
 at(0,.62*breath,lean);
 body(.208+.046*b);
 end();
 // The far hand suspends the balance. A small rotation lifts the beam.
 at(23,-69,.081*b);
 p('M-6 -9 Q9 -16 18 -5 Q20 2 32 11 Q46 4 63 -17 L73 -12 Q53 27 36 32 Q25 37 10 21 L1 12',skin);
 p('M9 14 Q27 32 37 26 Q56 12 67 -8 Q48 31 32 32 Q22 32 9 14',shadow,null);
 p('M11 -10 Q18 -10 24 5 L20 8 Q12 -6 7 -8Z',gold);
 p('M56 -9 L61 -16 L74 -8 L70 -2Z',gold);
 at(73,-17,-.081*b);
 // Beam and stirrup, with hanging pans kept level by gravity.
 const tilt=.139*S(cycle-.76)+.031*S(3.62*t),sway=2.05*S(2.71*t);
 l('M-3 0 L-3 14 L0 21 L3 14 L3 0',ink,3.7);
 l('M-3 0 L-3 14 L0 21 L3 14 L3 0',gold,1.95);
 at(0,20,tilt);
 p('M-45 -1.4 L-5 -2.3 L0 -13 L5 -2.3 L45 -1.4 L45 2 L-45 2Z',gold,ink,1.31);
 oval(0,0,3.8,3.8,brass);oval(0,0,1.76,1.76,light,null);end();
 for(const d of [-1,1]){
   const x=44*d*C(tilt),y=20+44*d*S(tilt);
   oval(x,y+1,2.53,3.18,light);
   for(const j of [-1,0,1])line(x,y+2,x+18*j+sway,y+45,ink,1.03);
   at(x+sway,y+45);
   if(d<0){
    for(let j=0;j<4;j++)for(let i=0;i<9-2*j;i++){
     const xx=(i-4+j)*3.38,yy=-1.1-3*j+.63*S(31*i+j);
     oval(xx,yy,2.29,2.24,(i+j)%2?black:ink,null);
     oval(xx-.32,yy-.82,.6,.61,ochre,null)
    }
   }else{
    p('M-9 0 L-8 -5 L-5 -9 L5 -9 L8 -5 L9 0Z',brass);
    oval(0,-10,4,2.13,gold);l('M-6 -5 L5 -5',light,1.43)
   }
   p('M-20 -1 Q-17 9 0 10 Q15 10 20 -1Z',brass);
   l('M-18 0 Q0 4 18 0',gold,2.81);l('M-17 -1 L18 -1',light,1.33);end()
 }
 p('M-12 0 Q-9 -6 -1 -8 L9 -6 Q15 -4 11 1 L5 5 L1 3 L-3 8 L-9 6Z',skin);
 l('M2 3 L4 -1 L9 0 M8 3 L5 1 M-8 1 Q-5 -4 1 -3',ink,1);end();end();
 // Tied waistband and the nearer hand feeding pepper into the pan.
 p('M-35 -17 Q-12 -6 34 -13 L37 -2 Q-4 7 -37 -5Z',red);
 l('M-36 -12 Q-11 -1 35 -9',gold,2.31);
 p('M-35 -5 Q-47 -1 -41 8 L-31 2 L-23 10 L-20 1Z',madder);
 const reach=.057*C(cycle)+.003;
 at(-19+lean*70,-68+.54*breath,reach);
 p('M-15 0 C-17 -20 4 -23 12 -9 Q19 1 13 13 Q5 29 13 40 L7 51 C-6 56 -17 32 -15 0Z',skin);
 p('M-14 9 Q-10 44 9 46 L6 51 Q-11 52 -14 9',shadow,null);
 p('M-16 6 Q-3 2 14 6 L13 12 Q-3 8 -16 13Z',gold);
 oval(-4,8,4.93,4.91,light,umber,.76);oval(-4,8,2.71,2.71,wine,null);
 at(6,42,-reach-.212+.171*S(cycle+.29));
 p('M-4 -8 Q3 -14 18 -10 L42 -7 Q49 -10 54 -13 Q60 -15 64 -11 L69 -6 L66 -3 L61 -6 Q67 0 63 3 L58 -1 L49 4 L40 5 Q4 12 -4 9 Q-10 7 -7 1',skin);
 l('M64 2 L59 -3 M58 -2 Q54 -5 54 -8 M62 -6 L59 -10',umber,1.27);
 p('M36 -9 Q41 -3 37 6 L43 6 Q47 -1 42 -10Z',gold);
 end();end();
 // A few grains slip from the pinched fingertips just before the pan tips.
 for(let j=0;j<4;j++){
   const u=(t/6.81+.028*j)%1;
   if(u<.125)oval(48+.87*S(j*5),-35+910*u*u,1.35,1.44,black,null)
 }
 end();c.restore()
}
window.quayMen={merchant,boatman};
})();
