/* A figure drawn in profile. One cycle starts at the far heel strike.
   Distances are measured on the paper at the near edge of the quay. */
(()=>{
'use strict';
const {sin:S,cos:C,PI,sqrt,abs,min,max,atan2,acos}=Math,TAU=2*PI;
const hair='#20131b',ink='#40191b',brown='#682316',skin='#cd5720',glow='#ef8126',rust='#983018',light='#ffdd71',gold='#ffba25',navy='#102351',blue='#193971',red='#c63018',chalk='#ffecc1',ivory='#ffe7ba';
const paths=new Map();
function draw(c,time,phase,walk,run,rise=0){
 const line=(d,fill=null,stroke=ink,width=1.52)=>{
  let p;
  if(typeof d==='string'){
   p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
  }else p=d;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 };
 const dot=(x,y,r,col,edge=null,w=1)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
 const mark=(d,colour,w=1)=>line(d,null,colour,w);
 const tau=(phase%TAU+TAU)%TAU,still=1-walk,runMix=run*walk,stride=walk*C(tau),breathe=S(2.2*time);
 const xH=150+2.3*still+.77*stride,yH=196.4-.5*still+walk*(4.7*C(2*tau-.44)+1)+runMix*(5.8*C(2*tau-.62)+6);
 const turn=-.016+.035*walk+.182*runMix+.012*breathe+abs(rise)*.081;
 c.save();c.lineJoin='round';c.lineCap='round';c.translate(-150,-365);
 // Hold the supporting foot still in world space. The trailing foot rolls
 // onto the ball before lifting, with a shorter support phase in a run.
 function limb(side){
  const t=(tau/TAU+(side>0?0:.5))%1;
  const contact=.5-.145*run,span=81+6*run;
  const u=max(0,(t-contact)/(1-contact));
  let x,y,a;
  if(t<contact){
   const h=t/contact; x=span*(1-2*h);
   a=-.27*max(0,1-h*6)+.48*max(0,(h-.77)/.23)**1.71;
   y=0;
  }else{
   const e=u*u*(3-2*u);
   x=-span+span*2*e-(16+19*run)*S(2*PI*u)*(1-u);
   y=-(24+38*run+18*abs(rise))*S(PI*u)**1.37*(1.25-.5*u);
   a=.48+(.59+.36*run)*S(PI*u)-.75*e;
  }
  a=a*walk;
  const ankleX=150+x*walk+side*still*26.4,ankleY=365-11*C(a)-(a>0?34:7)*abs(S(a))+y*walk;
  const joint=[xH+side*5,yH+1];
  const dx=ankleX-joint[0],dy=ankleY-joint[1],d=min(158.99,Math.hypot(dx,dy));
  const bend=acos(min(1,(d*d+79*79-80*80)/(2*d*79)));
  const angle=atan2(dx,dy)+bend;
  const knee=[joint[0]+(d>158.9?.5*Math.hypot(dx,dy):79)*S(angle),joint[1]+(d>158.9?.5*Math.hypot(dx,dy):79)*C(angle)];
  return {joint,knee,ankle:[ankleX,ankleY],a,angle,side};
 }
 const near=limb(-1),far=limb(1);
 function leg({joint,knee,ankle,angle,side,a}){
  const col=side===1?'#b84a1d':'#cf5924';
  c.save();c.translate(...knee);c.rotate(-atan2(ankle[0]-knee[0],ankle[1]-knee[1]));
  c.scale(1,Math.hypot(ankle[0]-knee[0],ankle[1]-knee[1])/85);
  line('M-16 -14 Q-12 -25 6 -19 Q22 -15 16 1 C17 14 12 24 10 39 Q8 68 8 84 Q5 91 -7 87 C-7 69 -13 51 -17 39 C-24 22 -18 12 -16 -14Z',col);
  line('M-16 -11 Q-6 -2 -11 16 Q-17 32 -8 56 C-13 43 -23 29 -17 10Z','#96301c',null);
  mark('M14 4 Q15 15 10 28',glow,1.2);
  c.restore();
  c.save();c.translate(...ankle);c.rotate(a);
  line('M-7 -5 Q-13 4 -8 9 Q-6 11 2 11 L28 11 Q36 10 35 6 Q35 3 32 3 C27 4 18 2 12 -3 Q7 -6 6 -11',col,ink,1.55);
  line('M-8 -8 L7 -11 Q7 -5 12 -2 L4 4 L-7 2Z',col,null);
  mark('M-4 -3 Q-5 3 -1 3 M24 9 Q29 6 33 7 M26 10 L28 8 M22 10 L24 8 M18 10 L20 8',brown,.94);
  c.restore();
  c.save();c.translate(...joint);c.rotate(-angle);c.scale(1,Math.hypot(knee[0]-joint[0],knee[1]-joint[1])/84);
  line('M-19 6 L-15 85 Q-4 91 15 85 L23 7Z',col,null);
  line('M-11 -19 C-30 -1 -24 45 -21 75 Q-6 72 20 81 C32 36 24 -9 15 -17Z',side===1?'#f5d399':ivory);
  line('M-23 68 Q-1 63 22 73 L20 79 Q-4 70 -23 75Z',red,null);
  mark('M-23 66 Q-5 62 22 71',chalk,2);
  line('M11 -6 Q11 12 16 36 Q15 4 19 2Z','#915127',null);
  c.restore();
 }
 function arm(side){
  const closest=side<0;
  const swing=-side*stride;
  const pivot=closest?[127-3*stride,109]:[174+2*stride,109];
  const upper=(closest?-.34:.13)+swing*(.58+.26*run)-.32*runMix+.029*breathe+.048*still*S(time*1.45+side);
  const elbow=.39+.18*swing+.95*runMix+.003*still+.053*S(time*1.91+side);
  const tone=closest?skin:'#b94417';
  c.save();c.translate(...pivot);c.rotate(-upper);
  line('M-12 -5 C-19 5 -13 22 -10 33 Q-10 41 -8 51 Q-3 59 9 52 C13 45 10 42 12 36 Q16 22 15 13 C18 0 8 -13 1 -12 Q-6 -12 -12 -5Z',tone);
  line('M8 38 Q14 12 5 6 Q16 8 13 24Z','#a73c16',null);
  mark('M-13 6 C-15 16 -10 30 -9 34',glow,1.15);
  line('M-13 18 Q-1 15 14 19 L14 24 Q1 20 -13 23Z',gold,'#873412',.96);
  mark('M-11 19 Q0 16 13 20',light,1.3);
  if(closest){dot(0,20,5.94,gold,'#99461a',.9);dot(0,20,4.5,light);dot(0,20,3.31,'#ae2815');dot(-1,19,1,'#f97921')}
  c.translate(0,50);c.rotate(-elbow);
  line('M-9 -3 C-14 7 -11 19 -8 30 L-6 47 Q-6 50 5 48 C6 36 13 16 9 7 L8 -2',tone);
  line('M-8 -4 Q-2 -8 8 -4 L9 5 L-8 6Z',tone,null);
  mark('M-5 3 Q-7 5 -6 10',rust,.97);
  mark('M-10 6 Q-11 13 -8 23',glow,1.14);
  c.translate(0,46);c.rotate(.11+.21*runMix-.078*swing);
  line('M-6 -3 C-7 4 -11 10 -9 17 L-6 25 Q-4 27 -3 24 Q-1 28 1 24 Q4 27 5 22 Q8 20 7 16 Q12 17 10 11 L6 3 L5 -3Z',tone,ink,1.23);
  mark('M-3 24 L-5 17 M1 24 L-1 17 M5 22 L4 16 M7 16 Q7 12 4 10',brown,1.11);
  line('M-8 -2 Q0 -5 7 -1 L8 3 Q0 0 -8 2Z',gold,'#8b3f12',1);
  mark('M-7 -1 Q0 -3 7 0',light,1.35);
  c.restore();
 }
 function wrap(){
  // The upper tuck is fixed; the scalloped red hem tracks the near knee.
  const x=near.knee[0]-(xH-150),y=near.knee[1]-(yH-201),l=x-22,h=y+2,r=x+21;
  const p=new Path2D();p.moveTo(126,175);p.quadraticCurveTo(142,168,171,177);
  p.bezierCurveTo(182,195,r+11,h-24,r,h-3);
  p.bezierCurveTo(r-11,h+6,l+7,h+8,l,h);
  p.bezierCurveTo(l+3,h-24,105,196,126,175);
  line(p,chalk);
  const d=new Path2D();d.moveTo(l+2,h-9);d.quadraticCurveTo(x-3,h+2,r+4,h-13);
  d.lineTo(r+1,h-5);d.quadraticCurveTo(x+1,h+9,l+.5,h-3);d.closePath();
  c.save();c.clip(p);line(d,red,null);
  for(const [u,col,weight] of [[.12,ink,1.22],[.34,'#904126',.82],[.75,ink,1.2]]){
   let q=new Path2D();q.moveTo(170-u*3,183);q.quadraticCurveTo(152+u*16,204+(h-220)*u,l+4+(126-l)*(1-u),192+(h-204)*u);
   line(q,null,col,weight);
  }
  c.restore();
  line('M122 175 Q135 169 168 175 Q175 176 174 181 C177 183 174 188 173 190 Q147 183 121 190 Q115 184 122 175Z',ivory);
  mark('M123 182 Q142 182 170 187 M134 186 Q150 180 172 180','#823b22',1.15);
 }
 function head(){
  c.save();c.translate(158,69);c.rotate(-.55*turn+.028*S(1.9*time)+.022*stride);c.translate(-158,-69);
  const flutter=4*S(3.7*time)+walk*5*S(tau*2);
  c.save();c.translate(127,51);c.rotate(.044*S(3.6*time)+walk*.085*S(tau*2)+.18*runMix);
  line('M3 -4 Q-7 8 -22 9 Q-36 9 -43 19 Q-51 28 -59 24 L-53 31 C-47 31 -40 18 -38 28 L-39 34 L-24 38 Q-22 29 -15 23 Q-1 12 5 6Z',ivory);
  line('M-35 30 C-24 12 -7 12 0 -2 L1 2 Q-6 13 -22 19Z',red,null);
  c.restore();
  line('M147 78 L145 63 Q138 41 156 35 Q174 32 178 42 L181 46 L180 50 Q182 55 187 58 Q187 61 183 61 L184 64 L181 66 Q184 68 182 69 Q186 76 179 78 L166 78 L164 85Z',skin);
  line('M148 67 C137 64 137 51 145 40 Q161 23 178 39 L170 40 Q165 45 165 55 L166 61 L158 58 Q153 61 155 70 L149 76 Q134 81 134 72 Q127 67 134 60 Q123 37 145 30Z',hair,hair);
  for(let i=0;i<5;i++)dot(136+4*i,67+6*S(PI*i/5),5.1,hair);
  line('M159 57 C152 48 146 58 154 64 L159 67',skin,brown,1.13);
  mark('M152 58 Q154 55 156 60 L154 60 L157 63',ink,1.1);
  line('M168 48 Q174 41 181 46 Q175 44 168 48Z',hair,hair,.63);
  const blink=abs((time+.32)%4.73-3.51)<.073;
  if(blink)mark('M170 51 Q176 53 179 51',hair,1.33);
  else{
   line('M171 50 Q175 46 179 49 L178 54 Q175 54 171 50Z',chalk,hair,.95);
   dot(177.18,50.95,1.98,hair);dot(177.82,50.26,.58,light);
   mark('M169 48 Q173 51 176 48 Q180 47 180 49',hair,1.25);
  }
  line('M177 67 Q179 62 184 63 L185 65 Q182 64 177 67Z',hair,hair,.72);
  mark('M180 68 L183 67',ink,1.23);
  dot(158,70,3.85,gold,'#87341c',.85);dot(158,70,1.87,hair);dot(158,75.4,1.54,gold);
  line('M124 49 C122 34 138 20 152 20 Q173 20 177 33 Q155 51 133 59 L128 57Z',ivory);
  line('M124 42 Q129 34 142 27 C135 28 121 35 120 42 Q115 52 132 55 L131 49 Q124 50 124 42Z',red,'#802219',1);
  line('M125 47 Q135 52 160 24 L164 25 Q142 48 127 51Z',red,null);
  mark('M132 53 Q149 45 167 27 M134 57 Q150 52 172 31','#b7612b',.92);
  line('M121 40 Q125 28 134 26 Q140 21 153 20 Q138 23 127 39Z',hair,null);
  dot(126,51,3.2,'#ac2318');c.restore();
 }
 leg(far);leg(near);
 c.save();c.translate(xH,yH);c.rotate(turn);c.translate(-150,-201);
 arm(1);
 line('M123 179 C129 158 119 150 116 134 Q100 118 117 102 C125 93 138 94 144 84 L149 70 L165 77 L163 88 Q180 94 186 104 Q193 116 180 132 Q172 156 171 180Z',skin);
 line('M147 77 Q156 72 165 77 L163 89 L153 92 L143 87Z',skin,null);
 line('M157 75 L165 77 L163 88Z',rust,null);
 line('M126 128 Q134 124 136 116 Q128 141 122 140 L118 134Z','#943317',null);
 mark('M132 116 Q137 132 152 132 M176 132 Q183 131 184 116 M170 148 L164 171',brown,1.13);
 dot(148,128,1.24,brown);dot(178,128,1.04,brown);
 mark('M143 84 Q152 97 162 102 L167 92',gold,1.91);
 dot(161.42,102,2,gold);
 line('M124 174 C116 165 132 157 141 151 Q164 126 166 89 Q176 92 180 97 Q179 149 126 181Z',blue,navy);
 mark('M171 93 Q169 136 125 171',navy,1.75);
 head();c.restore();
 c.save();c.translate(xH-150,yH-201);
 c.save();c.translate(127,180);c.rotate(.12*S(3*time)+.12*stride+.16*runMix);
 line('M8 -8 C-13 -18 -23 -11 -17 0 Q-33 12 -23 27 L-38 51 L-26 56 L-6 23Z',blue,navy);
 mark('M-32 43 L-21 47 M-35 49 L-24 53','#cf863f',1.4);
 for(let k=0;k<6;k++)mark('M'+(-36+2*k)+' '+(50+.87*k)+'l-3 6',navy,1.08);
 c.restore();wrap();c.restore();
 c.save();c.translate(xH,yH);c.rotate(turn);c.translate(-150,-201);arm(-1);c.restore();
 c.restore();
}
window.drawCourier=draw;
})();
