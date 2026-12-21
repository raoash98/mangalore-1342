/* The cloth seller. Dimensions in cm. Both hands follow the fabric's two upper corners. */
(function(){
'use strict';
const {begin,end,parts,turned,cord,grid,seq,ball,band,mat,chain,poly}=window.portSculptor();
const {cos:C,sin:S,PI,hypot,sqrt,abs}=Math,T=2*PI;
const skin=0xb9663b,shade=0x87371e,light=0xcb7641,ink=0x24151b,hair=0x21151b,lock=0x59362c,
  gilt=0xffdd77,gold=0xfbb33b,bronze=0xae561d,red=0xb8311a,rust=0x76221b,green=0x135339,
  jade=0x1e7050,deep=0x0d392f,cream=0xffefc9,blue=0x183460,lapis=0x25447b,dark=0x102043;
const curve=(n,f)=>seq(n,i=>f(i/(n-1)));
const add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]),diff=(a,b)=>add(a,b,-1),mag=a=>hypot(...a),unit=a=>a.map(v=>v/mag(a));
const local=(m,x,y,z)=>[0,1,2].map(i=>100*m[i+12]+m[i]*x+m[i+4]*y+m[i+8]*z);
const axis=(p,q,len)=>{
  const v=diff(q,p),l=mag(v),m=mat(...p,-Math.asin(v[1]/l),Math.atan2(v[0],v[2]));
  for(let i=8;i<11;i++)m[i]*=l/len;
  return m
};
begin();
// The surface used for the face is also the reference for lids, brows and lips.
// Jaw, cheek, temple and crown radii and front-to-back offset are sampled in cm.
const contour=[[-10.8,1.65,2.15,4.31],[-10.44,2.89,3.7,3.71],[-9.78,3.87,4.96,2.94],
 [-8.96,4.77,5.92,2.12],[-7.63,5.56,6.96,1.41],[-5.94,6.32,7.88,.96],
 [-4.53,6.76,8.19,.83],[-2.65,7.18,8.52,.63],[-1.15,7.43,8.64,.49],
 [0,7.55,8.72,.47],[1.48,7.51,8.96,.36],[3.45,7.61,9.12,.13],
 [5.71,7.57,9.08,-.18],[7.94,6.92,8.61,-.66],[9.67,5.62,7.21,-.76],[11.43,2.46,4.28,-.75]];
function rings(z){
 let i=1;while(i<contour.length-1&&contour[i][0]<z) i++;
 const p=contour[i-1],n=contour[i],t=(z-p[0])/(n[0]-p[0]);
 return p.map((v,k)=>v+(n[k]-v)*t)
}
const bump=(u,w,a,b)=>Math.exp(-(u*u/a/a+w*w/b/b));
function curveFace(x,z){
 const a=abs(x);
 return .68*bump(a-3.94,z+2.18,1.93,1.97)  // cheekbones
     -.56*bump(a-3.17,z,1.74,1.06)          // orbit
     +.27*bump(a-3.36,z-1.37,2.04,.83)
     +.51*bump(x,z+5.54,2.82,1.53)
     +.55*bump(x,z+9.02,2.17,1.18)
     -.18*bump(x,z+7.43,1.44,.58)
     +.45*bump(x,z+.3,.9,2.36)
     +1.16*bump(x,z+1.9,.92,1.88)
     +.27*bump(a-2.44,z+5.16,1.15,.96)
}
function face(x,z){
 const [,w,d,o]=rings(z),k=sqrt(Math.max(0,1-(x/w)**2));
 return o+(d+curveFace(x,z))*k
}
turned((i,j)=>{
 const z=-10.8+22.23*j/56,x=rings(z)[1]*C(T*i/60);
 const w=bump(abs(x)-3.74,z+2.62,2.55,1.48)*Math.max(0,S(T*i/60));
 const e=bump(abs(x)-3.1,z-.01,2.21,1.33)*Math.max(0,S(T*i/60));
 return [(.727+.078*w-.107*e),.4-.026*w-.085*e,.231-.022*w-.055*e]
},curve(57,u=>{const [z,w,d,o]=rings(-10.8+22.23*u); return [z,w,d,0,o]}),60,([x,y,z],a)=>[x,y+curveFace(x,z)*Math.max(0,S(a)),z]);
ball(hair,0,-4.16,2.17,7.94,6.97,10.18,22,12);
ball(hair,0,-11.13,-3.69,7.61,6.87,7.19,20,12);
const hairline=(a,t)=>{
 const b=-.74+.54*C(a)+.28*C(2*a),r=b+(1.548-b)*t,h=1+.008*C(12*a)*C(r);
 return [8.63*C(r)*S(a)*h,-.89+10.85*C(r)*C(a)*h,5.51+7.48*S(r)]
};
grid((i,j)=>i%6===0?0x29191a:hair,curve(16,t=>seq(60,i=>hairline(i*T/60,t))));
for(let s of [-1,1]){
 for(let j=0;j<5;j++){
  cord(0x54312a,curve(26,u=>hairline(s*(.017+u*2.33),.03+j*.15*(1-.61*u)+.037*S(PI*u))),.081,5);
  cord(lock,curve(10,u=>[s*7.67*C(u*PI/2)*C(.175*j),-11.17-6.92*S(u*PI/2)*C(.175*j),-3.62+7.21*S(.175*j)]),.11,4)
 }
 ball(skin,s*7.37,-.39,-1.66,1.24,1.39,3.08,11,7);
 ball(shade,s*7.77,.49,-1.59,.66,.48,1.78);
 // Swept brow, lower lid reflection and eyelid crease.
 cord(0x37201e,curve(13,u=>{
  const x=1.21+4.39*u,z=1.32+.57*S(u*PI*.95)+.04*u;
  return [s*x,face(x,z)+.08,z]
 }),curve(13,u=>.063+.221*(1-u**4)+.03*S(u*PI)),6);
 for(const d of [-1,1]){
  cord(d>0?0x803824:light,curve(13,u=>{
   const x=1.78+2.89*u,z=.27*(u-.5)+(d>0?.76:-.57)*S(PI*u)**.75+(d>0?.13:-.07);
   return [s*x,face(x,z)+.04,z]
  }),curve(13,u=>.02+.065*S(PI*u)),6);
 }
 ball(skin,s*1.04,9.35,-3.27,.67,.65,.55,12,7);
 ball(0x642b1f,s*.83,9.78,-3.55,.37,.36,.21);
 ball(bronze,s*7.96,.51,-4.47,1.36,1.03,1.76,14,8);
 ball(gold,s*8.11,.82,-4.39,1.24,1.09,1.58,14,8);
 ball(red,s*8.47,1.72,-4.34,.59,.47,.71);
 ball(gilt,s*8.12,.71,-6.19,.56,.54,.62);
 for(let i=0;i<5;i++){
  const a=1.37+.325*i,x=8*s*S(a),y=-8.87+7.55*C(a),z=-.72+2.31*S(i*.97);
  for(let j=0;j<5;j++){
   const b=T*j/5;
   ball(cream,x+s*.8*C(b)*C(a),y-.86*C(b)*S(a),z+.91*S(b),.78,.79,.95,6,4)
  }
  ball(gold,x+s*.68*S(a),y+.64*C(a),z,.55,.61,.54,6,4)
 }
}
turned((i,j)=>j===0?shade:skin,[[-3.82,.37,.93,0,8.61],[-3.54,.69,1.35,0,9.09],[-3.13,.95,1.74,0,9.54],[-2.66,.85,1.66,0,9.76],[-1.24,.62,1.22,0,9.77],[.25,.47,.74,0,9.28]],16);
ball(gilt,-1.26,9.97,-3.21,.28,.26,.27);
ball(red,0,9.35,2.36,.37,.32,.4);
function smile(u,k){
 const x=(u-.5)*4.73,w=S(PI*u),z=-5.99+.55*(1-w)+.12*S(2*PI*u)**2+.026*x;
 const h=k>0?k*(.36+.16*S(2*PI*u)**2):k*.58;
 return [x,face(x,z)+.065+w*(.26+.13*(1-abs(k))),z+h*(.024+w)]
}
grid((i,j)=>[0x9f3829,0xc15b42,0x923124,0x9c3123,0x7b2b26][j],[-1,-.53,0,.5,1].map(k=>curve(25,u=>smile(u,k))),false);
for(const k of [-1,1])grid(k>0?0x8a3825:0xaf4d31,[0,.32].map(d=>curve(25,u=>add(smile(u,k),[0,-d,0]))),false);
cord(0x58251f,curve(17,u=>smile(u,0)),curve(17,u=>.042+.046*S(PI*u)),6);
end('jasmine');
// Eye surfaces close along the lid line, preserving a narrow dark lash when blinking.
begin();
for(const s of [-1,1]){
 function lidPoint(u,k){
  const x=1.44+3.86*u,w=S(PI*u),z=.44*(u-.5)+k*(.053+(k>0?.588:.48)*w**.79);
  return [s*x,face(x,z)+.137+.117*w*(1-abs(k)),z]
 }
 grid((i,j)=>{
  const [x,,z]=lidPoint(i/36,j/12-1),r=hypot(abs(x)-3.05,z-.043);
  if(r<.46)return 0x241617;
  if(r<.635)return 0x4a251b;
  if(r<.72)return 0x291819;
  return 0xffdfb1
 },curve(25,k=>curve(37,u=>lidPoint(u,k*2-1))),false);
 cord(0x311819,curve(16,u=>lidPoint(u,1)),curve(16,u=>.073+.114*S(PI*u)),6);
 cord(0x663125,curve(16,u=>lidPoint(u,-1)),curve(16,u=>.021+.036*S(PI*u)),5);
 ball(cream,s*2.91,face(2.91,.19)+.25,.19,.092,.1,.087,7,4);
}
end('sellerEyes');
// Feet, anklets and pleated skirt. The pleats run all the way through the woven border.
begin();
for(const d of [-1,1]){
  const warp=([x,y,z])=>[d*8.5+x+d*.184*y,y+2.74*d,z];
  turned(skin,[[0,3.55,8,0,4.01],[1.55,4.12,9.46,0,4.6],[3.41,4.01,8.46,0,3.61],[6.21,3.18,5.05,0,.76],[8.6,3.12,3.75],[16,3.57,4.15],[29,4.67,5.33]],14,warp);
  for(let j=0;j<5;j++)ball(skin,...warp([d*(1.6*j-3.16),13.34-1.64*(j/4)**2,1.57]),1.14-j*.06,2.26-j*.163,1.47-.08*j,7,4);
  band(gold,9.83,3.87,4.42,1.21,14,8.5*d,2.74*d)
}
end('feet');begin();
const pleats=([x,y,z],a)=>{
  const f=(1-z/97),k=1+(.014+f*.041)*C(14*a+.014*z)+.017*S(9*a);
  return [x*k,y*k,z+f*(.97*S(a*3)+.47*S(14*a))];
};
const skirt=[[11,22,18],[12,22.1,18.1],[13.4,22.1,18.1],[16.91,21.82,17.8],[18,21.67,17.79],[19.1,21.54,17.8],[21,21.52,17.6],[32,20,16],[53,17.6,14],[67,18.72,14.58],[78,19.38,14.91],[86,17.78,13.22],[95,13.82,11.11]];
turned((i,j)=>[deep,bronze,gilt,gold,bronze,gilt,deep][j]||[deep,green,green,jade][i%4],skirt,56,pleats,false);
grid((i,j)=>[deep,gilt,gold,gilt,green][j]||[deep,green,jade,green][i%4],
  skirt.map(([z,rx,ry])=>seq(17,i=>{
    let f=(i-8)/8;
    return [f*(9-.04*z)+1.14,ry+1.6+1.3*C(i*PI*.5)-f*f*1.28,z+f*.66]
  }).reverse()),false);
// A crossing fold gathers the sari against the hip. The border follows
// the twist of the pleats rather than forming a straight tube.
const fold=[[-1,deep],[-.94,gold],[-.87,bronze],[-.77,green],[-.44,jade],[.2,green],[.6,deep],[.84,jade],[.91,gilt],[1,gold]];
grid((i,j)=>fold[i][1],curve(26,t=>fold.map(([u])=>{
 const a=2.86-2.51*t+.23*u;
 const z=87.6-50*t+13*u*(.31+.69*S(PI*t));
 return [20.57*C(a)-1.86*t,16.81*S(a)+1.8+.38*C(8*u),z];
})),false);
end('skirt');
// Madder blouse, overlapping green fabric pulled around the shoulder, gold edging.
begin();
const profile=[[0,14.61,11.43],[9,13.05,10.48],[15,12.71,10.31],[23,13.87,10.97],[31,16.05,12.84],[36,17.45,13.2],[41,17.62,11.04],[45,14.75,9.16],[48,11.4,8.02],[50,7,6.24],[52,5.27,5.39],[61,4.91,5.17]];
turned((i,j)=>j>8?skin:j===0?green:red,profile,24);
band(deep,7.59,13.85,11.29,2.36,24);
band(gold,8.64,13.98,11.45,.87,24);
band(gold,51.34,6.82,6.44,1,18);
cord(gold,curve(17,u=>[19*(u-.5),12.79-16.8*(u-.5)**2,40+29*(u-.5)**2]),.44);
ball(gilt,0,12.57,40,1.52,.78,1.71);
const xs=[-1,-.93,-.85,-.73,-.61,-.55,-.38,-.12,.16,.41,.65,.79,.88,.94,1];
const border=[bronze,gilt,gold,gilt,deep,jade,green,jade,green,deep,green,gold,gilt,bronze];
for(const d of [-1,1]){
  const rows=profile.slice(0,10).map(([z,rx,ry])=>xs.map(u=>{
    const q=z/50,ctr=1.09*q-.55,ang=ctr+u*(1.13-.6*q);
    return [(rx+1.18)*S(ang)+(q**6)*5,d*((ry+1.57)*C(ang)+.64*C(9*u)),z]
  }));
  grid(i=>border[i],d>0?rows.map(r=>r.slice().reverse()):rows,false);
  if(d===1)grid(i=>border[i],curve(7,t=>rows.at(-1).map(([x,y,z])=>[x,y*C(PI*t),z+1.44*S(t*PI)])),false)
}
end('blouse');
begin();
turned(skin,[[-2,3.93,3.98],[6,5,5.1],[15,4.91,5.23],[21,4.31,4.57],[27.3,3.56,3.75]],14);
ball(red,0,0,.84,6.09,6.18,5.79,14,8);
turned(red,[[1,6.12,6.23],[6,6.09,6.15],[12.81,5.76,5.86],[14.6,5.72,5.84]],14);
band(bronze,13.26,6.03,6.1,2.72);band(gold,13.12,6.17,6.24,1.83);band(gilt,12.26,6.19,6.25,.48);
end('upper');
begin();
ball(skin,0,0,.4,3.81,3.84,3.76,12,6);
turned(skin,[[0,3.71,3.75],[5,4.02,4.04],[10,3.86,3.91],[16,3.09,3.22],[23,2.58,2.86],[27,2.81,2.97]],14);
for(let i=0;i<6;i++)band([gold,gilt,red][i%3],18.48+i*1.02,3.81,3.91,.87);
end('lower');
begin();
const print=(x,h)=>[x,1.18*Math.sin(.38*x+.034*h)+2.1*S(h*.099),-h-(1-(x/31)**2)*(4.56+.04*h)];
const heights=[0,.74,1.43,2.04,5,10,14,18,20.23,20.93,21.66,25,29,31.15,32,33,34];
const selvedge=[gold,gilt,dark,lapis,blue,blue,lapis,blue,gold,gilt,dark,dark,dark,gilt,gold,lapis];
grid((i,j)=>i===1||i===47?gold:selvedge[j-1],heights.map(h=>curve(49,u=>print((u-.5)*62,h))),false);
cord(gold,curve(42,u=>print((u-.5)*62,0)),.42,5);
for(let k=-2;k<=2;k++){
  const x=k*11.3;
  for(let j=0;j<8;j++){
    const a=T*j/8;
    cord(gold,[1,2.19,3.67].map(r=>add(print(x+r*C(a),26.16+r*S(a)),[0,.32,0])),[.25,.82,.23],6);
  }
  ball(gilt,...add(print(x,26.16),[0,.47,0]),1.12,.63,1.12);
  for(let h of [6,14]){
    const xx=x+(h===6?2:-2);
    const p=add(print(xx,h),[0,.31,0]);
    ball(gold,...p,.56,.41,.56,6,4);
  }
}
for(let i=0;i<24;i++){
  const q=print(60*(i/23-.5),34);
  cord(i%2?gold:lapis,[q,add(q,[.25*S(i),.34,-1.92-.32*S(i)])],[.34,.1],4)
}
for(const d of [-1,1]){
  const p=print(d*30,0);
  ball(skin,...add(p,[2.58*d,-2.07,-1.59]),3.72,2.47,4.16,12,8);
  for(let i=0;i<4;i++){
    const t=add(p,[(3.91-i*1.47)*d,0,.2]);
    cord(skin,[[1.57*d,-2.54,-2.34],[.62*d,-2.03,1.23],[0,.09,1.46],[-.51*d,1.52,.59],[-.89*d,1.59,-1.82-.83*S(i)]].map(q=>add(t,q)),[.86,.83,.8,.75,.53],7)
  }
  cord(light,[add(p,[3.64*d,-2.11,-3.65]),add(p,[2*d,1.01,-4.55]),add(p,[-1*d,1.34,-3.18])],[1.39,1.19,.89],7)
}
end('indigo');
// Widen the shoulder line and the planted side of the stance. The flower
// cluster, lids and cheek paint keep the same local coordinates.
for(const [id,part] of Object.entries(parts)){
 const p=part.positions;
 for(let i=0;i<p.length;i+=3){
  const z=p[i+2]*100;
  if(id==='jasmine'||id==='sellerEyes'){
   p[i]*=1.228;p[i+1]*=1.208;p[i+2]*=1.197;
  }else if(id==='skirt'||id==='feet'){
   const h=Math.exp(-(((z-68)/16)**2)),low=Math.exp(-(((z-13)/23)**2));
   p[i]*=1.135+.077*h+.081*low;p[i]+=.027*h-.019*low;
   p[i+1]*=1.143;
   if(id==='feet'&&p[i]<0)p[i+1]+=.056;
  }else if(id==='blouse'){
   p[i]*=1.143;p[i+1]*=1.168;
  }else if(id==='upper'||id==='lower'){
   p[i]*=1.236;p[i+1]*=1.214;
  }
 }
}
window.sellerParts=function(time=0,attention=0){
  const out=[],put=(name,matrix,id=name)=>{out.push({...parts[name],matrix,id});return matrix};
  const wave=.5+.5*S(time*1.13-.94),raise=.67*wave*wave+.33*attention,breath=S(2.23*time);
  put('feet',mat(0,0,0));
  const balance=1.18+1.84*S(.89*time+.13)+.48*S(.38*time+.81);
  put('skirt',mat(-.14*balance,0,0,.004*S(.71*time),.0127*balance,.028*S(.81*time)));
  const base=put('blouse',mat(balance,0,88+.32*breath-.18*balance*balance,-.049+.043*raise,-.021*balance,-.067+.096*S(.93*time)));
  const head=put('jasmine',chain(base,0,.82,62.7,-.176+.15*raise+.074*attention+.016*breath,.046*S(.89*time),.19*S(.92*time+.22)*(1-.77*attention)));
  const eyes=put('sellerEyes',new Float32Array(head)),cycle=(time+.21*S(time*.65))%8.7;
  const close=Math.min(abs(cycle-2.31),abs(cycle-5.92),abs(cycle-6.32));
  const opening=.048+.952*Math.min(1,(close/.108)**1.58);
  for(let i=8;i<11;i++)eyes[i]*=opening;
  const panel=put('indigo',chain(base,.8*S(time),32+8.6*raise,22.5+15.27*raise,.121+.062*S(.82*time),.2*S(.76*time+.34)-.034,.103*S(.83*time)));
  for(let d of [-1,1]){
    const a=local(base,18.33*d,0,41.1),b=local(panel,33.42*d,print(d*30,0)[1]-2.63,-3.33);
    const v=unit(diff(b,a)),bend=[.57*d,0,-1],normal=unit(add(bend,v,-bend.reduce((s,t,i)=>s+t*v[i],0)));
    const elbow=add(add(a,diff(b,a),.5),normal,sqrt(Math.max(0,27.5**2-mag(diff(b,a))**2*.25)));
    put('upper',axis(a,elbow,27.5),'sleeve'+d);
    put('lower',axis(elbow,b,27.5),'bangles'+d);
  }
  return out;
};
})();
