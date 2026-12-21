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
// Head, carved cheeks, lids and the eyes painted on the curvature of the face.
turned(skin,[[-10.3,2.3,3.7,0,3.96],[-8.6,5,6.35,0,2.59],[-5.2,7.13,7.91,0,1.55],[-2,8.55,8.71,0,1.32],[.3,8.7,9.3,0,.65],[4.4,8.94,9.45,0,.14],[8,7.72,8.66,0,-.45],[11.4,5.1,5.63]],24);
ball(hair,0,-3.86,2.08,9.42,7.4,11.34,20,12);
ball(hair,0,-1.39,7.08,9.6,10.64,7.36,22,10);
ball(hair,0,-11.58,-3.62,8.7,6.9,7.89,18,10);
for(let s of [-1,1]){
  for(let j=0;j<5;j++){
    cord(lock,curve(17,u=>{
      let a=u*PI*.99,h=7.15+j*.91-(7.25-.67*j)*u;
      let f=sqrt(Math.max(.1,1-((h-7.08)/7.36)**2));
      return [s*(9.71*f*S(a)+.25),-1.39+10.76*f*C(a),h]
    }),.126,4);
    cord(lock,curve(10,u=>[s*8.72*C(u*PI/2)*C(.175*j),-11.68-7*S(u*PI/2)*C(.175*j),-3.62+7.9*S(.175*j)]),.16,4)
  }
  ball(skin,s*8.62,.45,-1.76,1.77,1.58,3.57);
  const line=(x,z)=>.59+9.48*sqrt(1-(x/8.94)**2)-.079*z;
  function eye(t,off,scale){
    grid(t,[-1,0,1].map(k=>curve(15,u=>{
      const x=4.35+scale*(u-.5)*6.64,z=1.05+.98*(u-.5)+k*scale*(.094+1.61*S(u*PI));
      return [s*x,line(x,z)+off,z]
    })),false)
  }
  eye(ink,.14,1.08);eye(cream,.352,.809);
  ball(ink,s*4.03,9.52,1,1.15,.707,1.38,12,7);
  ball(cream,s*3.69,10.12,1.51,.26,.23,.32);
  cord(ink,[[s*1.41,9.76,3.84],[s*3.54,9.17,4.36],[s*5.62,8.17,4.49],[s*7.7,5.62,3.38]],[.19,.47,.47,.13]);
  cord(ink,[[s*6.3,7.55,2.2],[s*7.51,6,2.01],[s*8.19,4.25,2.51]],[.38,.41,.092]);
  ball(shade,s*.95,11,-3.15,.73,.53,.41);
  cord(red,[[0,9.96,-5.64],[s*.76,9.84,-5.5],[s*2.54,9.11,-5.46]],[.28,.49,.12]);
  ball(bronze,s*9.22,1.26,-4.74,2.13,1.24,2.61,14,8);
  ball(gold,s*9.33,1.64,-4.63,2.08,1.24,2.39,14,8);
  ball(red,s*9.87,2.48,-4.65,.91,.73,1.04);
  ball(gilt,s*9.35,1.4,-7.41,.84,.79,.93);
  for(let i=0;i<5;i++){
    const a=1.37+.325*i,x=9.81*s*S(a),y=-9+8.08*C(a),z=-.8+2.4*S(i*.97);
    for(let j=0;j<5;j++){
      const b=T*j/5;
      ball(cream,x+s*.8*C(b)*C(a),y-.86*C(b)*S(a),z+.91*S(b),.78,.79,.95,6,4)
    }
    ball(gold,x+s*.68*S(a),y+.64*C(a),z,.55,.61,.54,6,4)
  }
}
turned(light,[[-3.52,1.22,1.14,0,10.21],[-2.58,1.26,2.18,0,10.93],[-1.19,1.11,1.87,0,10.47],[2.54,.61,.55,0,9.51]],9);
ball(gilt,-1.36,11.64,-3.01,.48,.49,.48);
ball(red,0,9.51,4.99,.68,.7,.77);
ball(0xa0291e,0,9.41,-6.15,1.94,.61,.48);
cord(ink,[[-2,9.32,-5.66],[0,10.03,-5.86],[2,9.32,-5.66]],.18);
end('jasmine');
// Feet, anklets and pleated skirt. The pleats run all the way through the woven border.
begin();
for(const d of [-1,1]){
  const warp=([x,y,z])=>[d*8.5+x+d*.184*y,y+2.74*d,z];
  turned(skin,[[0,3.55,8,0,4.01],[1.55,4.12,9.46,0,4.6],[3.41,4.01,8.46,0,3.61],[6.21,3.18,5.05,0,.76],[8.6,3.12,3.75],[16,3.57,4.15],[29,4.67,5.33]],14,warp);
  for(let j=0;j<5;j++)ball(skin,...warp([d*(1.6*j-3.16),13.34-1.64*(j/4)**2,1.57]),1.14-j*.06,2.26-j*.163,1.47-.08*j,7,4);
  band(gold,9.83,3.87,4.42,1.21,14,8.5*d,2.74*d)
}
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
ball(red,0,0,1,6.42,6.66,6.31,14,8);
turned(red,[[1,6.42,6.66],[6,6.31,6.45],[12.81,5.76,5.86],[14.6,5.72,5.84]],14);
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
  ball(skin,...add(p,[2.58*d,-2.07,-1.59]),4,2.67,4.26,10,6);
  for(let i=0;i<4;i++){
    const t=add(p,[(3.8-i*1.4)*d,0,.2]);
    cord(skin,[[1.57*d,-2.54,-2.34],[.62*d,-2.03,1.23],[0,.09,1.46],[-.51*d,1.52,.59],[-.89*d,1.59,-1.45-.51*S(i)]].map(q=>add(t,q)),[.86,.83,.8,.75,.53],7)
  }
  cord(light,[add(p,[3.64*d,-2.11,-3.65]),add(p,[2*d,1.01,-4.55]),add(p,[-1*d,1.34,-3.18])],[1.39,1.19,.89],7)
}
end('indigo');
window.sellerParts=function(time=0,attention=0){
  const out=[],put=(name,matrix,id=name)=>{out.push({...parts[name],matrix,id});return matrix};
  const wave=.5+.5*S(time*1.13-.94),raise=.67*wave*wave+.33*attention,breath=S(2.23*time);
  put('skirt',mat(0,0,0));
  const base=put('blouse',mat(0,0,88+.22*breath,-.055+.056*raise,-.028*S(.83*time),.061*S(.93*time)));
  put('jasmine',chain(base,0,.21,62.49,-.27+.26*raise+.08*attention+.021*breath,.054*S(.89*time),.23*S(.92*time+.22)*(1-.77*attention)));
  const panel=put('indigo',chain(base,.8*S(time),32+8.6*raise,23.5+15.27*raise,.121+.062*S(.82*time),.2*S(.76*time+.34)-.034,.103*S(.83*time)));
  for(let d of [-1,1]){
    const a=local(base,16.82*d,0,41.23),b=local(panel,33.42*d,print(d*30,0)[1]-2.63,-3.33);
    const v=unit(diff(b,a)),bend=[.57*d,0,-1],normal=unit(add(bend,v,-bend.reduce((s,t,i)=>s+t*v[i],0)));
    const elbow=add(add(a,diff(b,a),.5),normal,sqrt(Math.max(0,27.5**2-mag(diff(b,a))**2*.25)));
    put('upper',axis(a,elbow,27.5),'sleeve'+d);
    put('lower',axis(elbow,b,27.5),'bangles'+d);
  }
  return out;
};
})();
