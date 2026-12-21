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
turned(skin,[[-10.1,1.9,2.7,0,5],[-9.5,3.6,4.3,0,3.85],[-8,5.2,6.5,0,2.1],
 [-6,6.22,7.53,0,1.35],[-4,6.94,8.13,0,.72],[-2,7.72,8.65,0,.49],[0,7.7,8.8,0,.29],
 [1.7,7.67,9.31],[4,7.71,9.19],[7,7.32,8.85],[10,5.8,7],[11,3,5]],28,
 ([x,y,z],a)=>[x,y+.42*max(0,S(a))**4*C(1.4*z)*Math.exp(-.08*(z+6)**2),z]);
turned(skin,[[-3.65,.62,1.02,0,9],[-3,1.13,1.72,0,9.7],[-2.46,.83,1.94,0,9.65],[.7,.54,.88,0,8.94],[2,.67,.59,0,8.9]],12);
ball(hair,0,-3.45,3.2,8.55,8.34,10.23,18,10);
ball(hair,0,-12,-1.98,7.35,7.21,7.67,16,9);
grid(hair,row(10,t=>seq(36,i=>{
 const a=i*T/36,h=-1.23+1.34*max(0,S(a))**1.4-.096*C(8*a),r=h+(1.567-h)*t;
 return [8.61*C(r)*C(a),-1.51+11.56*C(r)*S(a),5.67+7.61*S(r)]
})));
ball(red,0,9.45,2.95,.54,.38,.63);
ball(gilt,1.39,10.3,-3.09,.4,.46,.4);
for(const d of [-1,1]){
 const eye=(u,k=0)=>{const x=1.61+3.96*u,z=.18+.45*u+k*S(PI*u)**.85;return [d*x,.61+8.83*sqrt(1-(x/7.7)**2),z]};
 grid(ivory,[-.5,0,.6].map(k=>row(12,u=>eye(u,k))),false);
 const [x,y,z]=eye(.39);
 ball(ink,x,y+.06,z,.52,.41,.63,8,5);
 ball(gilt,x,y+.45,z+.22,.12,.12,.13,5,3);
 cord(ink,row(11,u=>eye(u,.6)),row(11,u=>.042+.164*S(PI*u)),5);
 cord(ink,row(11,u=>{const [x,y,z]=eye(u);return [x*1.09,y-.1,z+1.32+.54*S(PI*u)]}),row(11,u=>.06+.2*(1-u**3)),5);
 ball(skin,d*7.69,.03,-1.98,1.25,1.61,2.48);
 ball(gilt,d*8.13,.6,-4.03,1.08,1.16,1.2);
 turned(gold,[[-7.2,1.77,1.75,d*8.3,.41],[-5.56,1.17,1.23,d*8.24,.47],[-5,.44,.41,d*8.18,.49]],9);
 ball(gilt,d*8.3,.41,-7.61,.65,.65,.69,6,4);
 cord(hair,[[d*7.72,2,-1.3],[d*7.92,2.16,1],[d*7.51,3.5,4],[d*5.24,4.29,8]],[.17,.62,1.11,1.81],7);
 for(let i=0;i<7;i++){
   const a=i*.416-.98,x=d*7.69*C(a),y=-11.5-1.62*S(a),z=-1.37+7.81*S(a);
   for(let j=0;j<5;j++)ball(ivory,x,y+1.02*C(j*T/5),z+1.04*S(j*T/5),.95,.85,.91,6,4);
   ball(gold,x+d*.47,y,z,.87,.87,.8,6,3)
 }
}
for(const d of [-1,1])cord(d<0?0xcb4732:0x8d1b20,row(11,u=>[(u-.5)*4.62,8.6+.71*S(PI*u),-5.62+(.27*d-.21)*S(PI*u)]),row(11,u=>.045+.29*S(PI*u)),6);
end('knot');

begin();
turned((i,j)=>j>=8?skin:j===0?yellow:red,
 [[0,15,12],[8,13,10],[15,12.6,10.1],[22,13.3,10.82],[30,16.56,13.11],[35,16.93,13.2],
 [40,17.4,11],[44,14.61,9.3],[47,10.65,7],[49,5.24,5.16],[59,4.54,5.14]],24);
// The sari crosses the chest and folds over the left shoulder.
const border=(i,j)=>[wine,red,gilt,ochre,yellow,saffron,yellow,yellow,saffron,yellow,ochre,gilt,red,wine][i];
const widths=[-1,-.93,-.84,-.76,-.66,-.46,-.22,0,.2,.46,.66,.76,.84,1];
grid(border,[[0,9,5,7],[8,8,7,8.74],[16,6,8.8,10.72],[24,2,9.6,13.46],
 [31,-2,9,14.09],[37,-6,8,12.46],[42,-9,7,8.6],[46,-10,6.4,5.54],
 [48,-11,6.4,0],[46,-11,6.4,-6.8],[41,-11,6.77,-11.65]].map(([z,x,r,y])=>widths.map(s=>{
 const X=x+s*r;
 return [X,y*(1-.55*(X/18)**2)+.54*C(s*10),z-s*min(6,max(0,(44-z)*.34))]
})),false);
cord(gold,row(19,u=>[9.5*C(u*PI),5+8*S(u*PI),46-7.3*S(u*PI)]),.51,6);
ball(gilt,0,13.28,38.2,1.65,.69,1.86);
end('choli');
begin();
const levels=[0,.13,.31,.51,.66,.8,.84,.89,.94,.97,1];
grid((i,j)=>[null,null,null,null,null,red,gilt,red,red,gilt,wine][j]||border(i,j),levels.map(t=>widths.map(s=>[
 s*(6.46+3.91*t)+5*t,-5.97*t-8*t*t+S(9*s+t*3)+1.54*S(9*t),-57*t+s*3.7*t
])),false);
for(let i=0;i<9;i++)cord(i%2?gold:red,[[i*2.26-4,-13,-57+i*.76-3],[i*2.33-4,-14,-60+i*.76-3]],.32,4);
end('drape');
begin();
const weave=([x,y,z],a)=>{const k=.99+.034*C(12*a+.039*z);return [x*k,y*k,z+.71*S(7*a)]};
band(red,8.1,15.06,12.03,3.28,24);
band(gilt,9.1,15.21,12.17,.95,24);
end('waist');
// The lower wrap opens in the sagittal plane as the feet separate.
const hem=[[-72,21.5,18.6],[-70,21.4,18.65],[-69,21.4,18.69],[-65,21,18.41],[-64,21,18.42],[-62,20.9,18.3],[-55,20,17.49],[-45,18.9,16.29],[-34,18.6,15.55],[-24,18.12,14.3],[-12,19.9,15.2],[0,18,13.5],[8,14.8,11.9]];
const trim=[wine,gilt,red,red,gilt,ochre];
for(const d of [-1,1]){
  begin();
  grid((i,j)=>trim[j]||[ochre,saffron,yellow,yellow][i%4],hem.map(([z,r,b])=>row(25,u=>{
    const a=PI*(u+(d<0?1:0));
    return weave([r*C(a),b*S(a),z],a)
  })),false);
  if(d===1)grid((i,j)=>trim[j]||border(i,j),hem.map(([z,r,b])=>widths.map(s=>[s*8+z*.059,b+1+1.08*C(s*13)-s*s*1.6,z-.72+s])).map(r=>r.reverse()),false);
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
turned(skin,[[0,3.03,3.36],[7,3.42,4.13],[16,4.54,4.98],[22,4.74,5.09]],10);
band(gilt,4.21,3.79,4.36,1.54);end('ankle');
begin();
turned(skin,[[-6,3.56,8,0,4],[-4.5,4.1,9.47,0,4.6],[-2.63,4,8.68,0,3.56],[.25,3.11,5.15,0,.81],[3.1,3.1,3.63]],14);
for(let j=0;j<5;j++)ball(skin,1.59*j-3.11,13.34-1.64*(j/4)**2,-4.43,1.14-j*.06,2.26-j*.16,1.47-.08*j,7,4);
end('foot');
begin();
ball(red,0,0,-.65,5.41,5.58,5.06,12,6);
turned(red,[[-13,5.15,5.3],[-6,5.51,5.65],[0,5.45,5.55]],12);
band(gilt,-12.12,5.54,5.64,1.73);
turned(skin,[[-26,3.48,3.46],[-20,3.79,4.25],[-12,4.89,4.91]],12);
end('sleeve');
begin();
ball(skin,0,0,0,3.53,3.49,3.58);
turned(skin,[[-23,2.37,2.44],[-15,2.88,3.14],[-7,3.61,3.68],[0,3.45,3.43]],12);
for(let i=0;i<5;i++)band([gilt,gold,wine,red,gilt][i],-21+i*1.18,3.44,3.57,1.05,10);
ball(skin,0,0,-25.61,1.97,3.49,4.43);
for(let i=0;i<4;i++){
 const y=(i-1.5)*1.43;
 cord(skin,[[0,y,-27],[0,y,-30.54],[1,y,-32.58+abs(y)*.58],[1.72,y,-33.69+abs(y)*.6]],[.93,.85,.74,.49],6)
}
ball(skin,1.01,2.97,-25.43,1.36,1.43,3.09);
end('arm');
// Water pot and the supporting arm share a frame so the hand cups the vessel.
begin();
const cx=29,cy=8;
turned((i,j)=>[brass,brass,0xda8117,gold,gold,gilt,gold,brass,brass,gold,brass,gilt,gold,brass,umber,ink][j],
 [[-13,6],[-12,8],[-10,10.73],[-6,13.17],[-2,14.18],[2,14.23],[6,13],[9,10],[11,6.41],[13,5.71],[15,6.1],[16,7.7],[17,7.87],[17.4,6.56],[16,5.21],[13,4.75]].map(([z,r])=>[z,r,r,cx,cy]),24);
for(const z of [4.32,5.52])band(brass,z,13.91-(z-4.32)*.42,13.91-(z-4.32)*.42,.72,24,cx,cy);
for(let i=0;i<16;i++)ball(brass,cx+14.17*C(i*T/16),cy+14.17*S(i*T/16),.2,.39,.39,.62,5,3);
const elbow=[36,-9,3],wrist=[40,14,-7];
ball(skin,...elbow,3.79,3.61,3.77);
cord(skin,[elbow,[42,-4,1],[45,3,-2],[44,10,-5],wrist],[3.61,4.14,3.88,3.18,2.58],12);
for(let i=0;i<4;i++){
 const a=.3+i*.083;
 cord(i%2?gold:red,seq(13,j=>{const b=j*T/12;return [29+(15.55+3.45*C(b))*C(a),8+(15.55+3.45*C(b))*S(a),-3.74-i*.8+3.44*S(b)]}),.65,5)
}
ball(skin,39.2,17,-7,3.63,4.51,2.11);
for(let i=0;i<4;i++)cord(skin,[[40,17,-9+i*1.28],[37,19,-9+i*1.28],[34,20,-9+i*1.45],[31,20,-9+i*1.66]],[1.07,.94,.87,.64],6);
cord(skin,[[41,14,-7],[42,16,-4],[41,18,-2]],[1.4,1.16,.82],7);
end('vessel');

window.carrierParts=function(phase=0,moving=false,time=0){
 const out=[],put=(name,matrix,id=name)=>{out.push({...parts[name],id,matrix});return matrix};
 const q=(phase%T+T)%T,w=max(0,min(1,+moving)),s=w*C(q),b=w*S(q),breath=S(2.17*time),
       x=1.65*b+.41*S(time),h=84-w*(1.16+1.37*C(2*q-.45)),
       hips=put('waist',mat(x,0,h,0,.024*b,.07*s)),
       base=put('choli',mat(x,0,h+.21*breath,-.026*w,-.045-.018*b,-.078*s)),
       glance=.19*S(time*.68)+.08*S(1.03*time);
 put('knot',chain(base,0,.3,61,-.067+.023*S(time*1.3)+.022*b,.038+.021*s,glance+.06*s));
 put('drape',chain(base,-11,-11.65,41,-.09*w+.037*S(3*time),.045*S(time*2.01),-.1*b));
 const spread=.014+.201*s*s+.034*w;
 const skirt=chain(hips,0,.07,0,.019*b,-.005*b,-.046*s);
 for(const d of [-1,1]){
   const f=put('folds'+d,new Float32Array(skirt));
   for(let i=0;i<3;i++){ f[8+i]-=d*spread*f[4+i];f[12+i]+=.08*d*spread*f[4+i] }
 }
 const middle=put('gusset',skirt);
 for(let i=4;i<7;i++)middle[i]*=spread;
 const arm=put('sleeve',chain(base,-16,0,40,-.15+.414*s,.151,.067),'sleeveL');
 put('arm',chain(arm,0,0,-26,.36+.129*s+.05*breath,-.112,-.075));
 // Fixed distances from shoulder to elbow and from elbow to the cradled vessel.
 put('sleeve',chain(base,16,0,40,-.374+.039*b,-.726));
 put('vessel',chain(base,-3.2,0,20-.63*b,.017*b,.036,.03*s));
 for(const d of [-1,1]){
   const t=(q/PI+(d>0?0:1))%2,u=t<1?t:t-1,f=t<1?t:1-u+.292*S(T*u),
         lift=t<1?0:w*S(PI*u),pitch=w*(.11*max(0,1-5*f)-.31*max(0,5*f-4))-.26*lift,
         ax=d*(9.55-2.31*w),ay=(1-w)*d*3.8+w*(26-52*f),
         az=6+9*lift+max(0,-14.56*S(pitch),4.18*S(pitch));
   put('ankle',mat(ax,ay,az,-.32*lift+.235*d*s-.09*b*d,-.038*d),'ankle'+d);
   const foot=put('foot',mat(ax,ay,az,pitch,0,-.084*d),'foot'+d);
   if(d<0)for(let j=0;j<3;j++)foot[j]*=-1
 }
 return out
};
})();
