/* The water carrier. Local centimetres, +Y forward. One step = 52 cm = pi radians. */
(function(){
'use strict';
const {C,S,T,PI,parts,begin,end,grid,seq,turned,ball,cord,band,mat,chain}=window.portSculptor();
const {abs,sqrt,max,min}=Math;
const skin=0xa84e29,umber=0x793321,hair=0x251520,ink=0x23101a,ivory=0xffecc1,
 gold=0xffb537,gilt=0xffdf81,brass=0xb86719,red=0xb12717,wine=0x741b21,
 yellow=0xffb21a,saffron=0xf7970d,ochre=0xd3670d;
const row=(n,f)=>seq(n,i=>f(i/(n-1)));
begin();
// Tapered jaw, swept eyes, and a high knot of jasmine buds.
turned(skin,[[-10.1,1.9,2.7,0,5],[-9.5,4.1,4.3,0,3.85],[-8,5.8,6.5,0,2.1],
 [-6,6.85,7.53,0,1.35],[-4,7.38,8.13,0,.72],[-2,7.97,8.65,0,.49],[0,7.7,8.8,0,.29],
 [1.7,7.67,9.31],[4,7.71,9.19],[7,7.32,8.85],[10,5.8,7],[11,3,5]],28,
 ([x,y,z],a)=>[x,y+.42*max(0,S(a))**4*C(1.4*z)*Math.exp(-.08*(z+6)**2),z]);
turned(skin,[[-3.65,.62,1.02,0,9],[-3,1.13,1.72,0,9.7],[-2.46,.83,1.94,0,9.65],[.7,.54,.88,0,8.94],[2,.67,.59,0,8.9]],12);
ball(hair,0,-3.45,3.2,8.55,8.34,10.23,18,10);
ball(hair,0,-12,-1.98,7.35,7.21,7.67,16,9);
grid(hair,row(10,t=>seq(36,i=>{
 const a=i*T/36,h=-1.23+1.34*max(0,S(a))**1.4-.096*C(8*a),r=h+(1.567-h)*t;
 return [8.61*C(r)*C(a),-1.51+11.56*C(r)*S(a),5.67+7.61*S(r)]
})));
ball(red,0,9.45,3.28,.77,.37,.93);
ball(gilt,1.39,10.3,-3.09,.57,.49,.57);
for(const d of [-1,1]){
 const eye=(u,k=0)=>{const x=1.11+5.18*u,z=.13+.65*u+k*S(PI*u)**.85;return [d*x,.55+8.99*sqrt(1-(x/7.7)**2),z]};
 grid(ivory,[-.83,0,.9].map(k=>row(12,u=>eye(u,k))),false);
 const [x,y,z]=eye(.39);
 ball(ink,x,y+.06,z,.83,.63,.92,9,5);
 ball(gilt,x,y+.66,z+.27,.21,.13,.22,5,3);
 cord(ink,row(11,u=>eye(u,.9)),row(11,u=>.137+.186*S(PI*u)),5);
 cord(ink,row(11,u=>eye(u,-.83)),row(11,u=>.067+.09*S(PI*u)),4);
 cord(ink,row(11,u=>{const [x,y,z]=eye(u);return [x*1.09,y-.1,z+1.76+.58*S(PI*u)]}),row(11,u=>.06+.32*(1-u**3)),5);
 ball(skin,d*7.69,.03,-1.98,1.25,1.61,2.48);
 ball(gilt,d*8.13,.6,-4.03,1.26,1.27,1.48);
 turned(gold,[[-7.13,2.02,2.07,d*8.3,.41],[-5.56,1.17,1.23,d*8.24,.47],[-5,.44,.41,d*8.18,.49]],9);
 ball(gilt,d*8.3,.41,-7.61,.93,.93,.91,6,4);
 cord(hair,[[d*7.72,2,-1.3],[d*7.92,2.16,1],[d*7.51,3.5,4],[d*5.24,4.29,8]],[.17,.62,1.11,1.81],7);
 for(let i=0;i<7;i++){
   const a=i*.416-.98,x=d*7.69*C(a),y=-11.5-1.62*S(a),z=-1.37+7.81*S(a);
   for(let j=0;j<5;j++)ball(ivory,x,y+1.02*C(j*T/5),z+1.04*S(j*T/5),.95,.85,.91,6,4);
   ball(gold,x+d*.47,y,z,.87,.87,.8,6,3)
 }
}
for(const d of [-1,1])cord(d<0?0xdb3329:0x711321,row(11,u=>[(u-.5)*5.03,8.6+.86*S(PI*u),-5.62+(.37*d-.16)*S(PI*u)]),row(11,u=>.1+.33*S(PI*u)),6);
end('knot');
for(let i=0;i<parts.knot.positions.length;i++)parts.knot.positions[i]*=1.21;

begin();
const body=[[0,20.6,16],[8,18.96,14.2],[16,17.01,13.57],[23,18.65,14.74],
 [29,20.2,17.32,0,1.26],[34,20.71,17.64,0,1.4],[39,20.53,14.39,0,.9],
 [43,18.37,12],[46,15.71,10.01],[48,10.24,8.9],[50,6.56,6.22],[60,5.76,6.17]];
turned((i,j)=>j>=9?skin:j<2?wine:red,body,32);
// The overfold is shaped to each cross section of the body, rising from her
// loaded hip to the opposite shoulder. The lower gold stripe follows its edge.
const border=i=>[wine,red,gilt,ochre,yellow,saffron,yellow,yellow,saffron,yellow,ochre,gilt,red,wine][i];
const widths=[-1,-.93,-.84,-.76,-.66,-.46,-.22,0,.2,.46,.66,.76,.84,1];
const wrap=[[.48,.92],[.53,.91],[.81,.96],[1.21,.89],[1.56,.8],[1.83,.72],[2.09,.69],[2.25,.68],[2.42,.68]];
const sash=wrap.map(([mid,r],j)=>widths.map(s=>{
  const [z,x,y,_,dy=0]=body[j],a=mid+r*s,k=1.127+.037*C(s*10)+.038*C(s*17);
  return [x*k*C(a),dy+y*k*S(a),z+.29*C(s*6)]
}));
for(const [z,x,y,r] of [[48.5,-12.4,3,8.7],[48,-13.4,-3,8.96],[45,-13.63,-10.4,8.9],[41,-13.37,-14,8.74]])
 sash.push(widths.map(s=>[x-r*s,y+1.32*C(10*s),z-1.84*s]));
grid(border,sash,false);
cord(gold,row(21,u=>[11.89*C(u*PI),8+11.23*S(u*PI),47.93-10.26*S(u*PI)]),.81,6);
ball(gilt,0,19.85,36.9,2.39,.84,2.52);
ball(red,0,20.55,36.9,1.14,.46,1.26);
end('choli');
begin();
const levels=[0,.13,.31,.51,.66,.8,.84,.89,.94,.97,1];
const tail=(s,t)=>[-s*(8.74+6.02*t)+5*t,-7.3*t-9*t*t+1.32*C(10*s+t*3)+2.01*S(9*t),-65*t-s*(1.84+3*t)];
grid((i,j)=>[null,null,null,null,null,red,gilt,red,red,gilt,wine][j]||border(i),levels.map(t=>widths.map(s=>tail(s,t))),false);
for(let i=0;i<11;i++){
 const a=tail(i*.2-1,1);
 cord(i%2?gold:red,[a,[a[0],a[1]-1,a[2]-3.22]],.48,4)
}
end('drape');
begin();
const weave=([x,y,z],a)=>{const k=1+.051*C(12*a+.043*z);return [x*k,y*k,z+1.01*S(7*a)]};
band(red,8.1,20.48,15.77,4.82,24);
band(gilt,9.48,20.76,15.98,1.37,24);
end('waist');
// The lower wrap opens in the sagittal plane as the feet separate.
const hem=[[-66.5,25.1,21],[-65.2,25.16,21.1],[-63.9,25.1,21.16],[-58,24.29,20.55],
 [-56.6,24.14,20.52],[-55.3,24,20.24],[-50,23.42,19.66],[-43,22.35,18.64],
 [-35,22.06,17.34],[-24,22.73,17.44],[-13,24.14,18.77],[-4,23.41,17.72],[2,21.1,16.09],[8,19.55,14.98]];
const trim=[wine,gilt,red,red,gilt,ochre];
for(const d of [-1,1]){
  begin();
  grid((i,j)=>trim[j]||[ochre,saffron,yellow,yellow][i%4],hem.map(([z,r,b])=>row(25,u=>{
    const a=PI*(u+(d<0?1:0));
    return weave([r*C(a),b*S(a),z],a)
  })),false);
  if(d===1)grid((i,j)=>trim[j]||border(i,j),hem.map(([z,r,b])=>widths.map(s=>[s*11-z*.12,b+1.84+1.91*C(s*13)-(s-z*.01)**2*2.14,z-1.34+s])).map(r=>r.reverse()),false);
  end('folds'+d);
}
begin();
for(const d of [-1,1])grid((i,j)=>trim[j]||[saffron,yellow,saffron,ochre][i%4],
  hem.map(([z,r,b])=>row(9,u=>{
   const [x,y,h]=weave([d*r,0,z],d<0?PI:0);
   return [x*(1+.045*S(2*PI*u)**2),d*(8-z)*(2*u-1),h]
  })),false);
end('gusset');
begin();
turned(skin,[[0,3.66,4.1],[7,4.45,4.87],[16,5.68,6.04],[22,6.07,6.5]],10);
band(gilt,4.21,4.86,5.17,2.3);end('ankle');
begin();
turned(skin,[[-6,3.56,8,0,4],[-4.5,4.1,9.47,0,4.6],[-2.63,4,8.68,0,3.56],[.25,3.11,5.15,0,.81],[3.1,3.1,3.63]],14);
for(let j=0;j<5;j++)ball(skin,1.59*j-3.11,13.34-1.64*(j/4)**2,-4.43,1.14-j*.06,2.26-j*.16,1.47-.08*j,7,4);
end('foot');
for(let i=0;i<parts.foot.positions.length;i+=3)parts.foot.positions[i]*=1.25;
begin();
ball(red,0,0,-.7,7.43,7.78,6.71,15,7);
turned(red,[[-14,6.9,7.23],[-7,7.41,7.72],[0,7.35,7.58]],14);
band(wine,-12.42,7.3,7.61,4.24);
band(gilt,-13.05,7.51,7.73,1.79);
turned(skin,[[-26,4.81,4.64],[-21,5.09,5.82],[-16,6.28,6.4],[-12,6.34,6.62]],14);
end('sleeve');
begin();
ball(skin,0,0,0,4.87,4.68,4.69);
turned(skin,[[-23,3.24,3.48],[-15,4.08,4.63],[-7,5.22,5.38],[0,4.83,4.62]],14);
for(let i=0;i<5;i++)band([gilt,gold,wine,red,gilt][i],-21+i*1.38,4.71,4.97,1.25,12);
ball(skin,0,0,-25.61,2.62,4.08,5.22);
for(let i=0;i<4;i++){
 const y=(i-1.5)*1.82;
 cord(skin,[[0,y,-27],[0,y,-30.54],[1,y,-32.58+abs(y)*.58],[1.72,y,-33.69+abs(y)*.6]],[1.15,1.06,.92,.66],6)
}
ball(skin,1.01,3.76,-25.43,1.67,1.74,3.82);
end('arm');
// Water pot and the supporting arm share a frame so the hand cups the vessel.
begin();
const cx=32,cy=8.5;
turned((i,j)=>[brass,brass,0xda8117,gold,gold,gilt,gold,brass,brass,gold,brass,gilt,gold,brass,umber,ink][j],
 [[-16,7],[-14.2,10],[-11.7,13.39],[-7,16.82],[-2,18.01],[2,18.1],[7,16.4],[11,12.3],[13,7.61],[16,6.64],[18,7.6],[19,9.72],[20.5,9.8],[21,8.56],[19,6.54],[16,6]].map(([z,r])=>[z,r,r,cx,cy]),28);
for(const z of [4.85,6.6])band(brass,z,17.73-(z-4.85)*.41,17.73-(z-4.85)*.41,.97,28,cx,cy);
for(let i=0;i<16;i++)ball(brass,cx+18.13*C(i*T/16),cy+18.13*S(i*T/16),.2,.63,.66,.91,6,3);
const elbow=[38,-9,4],wrist=[47,17,-8];
ball(skin,...elbow,4.95,4.86,5.16);
cord(skin,[elbow,[45,-7,1.6],[50,-2,-1],[52,5,-3.1],[50,11,-6],wrist],[4.87,5.73,5.54,5.18,4.26,3.45],14);
for(let i=0;i<4;i++){
 const a=.161+i*.085;
 cord(i%2?gold:red,seq(13,j=>{const b=j*T/12;return [cx+(19.18+4.48*C(b))*C(a),cy+(19.18+4.48*C(b))*S(a),-5.99-i*.85+4.56*S(b)]}),.86,6)
}
ball(skin,45.18,19.44,-8.63,4.88,5.41,3.35);
for(let i=0;i<4;i++)cord(skin,[[46,20,-11+i*1.56],[42,22,-11+i*1.57],[39,23,-11+i*1.82],[35,23.5,-11+i*1.92]],[1.41,1.24,1.08,.87],6);
cord(skin,[[47,17,-8],[47,19,-4],[45,21,-2]],[1.92,1.56,1.2],7);
end('vessel');

window.carrierParts=function(phase=0,moving=false,time=0){
 const out=[],put=(name,matrix,id=name)=>{out.push({...parts[name],id,matrix});return matrix};
 const q=(phase%T+T)%T,w=max(0,min(1,+moving)),s=w*C(q),b=w*S(q),breath=S(2.17*time),
       x=3.67+2.15*b+.62*S(time),h=82-w*(1.08+1.22*C(2*q-.45)),
       hips=put('waist',mat(x,0,h,0,.045+.024*b,-.051+.07*s)),
       base=put('choli',mat(x,0,h+.21*breath,-.047-.041*w,-.189-.026*b+.014*breath,.093-.089*s)),
       glance=.19*S(time*.68)+.08*S(1.03*time);
 put('knot',chain(base,.1,1.36,62,-.029+.023*S(time*1.3)+.022*b,.158+.031*s,glance+.06*s-.085));
 put('drape',chain(base,-13.37,-14,41,-.162-.142*w+.059*S(3*time),.044*S(time*2.01),-.1*b));
 const spread=.016+.147*s*s+.036*w;
 const skirt=chain(hips,0,.07,0,.019*b,-.005*b,-.046*s);
 for(const d of [-1,1]){
   const f=put('folds'+d,new Float32Array(skirt));
   for(let i=0;i<3;i++){ f[8+i]-=d*spread*f[4+i];f[12+i]+=.08*d*spread*f[4+i] }
 }
 const middle=put('gusset',skirt);
 for(let i=4;i<7;i++)middle[i]*=spread;
 const arm=put('sleeve',chain(base,-18.52,.51,40,-.31+.493*s,.481+.041*b,.087),'sleeveL');
 put('arm',chain(arm,0,0,-26,.59+.129*s+.062*breath,-.228,-.21));
 // Fixed distances from shoulder to elbow and from elbow to the cradled vessel.
 put('sleeve',chain(base,18.62,0,40,-.36+.039*b,-.847));
 put('vessel',chain(base,.16,-.21,19-.53*b,.057+.018*b,.095,.03*s));
 for(const d of [-1,1]){
   const t=(q/PI+(d>0?0:1))%2,u=t<1?t:t-1,f=t<1?t:1-u+.292*S(T*u),
         lift=t<1?0:w*S(PI*u),pitch=w*(.11*max(0,1-5*f)-.31*max(0,5*f-4))-.26*lift,
         ax=d*(11.61-2.32*w),ay=(1-w)*d*3.8+w*(26-52*f),
         az=6+9*lift+max(0,-14.56*S(pitch),4.18*S(pitch));
   put('ankle',mat(ax,ay,az,-.32*lift+.235*d*s-.09*b*d,-.038*d),'ankle'+d);
   const foot=put('foot',mat(ax,ay,az,pitch,0,-.084*d),'foot'+d);
   if(d<0)for(let j=0;j<3;j++)foot[j]*=-1
 }
 return out
};
})();
