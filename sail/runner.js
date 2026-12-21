/* A figure drawn in profile. One cycle starts at the far heel strike.
   Distances are measured on the paper at the near edge of the quay. */
(()=>{
'use strict';
const {sin:S,cos:C,PI,sqrt,abs,min,max,atan2,acos}=Math,TAU=2*PI;
const hair='#20131b',ink='#40191b',brown='#682316',skin='#cd5720',glow='#ef8126',rust='#983018',light='#ffdd71',gold='#ffba25',navy='#102351',blue='#193971',red='#c63018',chalk='#ffecc1',ivory='#ffe7ba';
const paths=new Map();
function draw(c,time,phase=0,walk=0,run=0,air=0,vy=0,glide=0,dive=0){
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
 const blend=(a,b,t)=>a+(b-a)*t;
 const ease=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
 const rising=ease((130-vy)/620),fall=ease((vy+25)/655),float=S(3.61*time),wind=S(6.4*time-.52);
 const A=ease(air),D=ease(dive),G=ease(glide*1.79)*(1-D),sail=ease((glide-.41)/.59)*ease((A*G-.84)/.16);
 const flight=(jump,drift,plunge)=>blend(blend(jump,drift,G),plunge,D);
 const xH=blend(150+2.3*still+.77*stride,150,A);
 const yH=blend(196.4-.5*still+walk*(4.7*C(2*tau-.44)+1)+runMix*(5.8*C(2*tau-.62)+6),195+1.37*float*G-18*D,A);
 const turn=blend(-.016+.035*walk+.182*runMix+.012*breathe,flight(.12+.14*rising+.024*fall,.018+.028*float,.674),A);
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
   y=-(24+38*run)*S(PI*u)**1.37*(1.25-.5*u);
   a=.48+(.59+.36*run)*S(PI*u)-.75*e;
  }
  a=a*walk;
  const ankleX=150+x*walk+side*still*26.4,ankleY=365-11*C(a)-(a>0?34:7)*abs(S(a))+y*walk;
  const joint=[xH+side*5,yH+1];
  const dx=ankleX-joint[0],dy=ankleY-joint[1],d=min(158.99,Math.hypot(dx,dy));
  const bend=acos(min(1,(d*d+79*79-80*80)/(2*d*79)));
  const angle=atan2(dx,dy)+bend;
  const knee=[joint[0]+(d>158.9?.5*Math.hypot(dx,dy):79)*S(angle),joint[1]+(d>158.9?.5*Math.hypot(dx,dy):79)*C(angle)];
  // Interpolate joint angles rather than shortening the limb during take-off.
  // Fore knee drives the jump. The free heel kicks back and then drops.
  if(A>0){
   const close=side<0;
   const thigh=close ? flight(1.09+.292*rising-.62*fall,.748+.098*float,.33)
                     : flight(-.46+.15*rising+.33*fall,-.418+.064*wind,-.15);
   const shin=close ? flight(-.414-.206*rising+.63*fall,-.44+.088*wind,.054)
                    : flight(-1.45-.061*rising+.51*fall,-1.17+.126*float,-.425);
   const toes=close ? flight(.31+.12*rising-.45*fall,.47+.071*float,1.21)
                    : flight(.97+.052*rising-.33*fall,.97+.052*wind,1.36);
   const k=blend(angle,thigh,A),ank=blend(atan2(ankleX-knee[0],ankleY-knee[1]),shin,A);
   const l1=blend(Math.hypot(knee[0]-joint[0],knee[1]-joint[1]),79,A);
   const l2=blend(Math.hypot(ankleX-knee[0],ankleY-knee[1]),80,A);
   const K=[joint[0]+l1*S(k),joint[1]+l1*C(k)];
   return {joint,knee:K,ankle:[K[0]+l2*S(ank),K[1]+l2*C(ank)],a:blend(a,toes,A),angle:k,side}
  }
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
 function joints(side){
  const closest=side<0;
  const swing=-side*stride;
  const pivot=closest?[127-3*stride*(1-A),109]:[174+2*stride*(1-A),109];
  const back=closest?flight(-1.17-.227*rising-.43*fall,-2.207+.037*float,-1.71)
                    :flight(1.07+.33*rising+.341*fall,2.184+.035*float,1.142);
  const curl=closest?flight(.58-.29*fall,-.566-.04*wind,.45)
                    :flight(1.03+.22*rising-.81*fall,.547+.057*wind,.108);
  const upper=blend((closest?-.34:.13)+swing*(.58+.26*run)-.32*runMix+.029*breathe+.048*still*S(time*1.45+side),back,A);
  const elbow=blend(.39+.18*swing+.95*runMix+.003*still+.053*S(time*1.91+side),curl,A);
  const wrist=blend(.11+.21*runMix-.078*swing,flight(.11,closest?.15:-.15,.015),A);
  return {pivot,upper,elbow,wrist,closest}
 }
 const left=joints(-1),right=joints(1);
 function arm(side){
  const {pivot,upper,elbow,wrist,closest}=side<0?left:right;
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
  c.translate(0,46);c.rotate(wrist);
  if(A*G>.69){
   line('M-6 -3 Q-8 2 -10 9 Q-11 16 -6 18 L5 18 Q10 17 9 10 L8 6 L5 -3Z',tone);
   mark('M-5 17 L-4 11 M-1 17 L0 11 M4 17 L4 11 M8 10 Q5 7 1 9',brown,1.33);
  }else{
   line('M-6 -3 C-7 4 -11 10 -9 17 L-6 25 Q-4 27 -3 24 Q-1 28 1 24 Q4 27 5 22 Q8 20 7 16 Q12 17 10 11 L6 3 L5 -3Z',tone,ink,1.23);
   mark('M-3 24 L-5 17 M1 24 L-1 17 M5 22 L4 16 M7 16 Q7 12 4 10',brown,1.11);
  }
  line('M-8 -2 Q0 -5 7 -1 L8 3 Q0 0 -8 2Z',gold,'#8b3f12',1);
  mark('M-7 -1 Q0 -3 7 0',light,1.35);
  c.restore();
 }
 // A length of indigo cloth catches the air. The gold selvedge, central
 // flower and two rows of buds share the fabric's arc as it fills.
 function wing(){
  function grip({pivot,upper,elbow,wrist}){
   const fore=upper+elbow,finger=fore-wrist;
   return [pivot[0]+50*S(upper)+46*S(fore)+12*S(finger),
           pivot[1]+50*C(upper)+46*C(fore)+12*C(finger)]
  }
  const [x,y]=grip(left),[u,v]=grip(right),span=Math.hypot(u-x,v-y);
  c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x));
  c.scale(span/176,(.28+.72*sail)*(1+.054*float));
  c.globalAlpha*=min(1,7*sail);
  // Curled, red-lined underside of the trailing end.
  line('M-134 29 Q-58 -20 7 -24 L6 -3 Q-40 -7 -95 47 L-106 36 L-129 47Z','#86232a');
  mark('M-120 34 Q-59 -8 -13 -12',gold,3.45);
  line('M167 -20 Q230 -27 266 13 Q245 11 227 25 Q201 2 175 3Z','#882024');
  mark('M194 -5 Q213 3 229 17',gold,3.45);
  const cloth='M-151 37 C-70 13 -55 -98 77 -104 Q179 -108 254 -22 Q265 -10 278 -19 Q269 9 227 4 Q196 -6 176 2 Q92 -53 0 3 Q-30 -15 -93 29 Q-119 48 -151 37Z';
  line(cloth,blue,hair,2.71);
  c.save();c.clip(paths.get(cloth));
  line('M-154 41 C-26 -10 -24 -92 92 -94 C10 -67 -24 11 -47 34Z M111 -92 C183 -83 208 -9 264 -22 L283 8 L175 15 Q155 -62 111 -92Z',navy,null);
  line('M-144 35 Q-45 1 -1 -2 Q93 -52 191 -2 Q226 -15 279 -12 L264 21 L-147 70Z','#0b193e',null);
  mark('M-139 39 C-47 -9 -35 -101 87 -98 Q175 -99 246 -26 Q264 -10 279 -17',gold,5.72);
  mark('M-109 29 C-21 -27 -29 -85 87 -90 Q178 -91 242 -20',light,1.74);
  mark('M-146 31 Q-125 47 -65 7 Q-29 -13 0 -3 Q89 -58 177 -4 Q205 -12 238 -2 Q257 4 278 -10',gold,5.21);
  mark('M-108 30 Q-33 -27 0 -11 Q88 -65 177 -12 Q208 -20 248 -9',ivory,1.5);
  function flower(x,y,r,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
   for(let i=0;i<8;i++){
    line('M0 -5 Q-6 -9 0 -19 Q6 -9 0 -5Z',gold,null);
    c.rotate(PI/4)
   }
   dot(0,0,5.99,light);dot(0,0,3.8,red);c.restore()
  }
  flower(86,-63,1.39,.22);
  flower(28,-53,.86,.09);
  flower(144,-52,.86,-.05);
  for(const dir of [-1,1]){
   c.save();c.translate(86,-63);c.scale(dir,1);
   line('M24 -5 Q34 -19 47 -3 Q37 -4 32 3Z M24 4 Q31 17 45 9 Q39 7 32 3Z',gold,null);
   dot(30,2,2.83,light);
   for(let k=0;k<3;k++){
    c.save();c.translate(92+17*k,18+10*k);c.rotate(.53);
    line('M-6 0 L0 -10 L6 0 L0 9Z',gold,null);
    dot(0,0,2.31,red);c.restore()
   }
   c.restore()
  }
  c.restore();
  for(const side of [-1,1]){
   const l=side<0;
   c.save();c.translate(l?-147:270,l?37:-7);
   // The tips lag a beat behind the billow of the cloth.
   c.rotate(.21*wind+.19*float+(l?.81:.42));
   mark('M0 0 Q6 3 0 10',ink,4.1);
   mark('M0 0 Q6 3 0 10',gold,2.06);
   line('M0 8 Q-11 17 -11 37 L-6 35 L-5 43 L0 37 L6 41 L11 32 Q6 18 0 8Z',red,ink,1.91);
   mark('M-5 35 Q-4 21 0 12 M4 33 L1 14','#f68027',2.13);
   dot(0,12,5.89,gold,ink,1.58);dot(0,11,2.46,light);c.restore()
  }
  c.restore();
 }
 function wrap(){
  // The upper tuck is fixed; the scalloped red hem tracks the near knee.
  // Align the moving border with the raised thigh in a jump. Its tucked
  // corner stays under the belt rather than rotating up through the chest.
  const x=near.knee[0]-(xH-150),h=near.knee[1]-(yH-201)+2;
  const angle=near.angle*A,cs=C(angle),sn=S(angle),l=x-22*cs,r=x+21*cs,lh=h+22*sn,rh=h-21*sn;
  const p=new Path2D();p.moveTo(126,175);p.quadraticCurveTo(142,168,171,177);
  p.bezierCurveTo(182+12*sn,195-18*sn,r+11*cs-24*sn,rh-24*cs-11*sn,r-3*sn,rh-3*cs);
  p.bezierCurveTo(r-11*cs+6*sn,rh+11*sn+6*cs,l+7*cs+8*sn,lh-7*sn+8*cs,l,lh);
  p.bezierCurveTo(l+3*cs-24*sn,lh-24*cs-3*sn,105,196+12*sn,126,175);
  line(p,chalk);
  c.save();c.clip(p);c.save();c.translate(x,h);c.rotate(-angle);
  line('M-20 -9 Q-3 2 25 -13 L22 -5 Q1 9 -21.5 -3Z',red,null);c.restore();
  for(const [u,col,weight] of [[.12,ink,1.22],[.34,'#904126',.82],[.75,ink,1.2]]){
   let q=new Path2D();q.moveTo(170-u*3,183);
   q.quadraticCurveTo(152+u*16+9*sn,204+(lh-220)*u-9*sn,l+4+(126-l)*(1-u),192+(lh-204)*u);
   line(q,null,col,weight);
  }
  c.restore();
  line('M122 175 Q135 169 168 175 Q175 176 174 181 C177 183 174 188 173 190 Q147 183 121 190 Q115 184 122 175Z',ivory);
  mark('M123 182 Q142 182 170 187 M134 186 Q150 180 172 180','#823b22',1.15);
 }
 function head(){
  c.save();c.translate(158,69);c.rotate(-.55*turn+.028*S(1.9*time)+.022*stride*(1-A)+A*flight(-.113*rising+.11*fall,.11+.04*float,.066));c.translate(-158,-69);
  c.save();c.translate(127,51);c.rotate(.044*S(3.6*time)+(1-A)*(walk*.085*S(tau*2)+.18*runMix)+A*(.39+.082*wind+.42*D));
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
 // Keep a pointed toe from dipping through the landing plane as an
 // extended shin blends back into the grounded stride.
 if(A>0){
  const sole=({ankle,a})=>ankle[1]+max(11*C(a)-7*S(a),10*C(a)+32*S(a),6*C(a)+35*S(a));
  c.translate(0,-max(0,sole(near)-365,sole(far)-365))
 }
 leg(far);leg(near);
 c.save();c.translate(xH,yH);c.rotate(turn);c.translate(-150,-201);
 if(sail>.017)wing();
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
 c.save();c.translate(127,180);c.rotate(.12*S(3*time)+.12*stride+.16*runMix+A*(.67+.12*wind+.74*D));
 line('M8 -8 C-13 -18 -23 -11 -17 0 Q-33 12 -23 27 L-38 51 L-26 56 L-6 23Z',blue,navy);
 mark('M-32 43 L-21 47 M-35 49 L-24 53','#cf863f',1.4);
 for(let k=0;k<6;k++)mark('M'+(-36+2*k)+' '+(50+.87*k)+'l-3 6',navy,1.08);
 c.restore();wrap();c.restore();
 c.save();c.translate(xH,yH);c.rotate(turn);c.translate(-150,-201);arm(-1);c.restore();
 c.restore();
}
window.sailRunner=draw;
})();
