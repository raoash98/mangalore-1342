/* Mangalore 1342 • Courier. Pigment-coloured articulated meshes with a two-link leg solve.
   Model dimensions below are in cm. Exported positions and transforms are always metres. */
(function(){
'use strict';
window.portSculptor=function(){
const {cos:C,sin:S,atan2,acos,hypot,PI}=Math,T=2*PI;
const ink=0x2b1718,hair=0x251820,lip=0x802426,skin=0xac5936,brown=0x823b29,sun=0xcd7746,
      shade=0x572921,ivory=0xffefc6,paper=0xfff5d4,buff=0xdbac62,ochre=0xab6a34,
      gold=0xffbe3d,gilt=0xffe28a,brass=0xc17928,blue=0x235690,navy=0x132746,
      teal=0x5d9cac,red=0xc13622,wine=0x801e24,flame=0xf4622d;
const v=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
      sub=(a,b)=>v(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
      cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
      norm=a=>mul(a,1/(hypot(...a)||1)),mix=(a,b,f)=>v(a,sub(b,a),f);
const hex=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];
const parts={};
let pos,nor,col,ix;
function begin(){pos=[];nor=[];col=[];ix=[]}
function end(id){
  parts[id]={id,positions:Float32Array.from(pos,x=>x*.01),normals:new Float32Array(nor),
    colours:new Float32Array(col),indices:new Uint32Array(ix)};
}
function vertex(p,n,t){
  const i=pos.length/3;
  pos.push(...p);nor.push(...n);col.push(...(Array.isArray(t)?t:hex(t)));return i
}
function poly(points,t){
  const n=norm(cross(sub(points[1],points[0]),sub(points[2],points[0]))),i=pos.length/3;
  for(const p of points)vertex(p,n,t);
  for(let j=2;j<points.length;j++)ix.push(i,i+j-1,i+j)
}
function grid(t,rings,loop=true){
  const n=rings[0].length,base=pos.length/3;
  for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){
    const a=rings[j],h=sub(a[loop?(i+1)%n:Math.min(n-1,i+1)],a[loop?(i+n-1)%n:Math.max(0,i-1)]),
          z=sub(rings[Math.min(j+1,rings.length-1)][i],rings[Math.max(j-1,0)][i]);
    vertex(a[i],norm(cross(h,z)),typeof t==='function'?t(i,j):t);
    if(j&&((i<n-1)||loop)){
      const k=base+n*j+i,l=base+n*j+(i+1)%n;
      ix.push(k-n,l-n,k,l-n,l,k)
    }
  }
}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function turned(t,profile,n=12,warp=null,caps=true){
  const rings=profile.map(([z,rx,ry,x=0,y=0],j)=>seq(n,i=>{
    const a=T*i/n,p=[x+rx*C(a),y+ry*S(a),z];
    return warp?warp(p,a,j):p
  }));
  grid(t,rings);if(caps){
    poly(rings[0].slice().reverse(),typeof t==='function'?t(0,0):t);
    poly(rings[rings.length-1],typeof t==='function'?t(0,rings.length-1):t)
  }
}
function ball(t,x,y,z,a,b,d,n=9,m=5){
  const base=pos.length/3;
  for(let j=1;j<m;j++){
    const q=j*PI/m;
    for(let i=0;i<n;i++){
      const A=i*T/n,l=C(A)*S(q),h=S(A)*S(q),k=-C(q);
      vertex([x+a*l,y+b*h,z+d*k],norm([l/a,h/b,k/d]),t);
      if(j>1){
        const u=base+n*(j-1),o=u+i,p=u+(i+1)%n;
        ix.push(o-n,p-n,o,p-n,p,o)
      }
    }
  }
  const low=vertex([x,y,z-d],[0,0,-1],t),high=vertex([x,y,z+d],[0,0,1],t);
  for(let i=0;i<n;i++){
    const a=base+n*(m-2),j=(i+1)%n;
    ix.push(low,base+j,base+i,high,a+i,a+j)
  }
}
function cord(t,points,width,n=5,closed=false){
  let b=[0,0,1],K=points.length;
  const rings=points.map((p,j)=>{
    const z=norm(sub(points[closed?(j+1)%K:Math.min(K-1,j+1)],points[closed?(j+K-1)%K:Math.max(j-1,0)]));
    if(j===0&&Math.abs(z[2])>.85)b=[0,1,0];
    const a=norm(cross(b,z));b=norm(cross(z,a));
    const r=Array.isArray(width)?width[j]:width;
    return seq(n,i=>v(v(p,a,r*C(i*T/n)),b,r*S(i*T/n)))
  });
  if(closed)rings.push(rings[0]);grid(t,rings)
}
function band(t,z,rx,ry,H,n=12,x=0,y=0){
  turned(t,[[z-H/2,rx*.956,ry*.956,x,y],[z-H*.32,rx,ry,x,y],[z+H*.32,rx,ry,x,y],[z+H/2,rx*.956,ry*.956,x,y]],n,null,false)
}
function gem(x,y,z,rad,t=red){
  ball(brass,x,y,z,rad,rad*.57,rad,8,4);
  ball(gilt,x,y+Math.sign(y)*rad*.24,z,rad*.89,rad*.45,rad*.9,8,4);
  ball(t,x,y+Math.sign(y)*rad*.58,z,rad*.54,rad*.29,rad*.56,8,4)
}
// Column-major right-handed transforms. All arrays supplied to the game remain immutable.
function mat(x,y,z,a=0,b=0,h=0){
  const u=S(a),v=C(a),p=S(b),q=C(b),l=S(h),m=C(h);
  return new Float32Array([m*q,l*q,-p,0,m*p*u-l*v,l*p*u+m*v,q*u,0,m*p*v+l*u,l*p*v-m*u,q*v,0,x*.01,y*.01,z*.01,1])
}
function chain(A,x,y,z,a,b,h){
  const B=mat(x,y,z,a,b,h);
  for(let i=0;i<16;i+=4){
    const X=B[i],Y=B[i+1],Z=B[i+2];
    for(let j=0;j<3;j++)B[i+j]=A[j]*X+A[j+4]*Y+A[j+8]*Z+(i===12?A[j+12]:0)
  }
  return B
}
// The cheeks, brow, nasal bridge and jaw share one continuous skin surface.
// A second sculpt has a wider nose, narrower jaw and a softer, younger mouth.
function makeFace(boat){
  const tan=boat?0x92452a:skin,deep=boat?0x723224:brown,glow=boat?0xb55d38:sun;
  const shape=[
    [-10.8,1.66,7.25,4.16],[-10.34,2.93,8.62,2.6],[-9.64,4.11,9.05,.8],
    [-8.75,5.28,9.01,-1.54],[-7.88,boat?5.87:6.24,8.83,-3.77],
    [-6.85,boat?6.31:6.77,9.16,-5.71],[-5.98,boat?6.5:6.96,9.47,-7.47],
    [-5,boat?6.74:7.08,9.55,-8.52],[-4,7.18,9.54,-9.15],[-3.61,7.25,9.51,-9.37],
    [-3.24,7.35,9.54,-9.49],[-2.88,7.48,9.55,-9.62],[-2.68,7.51,9.56,-9.69],[-2.46,7.54,9.56,-9.75],[-2.24,7.59,9.55,-9.82],
    [-1.88,7.68,9.52,-9.9],[-1.03,7.82,9.48,-10.1],[-.35,7.87,9.38,-10.22],
    [.49,7.85,9.15,-10.35],[1.15,7.82,9.12,-10.4],[1.94,7.8,9.45,-10.4],
    [2.67,7.89,9.68,-10.38],[3.48,8.01,9.6,-10.28],[4.57,8.12,9.47,-10.02],
    [7.93,8.13,8.89,-9.54],[10.8,6.33,6.33,-7.9],[12.41,3.17,2.57,-4.37]
  ];
  const bell=(x,w)=>Math.exp(-(x*x)/(w*w));
  function skinY(x,z,section){
    if(!section){
      const i=Math.max(1,shape.findIndex(row=>row[0]>=z));
      const a=shape[i-1],b=shape[i];section=a.map((x,k)=>x+(b[k]-x)*(z-a[0])/(b[0]-a[0]));
    }
    const [,width,front,back]=section,u=Math.abs(x),h=Math.max(0,1-(x/width)**2);
    const bridge=bell(x,boat?1.19:1.07)*(1.1*bell(z+.75,2.38)+(boat?1.69:1.97)*bell(z+2.51,1.06));
    const wing=.99*bell(u-1.27,.63)*bell(z+3,.68);
    const cheek=.62*bell(u-4.13,2.26)*bell(z+1.48,1.56);
    const brow=.46*bell(u-3.36,2.64)*bell(z-2.48,1.01)-.31*bell(u-3.17,1.98)*bell(z-.89,1.02);
    return (front+back)/2+(front-back)/2*h**.354+bridge+wing+cheek+brow
  }
  const paint=(x,z,offset=0)=>[x,skinY(x,z)+offset,z];
  begin();
  grid((i,j)=>{
    const x=shape[j][1]*C(i*T/64),z=shape[j][0];
    if(i>32)return tan;
    const shade=.46*bell(Math.abs(x)-3.16,2.13)*bell(z-1.36,.81)
      +.65*bell(x,2.29)*bell(z+3.42,.42)+.32*bell(x,2.6)*bell(z+7.6,.62);
    const light=.35*bell(Math.abs(x)-4.29,1.63)*bell(z+1.35,1.11)+.37*bell(x,.83)*bell(z+1,2.74);
    return mix(mix(hex(tan),hex(deep),shade),hex(glow),light)
  },shape.map(row=>seq(64,i=>{
    const a=i*T/64,[z,r,f,b]=row,x=r*C(a);
    return [x,i<=32?skinY(x,z,row):(f+b)/2+(f-b)/2*S(a),z]
  })));
  ball(tan,0,5.64,-10.14,2.57,2.47,.81,12,5);
  // Cropped hair at the temple falls to the nape behind the ears.
  grid(hair,seq(7,j=>seq(30,i=>{
    const a=T*i/30,f=j/6,q=Math.max(0,S(a));
    const bottom=-6.29+3.81*C(a)**2+9.28*Math.min(1,2.52*q)+.47*S(9*a);
    const tuck=1-.22*Math.max(0,1-5.3*f);
    return [tuck*(8.23+.31*S(f*PI))*C(a),-1.1+tuck*(9.73+.42*S(f*PI))*S(a),bottom+(9-bottom)*f]
  })));
  for(const d of [-1,1]){
    const ear=boat?7.91:8.11;
    cord(hair,[[7.54*d,2.33,-.86],[7.68*d,2.38,1.07],[7.86*d,2.66,3.44],[7.18*d,3.51,6.33]],[.13,.49,.74,1.14],8);
    for(let i=0;i<5;i++)ball(hair,d*(7.26-.81*i),-1.71-i*1.53,-2.14-.57*i,1.18,1.57,1.69+.27*S(i),7,4);
    ball(tan,ear*d,-.13,-.67,1.36,1.19,3.02,11,7);
    ball(deep,(ear+.56)*d,.46,-.52,.66,.79,1.81,9,6);
    cord(tan,seq(13,i=>{const a=-1.29+i*.386;return [d*(ear+.35+.72*C(a)),.79+.2*C(a),-.56+2.01*S(a)]}),.244);
    ball(gold,ear*d,.32,-3.27,.72,.68,.76,8,5);
    if(!boat) ball(red,ear*d,.94,-3.22,.42,.34,.41,7,4);
    const loop=boat?1.63:2.13;
    cord(gold,seq(21,i=>[d*(ear+.28+.84*C(i*T/21)),loop*.65*C(i*T/21),-3.44-loop+loop*S(i*T/21)]),boat?.208:.288,6,true);
    if(!boat)ball(gilt,(ear+.28)*d,0,-7.69,.65,.64,.79,8,4);
    // Tapered brow and a shallow crease over the upper lid.
    const brow=seq(12,i=>{
      const u=i/11;
      return paint(d*(1.26+4.65*u),2.18+.61*S(PI*u)-(boat?.32:.51)*u**3+.12*d*u,.094)
    });
    cord(hair,brow,[.13,.24,.28,.299,.31,.28,.24,.213,.17,.13,.09,.031],6);
    cord(deep,seq(10,i=>{const u=i/9;return paint(d*(1.74+3.17*u),1.16+.61*S(PI*u)+.077*u,.087)}),.064);
    cord(shade,seq(7,i=>{const u=i/6;return paint(d*(.58+.94*u),-3.27+.15*S(PI*u),.074)}),[.032,.084,.117,.124,.107,.068,.031]);
    cord(hair,seq(14,i=>{
      const u=i/13,x=d*(.15+(boat?2.58:3.34)*u);
      return paint(x,-4.48-.63*S(u*1.57)+.43*u**5,.21)
    }),seq(14,i=>{const t=i/13;return (boat?.19:.34)*(.45+S(PI*t))*(1-t**3)+.04}),7)
  }
  if(!boat){
    // A bank of dark curls at the nape, silhouetted against the head cloth.
    for(let j=0;j<=10;j++){
      const a=PI*(1.014+.097*j);
      const x=7.49*C(a),y=9.37*S(a)-.42,z=-3.22+4.55*S(a)+.68*S(j*1.79);
      ball(hair,x,y,z,1.68,1.63,2.31,8,6);
      cord(0x603125,seq(10,k=>[x+1.26*C(k*.42),y-1.09,z+1.59*S(k*.42)]),.106,4);
    }
    for(const d of [-1,1]){
     // Brush-like tip to the moustache and a stronger swept kohl stroke.
     cord(hair,seq(21,i=>{const u=i/20;return paint(d*(.12+4.53*u),-4.63-.72*S(u*2.41)+1.27*u**5,.29)}),
       seq(21,i=>.053+.47*(1-(i/20)**2)*(.4+S(.44+i*.15))),6);
     cord(hair,seq(9,i=>paint(d*(4.51+i*.143),1.16+.099*i,.197)),[.12,.202,.181,.166,.137,.103,.076,.058,.019],6);
    }
  }
  // Bow of the lip, a slightly uneven smile, and the warm lower lip.
  const mouth=(u,d)=>paint(2.43*u,-5.87+.34*u*u+.113*u+d*(1-u*u),.09+.27*(1-u*u)*(1-Math.abs(d)));
  grid((i,j)=>[deep,boat?0xa2503d:0xb55540,0x63261f,0x84372c,deep][j],[-.54,-.29,.01,.22,.42].map(w=>seq(23,i=>mouth(1-i/11,w))),false);
  cord(0x51251f,seq(19,i=>mouth(i/9-1,.005)),.066);
  if(!boat)ball(red,...paint(0,3.66,.039),.33,.18,.78,9,5);
  end('face');
  begin();
  for(const d of [-1,1]){
    const centre=boat?3.27:3.19;
    function eye(u,q,off=0){
      const x=d*(centre+(boat?1.47:1.905)*u),z=.85+.159*u+q*(boat?1:1.32);
      return paint(x,z,.125+.23*(1-u*u)+off)
    }
    const lid=(u,top)=>(top?.526:-.391)*(1-u*u)*(1-.131*u);
    grid(0xffdfae,seq(5,j=>seq(23,i=>{
      const u=d*(1-i/11);
      return eye(u,lid(u,false)+(lid(u,true)-lid(u,false))*j/4)
    })),false);
    // Iris is clipped by both lid edges.
    grid((i,j)=>i===0||i===14||j===0?ink:j<3?0x512a1c:hair,seq(7,j=>seq(15,i=>{
      const a=d*(1-i/7),u=.447*a-.037,h=.66*Math.sqrt(1-a*a);
      const z0=Math.max(lid(u,false),.059-h),z1=Math.min(lid(u,true),.059+h);
      return eye(u,z0+(z1-z0)*j/6,.042)
    })),false);
    ball(ivory,...eye(-.12*d,.19,.089),.093,.049,.093,7,4);
    for(const top of [false,true])cord(top?ink:shade,seq(17,i=>{
      const u=i/8-1;return eye(u,lid(u,top),.068)
    }),seq(17,i=>(top?.182:.088)*(.32+.68*S(PI*i/16))));
  }
  end('eyes')
}
function blink(neck,t,boat=false){
  const elapsed=t+(boat?2.73:0)+.39*S(t*.84);
  const dist=Math.abs(elapsed%(boat?4.73:3.93)-2.15);
  const close=Math.max(0,1-dist/.119)**.68,m=new Float32Array(neck);
  for(let j=0;j<3;j++){
    m[12+j]+=.0058*close*m[8+j];
    m[8+j]*=1-.92*close
  }
  return m
}
return {C,S,atan2,acos,hypot,PI,T,ink,hair,lip,skin,brown,sun,shade,ivory,paper,buff,ochre,gold,gilt,brass,blue,navy,teal,red,wine,flame,v,sub,mul,cross,norm,mix,hex,parts,begin,end,vertex,poly,grid,seq,turned,ball,cord,band,gem,mat,chain,makeFace,blink};
};
const {C,S,atan2,acos,hypot,PI,T,ink,hair,lip,skin,brown,sun,shade,ivory,paper,buff,ochre,gold,gilt,brass,blue,navy,teal,red,wine,flame,v,sub,mul,cross,norm,mix,hex,parts,begin,end,vertex,poly,grid,seq,turned,ball,cord,band,gem,mat,chain,makeFace,blink}=window.portSculptor();
makeFace(false);
// The turban cloth crosses its own folds, with a madder strip and an indigo stone
begin();
turned(ivory,[[4.72,9.63,10.38,0,-.35],[8,11.54,12.42,0,-.55],[12.04,11.98,12.67,0,-.59],[15.92,10.26,11.44,0,-.5],[18.64,6.35,7.12],[19.18,2.58,3.18]],20);
for(const [z,tilt,w,t,rx,ry] of [[6.94,-.077,2.84,buff,11.48,12.16],[8.08,.144,3.55,ivory,11.99,12.56],[10.18,-.216,3.18,buff,12.34,12.84],[11.28,-.206,3.18,paper,12.61,13.14],[12.37,.196,3.64,red,12.93,13.47],[11.83,.196,.48,gold,13.14,13.65],[13.22,.194,.59,flame,13.08,13.58],[14.83,-.16,2.73,ivory,11.49,11.95],[15.71,-.15,.59,ochre,11.54,12.03]]){
  turned(t,[[z-w*.48,rx*.935,ry*.935],[z-w*.322,rx,ry],[z+w*.311,rx,ry],[z+w*.5,rx*.923,ry*.923]],20,(p,a)=>[p[0],p[1]-.54,p[2]+p[0]*tilt+.31*S(2*a+.41)],false)
}
gem(-1.5,12.77,11.64,2.77,blue);
ball(red,-5.51,-11.7,10.4,4.12,3.26,4.2,10,6);
gem(-5.51,-14.22,10.51,2.75);
end('turban');
// Torso, collar and a double necklace
begin();
const chest=[[-3,15.34,11.72],[5,15.63,11.12],[12,15.31,10.98],[19,15.06,11.19],[23,16.09,11.48],[29,18.72,12.17],[34,20.64,13.38],[39,21.27,13.46],[43,21.91,12.72],[46,20.44,11.76],[48,18.88,10.38],[50,14.31,9.28],[52,9.76,8.06],[54,7.18,7.17],[62,6.83,6.91]];
turned((i,j)=>i>=11&&i<18&&j>=4&&j<=9?0xb45e37:skin,chest,32);
// Two drawn planes give the back a shape through the turn of the shoulders.
for(const sign of [-1,1]){
 const stroke=[ [17,41],[14,37],[11,35],[9,33],[8,32] ];
 const curve=stroke.map(([x,z])=>{
  const [,rx,ry]=chestRad(z);
  return [x*sign,-ry*Math.sqrt(1-(x/rx)**2)-.091,z];
 });
 cord(0x853b28,curve,[.052,.24,.31,.26,.039]);
}

for(const [z,a,b] of [[51.24,9.46,8.36],[52.38,8.61,8.13],[53.43,7.63,7.31]])band(gold,z,a,b,.952,18);
function necklace(u){
  const x=11.9*u,z=34.48+14.94*u*u,[,a,b]=chestRad(z);
  return [x,(b+.93)*Math.sqrt(Math.max(.05,1-(x/(a+.68))**2))+.24,z]
}
cord(gold,seq(25,i=>necklace(i/12-1)),.468,5);
for(let i=0;i<11;i++)ball(gilt,...necklace(i/5-1),.78,.63,.724,6,4);
gem(.15,13.88,33.41,2.51,red);
// Draped indigo braid passes continuously over one shoulder, front and back
function chestRad(z){for(let i=1;i<chest.length;i++){
  if(z<=chest[i][0])return mix(chest[i-1],chest[i],(z-chest[i-1][0])/(chest[i][0]-chest[i-1][0]))
}return chest.at(-1)}
const bridges=[];
for(const sign of [-1,1]){
  const coords=[-1,-.87,-.67,-.59,-.46,.46,.59,.67,.87,1],
        colours=[navy,blue,gold,blue,0x1a4778,0x153863,blue,gold,navy,navy];
  const web=seq(20,i=>{
    const f=i/19,z=4.91+f*44.21,
          [,a,b]=chestRad(z),cx=(-a+4.47)*(1-f)+10.82*f;
    return coords.map(s=>{
      const xx=cx+(6.43+1.24*S(f*PI))*s-1.57*S(PI*f);
      return [xx,sign*(1.06+.51*C(s*7+f*2)+b*Math.sqrt(Math.max(0,1-(xx/(a+.79))**2))),z]
    })
  });
  bridges.push(web.at(-1));
  grid(i=>colours[sign<0?i:9-i],sign<0?web:web.map(row=>row.slice().reverse()),false);
  if(sign>0){
    const arc=seq(8,k=>bridges[0].map((p,i)=>{
      const q=mix(p,bridges[1][i],k/7);q[2]+=(4.24-1.62*coords[i])*S(k*PI/7);return q
    }));
    grid(i=>colours[i],arc,false)
  }
}

end('body');
// Indigo waist and gathered cloth. The overlap lifts independently of the legs.
begin();
turned(ivory,[[-8,16.91,10.88],[-3,18.71,12.3],[1,17.82,12.17],[6,15.62,11.37]],26,(p,a,j)=>[p[0],p[1],p[2]+(3-j)*.69*S(3*a)]);
band(blue,6.93,16.63,11.89,10.18,22);
for(const z of [2.58,10.92])band(gold,z,16.82,12.16,1.14,22);
for(let k=0;k<16;k++){
  const a=T*k/16;
  ball(gilt,16.67*C(a),12.01*S(a),6.64,.974,.91,.924,5,3)
}
gem(0,12.62,6.74,3.54);
end('belt');
begin();
ball(wine,-15.51,-6.02,0,7.61,5.57,8.85,14,8);
ball(red,-15.85,-6.52,3.11,8.02,5.37,6.52,12,6);
cord(gold,seq(20,i=>[-15.88+8.11*C(T*i/20),-6.47+5.79*S(T*i/20),2.23-1.47*S(T*i/20)**2]),.45,5,true);
gem(-16,-11.71,.83,1.74);
ball(gilt,-16,-8.28,-8.47,1.03,1.41,1.596,7,4);
end('purse');
for(const d of [-1,1]){
  const side=d>0?'R':'L';
  begin();
  // A tuck at the inner knee lifts the selvedge. The striped edge and
  // linen share a surface so the border follows the folds through a stride.
  turned(skin,[[-45.2,4.7,4.98],[-41,5.84,6.19],[-34,6.47,6.71],[-25,7.18,7.65]],12);
  const hem=[[-42,7.31,7.91,buff],[-41.24,8.32,8.93,ivory],[-40.38,8.83,9.34,brass],
   [-40,8.96,9.46,red],[-37.65,9.43,9.91,red],[-37.14,9.56,10.12,gold],
   [-36.62,9.68,10.31,ivory],[-36.09,9.76,10.38,ivory],[-35.7,9.81,10.4,red],
   [-35.25,9.87,10.43,ivory],[-31,10.29,10.86,ivory],[-23,10.71,11.64,ivory],
   [-13,10.56,11.77,ivory],[-5,10,11.62,ivory],[1.86,9.11,10.12,ivory],[6.71,5.36,6.6,buff]];
  const crease=(a,z)=>S(5*a-d*(.177*z+.0015*z*z)+.42*S(3*a));
  const drape=(p,a)=>{
    const v=Math.min(1,Math.max(0,-p[2]/39)),b=.61*crease(a,p[2]);
    return [p[0]+b*C(a),p[1]+b*S(a),p[2]+v*(2.2-5.64*C(a)*d+1.71*S(a)-.82*C(2*a))]
  };
  turned((i,j)=>mul(hex(hem[j][3]),.944+.056*crease(i*T/24,hem[j][0])),hem.map(r=>r.slice(0,3)),24,drape);
  // Painted creases taper into the raised cloth on the outside of each leg.
  for(let n=0;n<2;n++){
    const strokes=seq(15,i=>{
      const t=i/14,a=(d<0?PI:0)+d*(-1.08+.26*n+(1.92-.24*n)*t),
        z=-29.78+12.3*n+(13.57-3.5*n)*t*t;
      let j=1;while(hem[j][0]<z)j++;
      const l=hem[j-1],h=hem[j],u=(z-l[0])/(h[0]-l[0]),
        x=.22+l[1]+u*(h[1]-l[1]),y=.22+l[2]+u*(h[2]-l[2]),
        p=drape([x*C(a),y*S(a),z],a);
      return [p,[p[0],p[1],p[2]+.85*S(PI*t)]]
    });
    grid(n?0xb27b48:0x8a4d24,strokes,false);
  }
  end('thigh'+side);
  begin();
  turned(skin,[[-41.1,3.11,3.09],[-35.17,3.08,3.01],[-29.72,3.37,3.82],[-17.02,5.26,5.72,0,-.59],[-11.3,5.63,5.84,0,-.44],[-5,5.32,5.71],[.6,5.81,6.17],[3.52,4.69,4.72]],13);
  band(brass,-35.16,3.61,3.52,2.42);
  band(gilt,-34.48,3.88,3.71,.94);
  end('shin'+side);
  begin();
  ball(skin,0,.9,-.99,3.59,5.48,4.93,10,6);
  turned(skin,[[-6.03,4.077,8.61,0,4.26],[-4.67,4.62,9.43,0,4.7],[-2.1,4.39,8.51,0,4],[-.32,3.63,6.81,0,3],[1.56,3.01,3.07,0,0]],12);
  for(let j=0;j<5;j++){
    ball(skin,d*(j*1.72-3.25),13.12-.117*j*j,-4.59,1.21-.062*j,2.49-.131*j,1.41,7,4)
  }
  end('foot'+side);
  begin();
  ball(skin,0,0,-.51,6.3,6.53,6.3,11,6);
  turned(skin,[[-25.66,4.04,3.78],[-20.48,4.13,4.27],[-11.75,5.14,5.29],[-5.64,5.54,5.58],[-.74,6.33,6.51],[1.33,5.94,5.91]],12);
  band(brass,-9.81,5.94,6.06,3.68);band(gold,-9.62,6.04,6.17,2.36);
  ball(gilt,5.81*d,0,-9.61,1.56,2.51,2.51,8,4);ball(red,7.09*d,0,-9.61,.84,1.21,1.23,7,4);
  end('upper'+side);
  begin();
  ball(skin,0,0,0,4.51,4.32,4.57,10,6);
  turned(skin,[[-24.39,2.51,2.64],[-18.48,2.83,3.19],[-8.81,4.26,4.29],[-4.73,4.42,4.64],[.48,4.41,4.29]],12);
  band(gold,-22.38,3.47,3.51,1.51);
  band(wine,-20.79,3.59,3.72,1.43);band(gilt,-19.28,3.61,3.82,1.21);
  ball(skin,0,.29,-27.18,2.83,3.74,5.02,10,6);
  for(let j=0;j<4;j++){
    const f=(j-1.5)*1.49;
    cord(skin,[[.03,f,-28.72],[0,f,-31.21],[-.92*d,f,-33.22+.54*Math.abs(f)],[-2.17*d,f,-33.94+.596*Math.abs(f)]],[1.14,1.07,.932,.646],6);
    ball(skin,-2.19*d,f,-33.94+.596*Math.abs(f),.739,.711,.78,6,4)
  }
  ball(skin,-1.87*d,2.79,-27.22,1.33,1.39,3.32,7,5);
  end('fore'+side)
}
function pennant(id,f,base,trim,fringe){
  begin();
  const X=[-1,-.939,-.812,-.745,-.638,0,.638,.745,.812,.939,1];
  const rows=[0,.16,.31,.45,.57,.69,.76,.78,.82,.84,.9,.92,.97,1];
  const paint=(i,j)=>{
    if(j===7||j===11)return gilt;
    if(j===8||j===10)return trim;
    if(i===2||i===8)return gold;
    if(i===0||i===10)return trim;
    return i===3||i===7?trim:base
  };
  grid(paint,rows.map(t=>X.map(s=>f(s,t))),false);
  if(fringe)for(let i=0;i<8;i++){
    const p=f(i/3.5-1,1);
    cord(i%2?gold:base,[p,v(p,[.23*S(i),-1,-1.72+.43*C(i)])],.19,4)
  }
  end(id)
}
pennant('headTie',(s,t)=>[-t*10.27+s*(2.03+4.2*t)+1.4*S(6*t),-t*19.25+1.07*s,-17.7*t+2.45*S(6*t)+s*1.72],red,wine,true);
pennant('tieFold',(s,t)=>[t*3.94+s*(2.56+1.78*t),-t*13.62+s,-13.4*t+2.96*S(5*t)-s*1.27],flame,red,false);
// A broad lap turns from the outer knee into the opposite side of the belt.
// The fine umber pinches converge at the tuck, like ink on cream paper.
for(const side of [-1,1]){
  begin();
  const rows=[[1,brass],[.981,ivory],[.965,ivory],[.953,red],[.904,red],
    [.893,gold],[.872,ivory],[.861,red],[.847,ivory],[.73,ivory],[.681,ivory],
    [.657,0x834622],[.649,0x75411c],[.631,ivory],[.48,ivory],[.38,ivory],
    [.361,0x9d5c32],[.351,ivory],[.24,ivory],[.11,ivory],[0,ivory]];
  const surface=rows.map(([u],j)=>seq(24,i=>{
    const t=i/23,a=PI*(1.212*t-.184),
      drop=side<0?47.4:43.7,
      z=.82-u*drop*(1-Math.pow(t,1.36)),
      k=Math.min(1,Math.max(0,-z/13)),
      f=(j===11||j===16?-.39:j===10||j===15?.61:0)*S(PI*t),
      x=-C(a)*(17.01+3.86*k+f-1.84*u*u*(side<0?1:0)),y=S(a)*(12.21+2.95*k+f)+1.11*k;
    return [-side*x,side*y,z]
  }));
  grid((i,j)=>rows[j][1],surface,false);
  end(side<0?'backPleat':'frontPleat')
}
pennant('beltTie',(s,t)=>[-10.08*t+s*(2.1+2.61*t),-8.68*t+s*1.41+2.34*S(6*t),-24.3*t+1.42*s],blue,navy,true);
// One phase unit is one step. Hold a planted foot stationary over 58 cm
// walking or 130 cm running, then fold the leg and sweep the heel through.
// Each knot gives time, forward position and velocity, sole clearance, pitch.
const walkArc=[[1,-29,-58,0,-.52],[1.14,-31,27,4.3,-.75],[1.44,-7,115,7.6,-.46],
  [1.72,22,71,4.4,.01],[1.89,31,0,1.9,.20],[2,29,-58,0,.16]];
const runArc=[[.51,-41.3,-130,0,-.91],[.72,-55,0,15,-1.19],[1,-39,87,31,-1.37],
  [1.26,-10,130,24,-1.11],[1.55,25,97,14,-.47],[1.8,36.5,0,9.9,.06],[2,25,-130,0,.09]];
const lerp=(a,b,u)=>a+(b-a)*u,clamp=u=>Math.min(1,Math.max(0,u));
function ease(u){u=clamp(u);return u*u*(3-2*u)}
function ankle(t,arc){
  if(t<=arc[0][0]){
    const walk=arc===walkArc;
    return walk?[29-58*t,0,.16*ease(1-5*t)-.52*ease((t-.67)/.33)]
               :[25-130*t,0,.09*ease(1-8*t)-.91*ease((t-.22)/.29)]
  }
  let j=1;while(t>arc[j][0])j++;
  const a=arc[j-1],b=arc[j],h=b[0]-a[0],u=(t-a[0])/h,e=ease(u);
  return [lerp(a[1],b[1],e)+u*(1-u)*h*((1-u)*a[2]-u*b[2]),
          lerp(a[3],b[3],e),lerp(a[4],b[4],e)]
}
// The lowest vertex changes from heel to toe as the foot rolls.
// Shape the painted contours in the local frame of each bone. The pivots
// stay in place so that the knees still bend and the feet meet the slope.
function form(name,shape){
 const {positions:p}=parts[name];
 for(let i=0;i<p.length;i+=3){
  const v=shape(p[i]*100,p[i+1]*100,p[i+2]*100);
  for(let j=0;j<3;j++)p[i+j]=v[j]/100
 }
}
for(const id of ['face','eyes'])form(id,(x,y,z)=>[1.255*x,1.198*y,1.214*z]);
form('turban',(x,y,z)=>[1.148*x,1.137*y,1.064*z+1.28+.094*x]);
for(const id of ['belt','frontPleat','backPleat'])form(id,(x,y,z)=>[1.104*x,1.137*y,z]);
for(const d of ['L','R']){
 const side=d==='R'?1:-1;
 const bell=(z,w)=>Math.exp(-z*z/(w*w));
 form('thigh'+d,(x,y,z)=>[x*1.117+side*.37,y*1.126,z]);
 form('shin'+d,(x,y,z)=>{
  const calf=bell(z+14,9.1),k=1.183+.073*calf;
  return [x*k-side*.64*calf,y*k-.88*calf,z]
 });
 form('foot'+d,(x,y,z)=>[x*1.177,y*1.083,z]);
 form('upper'+d,(x,y,z)=>{
  const bicep=bell(z+13.49,4.69),deltoid=bell(z+2.48,5.1);
  const k=1.157+.073*bicep+.042*deltoid;
  return [x*k+side*.39*deltoid,y*k+1.07*bicep-.54*deltoid,z]
 });
 form('fore'+d,(x,y,z)=>{
  const arm=bell(z+7.12,6.63),k=1.194+.07*arm;
  return [x*k+side*.42*arm,y*k+.48*arm,z]
 });
}
const sole=parts.footL.positions;
function ground(pitch){
  const s=-100*S(pitch),c=-100*C(pitch);
  let z=0;
  for(let i=1;i<sole.length;i+=3)z=Math.max(z,s*sole[i]+c*sole[i+1]);
  return z
}
window.courierParts=function(phase=0,moving=false,time=0,reach=0,run=0){
  const out=[];
  function add(id,matrix){out.push({...parts[id],matrix});return matrix}
  const w=clamp(+moving),g=clamp(run),sprint=w*g,q=((phase%T)+T)%T,r=clamp(reach),
        stride=w*C(q),weight=w*S(q+.69*g),wind=S(time*3.47)+(.62*w+.46*sprint)*S(2*q-.51),
        rest=1-w,breath=S(2.37*time),lean=.064*w+.179*sprint,
        H=lerp(86.52,lerp(84.12-2.47*C(2*q-.28),82-5.48*C(2*q-1.46),g),w)-2.49*r,
        dx=(2.38-.85*g)*weight-rest*(4.2+.45*S(time*1.27)),twist=(.101+.145*g)*w*C(q-.12),
        hips=add('belt',mat(dx,0,H,0,-.04*weight+.061*rest,(.079+.069*g)*stride+.081*rest)),
        chest=add('body',mat(dx,0,H+.29*breath,-lean-.141*r-.008*breath+.023*sprint*S(2*q),.024*weight-rest*(.042+.012*S(time*1.89)),-twist-.079*r-.073*rest)),
        neck=chain(chest,0,2.74,66.8,.68*lean+.068*r+.011*S(time*1.83),-.018*weight+.025*rest,.72*twist+.041*S(1.37*time)-.342*rest);
  add('face',neck);add('eyes',blink(neck,time));add('turban',neck);
  add('headTie',chain(neck,-6.21,-13.91,11.79,-.19*w-.43*sprint+.086*wind,.13+.09*wind,.16*wind));
  add('tieFold',chain(neck,-5.55,-13.91,11.79,-.17*w-.31*sprint+.091*S(time*3.47+.81)+.065*w*S(2*q-1.31),.014*wind,.08*wind));
  add('purse',chain(hips,0,0,0,.055*weight,.02*stride,-.061*stride));
  add('beltTie',chain(hips,-9.72,-9.42,8.11,-.17-.18*w-.59*sprint+.112*wind,.071*wind,.093*wind));
  for(const d of [-1,1]){
    const suffix=d>0?'R':'L',t=(q/PI+(d>0?0:1))%2,
          walk=ankle(t,walkArc),rush=g?ankle(t,runArc):walk,
          py=d*(stride*(.7+.59*g)+.76*rest),px=d*8.84+dx,pz=H+d*(.35*weight-.55*rest),
          pitch=w*lerp(walk[2],rush[2],g),
          ax=d*lerp(d>0?14.35:12.9,8.84-2.24*g,w),ay=lerp(d>0?11.8:-6.2,lerp(walk[0],rush[0],g),w),
          bx=ax-px,by=ay-py,
          az=Math.max(ground(pitch)+w*lerp(walk[1],rush[1],g),pz-Math.sqrt(81.96**2-bx*bx-by*by)),
          bz=pz-az,L=hypot(bx,bz),D=hypot(L,by),
          a=atan2(by,L)+acos(Math.min(1,D/82)),b=-atan2(bx,bz);
    // Both links share the same lateral plane and meet exactly at the knee.
    const A=add('thigh'+suffix,mat(px,py,pz,a,b));
    add('shin'+suffix,chain(A,0,0,-41,2*(atan2(by,L)-a)));
    add('foot'+suffix,mat(ax,ay,az,pitch,0,-(.104-.06*sprint+rest*(d>0?.186:.037))*d));
    // Each tucked corner follows its own thigh. Shorten the projection
    // of the free lap as the two knees pull the cloth apart.
    const angle=d>0 ? .298*rest+.105*w+.87*a*w-.05*r : -.012*rest-.069*w+.64*Math.min(a,.55)*w;
    const flap=add(d>0?'frontPleat':'backPleat',chain(hips,0,0,1.42,angle,.036*weight*d));
    for(let i=0;i<3;i++){
      flap[i]*=1-.072*w;
      flap[4+i]*=1-.063*sprint;
      flap[8+i]*=1-.103*sprint;
    }
    const swing=d*w*C(q+.20*g),
          upper=add('upper'+suffix,chain(chest,19.92*d,.21,43.49-.29*d*rest,
            -.211-(.476+.319*g)*swing-rest*(.041*breath-.19*d+.068)+r*(d>0?1.354:-.115),
            -(.205+.024*breath+.053*sprint+rest*(d<0?.137:.062))*d,-.067*d));
    add('fore'+suffix,chain(upper,0,0,-24.54,.532+.785*sprint-(.174+.113*g)*swing+.092*r+rest*(.14*d+.159+.042*S(time*1.97)),(.154+.13*rest)*d-.055*r,-(.184-.07*sprint+.105*rest)*d))
  }
  return out;
};
})();
