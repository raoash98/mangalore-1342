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
return {C,S,atan2,acos,hypot,PI,T,ink,hair,lip,skin,brown,sun,shade,ivory,paper,buff,ochre,gold,gilt,brass,blue,navy,teal,red,wine,flame,v,sub,mul,cross,norm,mix,hex,parts,begin,end,vertex,poly,grid,seq,turned,ball,cord,band,gem,mat,chain};
};
const {C,S,atan2,acos,hypot,PI,T,ink,hair,lip,skin,brown,sun,shade,ivory,paper,buff,ochre,gold,gilt,brass,blue,navy,teal,red,wine,flame,v,sub,mul,cross,norm,mix,hex,parts,begin,end,vertex,poly,grid,seq,turned,ball,cord,band,gem,mat,chain}=window.portSculptor();
// Face, hairline, nose and jewellery. The eyes lie on a curved painted panel.
begin();
turned(skin,[[-10.1,3.7,4.5,0,2.8],[-8.1,6.2,6.7,0,1.7],[-4.1,8.1,8.6,0,1.3],[.55,8.65,9.5,0,.45],[5.2,8.9,9.75,0,-.23],[9.9,7.3,8.5,0,-1.1],[12.5,2.9,4.9,0,-1.7]],20);
ball(hair,0,-4.3,1.69,9.03,6.89,10.31,14,8);
ball(hair,0,-9.7,-2.6,5,4.28,5.58,10,6);
for(let d of [-1,1]){
  // Black rim, ivory sclera, black iris, catchlight
  function panel(t,size,offset){
    const a=seq(10,i=>{
      const ang=T*i/10,w=size*3.28*C(ang),h=size*1.71*S(ang);
      const x=4.34+w;
      return [d*x,.42+9.54*Math.sqrt(1-(x/8.8)**2)+offset,1.1+h+.067*w]
    });
    for(let k=0;k<10;k++){
      const f=[[d*4.34,8.82+offset,1.11],a[k],a[(k+1)%10]];
      poly(d===-1?f:f.reverse(),t)
    }
  }
  panel(hair,1.105,.12);panel(paper,.847,.39);
  ball(hair,d*4.4,9.13,1.11,1.23,.669,1.43,10,6);
  ball(ivory,d*4.17,9.76,1.67,.296,.24,.317,6,4);
  cord(hair,[[d*1.1,9.72,3.77],[d*3.2,9.42,4.43],[d*5.34,8.34,4.51],[d*7.47,5.99,3.84]],[.32,.59,.55,.171]);
  cord(ink,[[d*7,6.84,1.78],[d*8.08,4.68,2.42]],[.43,.09]);
  ball(skin,8.39*d,-.3,-1.44,2.05,1.26,3.57,9,6);
  ball(brown,8.94*d,.42,-1,1.07,.69,2.15,8,5);
  ball(gold,9.17*d,.67,-3.52,1.61,1.59,1.56,8,5);
  ball(red,9.9*d,1.69,-3.48,.76,.78,.76,7,4);
  cord(gold,seq(15,i=>[d*(9.65+1.12*C(i*T/15)),2.11*C(i*T/15),-6.16+2.84*S(i*T/15)]),.43,5,true);
  ball(gilt,9.65*d,0,-9.05,.9,.86,1.04,8,4)
}
turned(sun,[[-3.65,1.51,1.4,0,9.94],[-2.69,1.43,2.661,0,10.97],[-1.89,1.24,2.28,0,10.39],[2.87,.74,.651,0,9.48]],8);
for(let d of [-1,1]){
  ball(brown,1.21*d,10.79,-3.22,.788,.75,.42,7,4);
  cord(hair,[[0,9.93,-4.4],[d*1.82,9.47,-4.7],[d*3.57,8.74,-5.01],[d*4.53,7.78,-4.56],[d*4.84,7.55,-3.93]],[.49,.81,.69,.4,.12],6)
}
ball(lip,0,8.93,-5.88,2.15,.8,.66,10,5);
cord(shade,[[-1.76,9.45,-5.76],[0,9.81,-5.69],[1.76,9.45,-5.76]],.18);
ball(red,0,9.64,4.7,.685,.373,1.29);
end('face');
// The turban cloth crosses its own folds, with a madder strip and an indigo stone
begin();
turned(ivory,[[4.72,9.63,10.38,0,-.35],[8,11.54,12.42,0,-.55],[12.04,11.98,12.67,0,-.59],[15.92,10.26,11.44,0,-.5],[18.64,6.35,7.12],[19.18,2.58,3.18]],20);
for(const [z,tilt,w,t,rx,ry] of [[6.94,-.077,2.84,buff,11.48,12.16],[8.08,.144,3.55,ivory,11.99,12.56],[10.18,-.216,3.18,buff,12.34,12.84],[11.28,-.206,3.18,paper,12.61,13.14],[12.37,.196,3.64,red,12.93,13.47],[11.83,.196,.48,gold,13.14,13.65],[13.22,.194,.59,flame,13.08,13.58],[14.83,-.16,2.73,ivory,11.49,11.95],[15.71,-.15,.59,ochre,11.54,12.03]]){
  turned(t,[[z-w*.48,rx*.935,ry*.935],[z-w*.322,rx,ry],[z+w*.311,rx,ry],[z+w*.5,rx*.923,ry*.923]],24,(p,a)=>[p[0],p[1]-.54,p[2]+p[0]*tilt+.31*S(2*a+.41)],false)
}
gem(-1.5,12.77,11.64,2.77,blue);
ball(red,-5.51,-11.7,10.4,4.12,3.26,4.2,10,6);
gem(-5.51,-14.22,10.51,2.75);
end('turban');
// Torso, collar and a double necklace
begin();
const chest=[[-3,12.72,10.34],[5,13.74,9.63],[13,12.46,8.97],[21,13.54,9.68],[29,16.28,10.44],[35,18.83,11.94],[41,20.07,12.44],[46,19.62,10.96],[49,15.24,9.72],[52,9.17,7.73],[54,6.24,6.5],[62,5.58,5.97]];
turned(skin,chest,20);
for(const [z,a,b] of [[51.24,9.46,8.36],[52.38,8.61,8.13],[53.43,7.63,7.31]])band(gold,z,a,b,.952,18);
function necklace(u){
  const x=11.9*u,z=34.48+14.94*u*u,[,a,b]=chestRad(z);
  return [x,(b+.93)*Math.sqrt(Math.max(.05,1-(x/(a+.68))**2))+.24,z]
}
cord(gold,seq(25,i=>necklace(i/12-1)),.468,5);
for(let i=0;i<11;i++)ball(gilt,...necklace(i/5-1),.78,.63,.724,6,4);
gem(.15,12.53,33.41,2.51,red);
// Draped indigo braid passes continuously over one shoulder, front and back
function chestRad(z){for(let i=1;i<chest.length;i++){
  if(z<=chest[i][0])return mix(chest[i-1],chest[i],(z-chest[i-1][0])/(chest[i][0]-chest[i-1][0]))
}return chest.at(-1)}
const bridges=[];
for(const sign of [-1,1]){
  const coords=[-1,-.87,-.67,-.59,-.46,.46,.59,.67,.87,1],
        colours=[navy,navy,gold,gilt,blue,blue,gilt,gold,navy,navy];
  const web=seq(29,i=>{
    const f=i/28,z=4.91+f*44.21,
          [,a,b]=chestRad(z),cx=(-a+4.47)*(1-f)+10.82*f;
    return coords.map(s=>{
      const xx=cx+4.38*s;
      return [xx,sign*(.728+b*Math.sqrt(Math.max(0,1-(xx/(a+.79))**2))),z]
    })
  });
  bridges.push(web.at(-1));
  grid(i=>colours[sign<0?i:9-i],sign<0?web:web.map(row=>row.slice().reverse()),false);
  if(sign>0){
    const arc=seq(11,k=>bridges[0].map((p,i)=>{
      const q=mix(p,bridges[1][i],k/10);q[2]+=(2.73-1.62*coords[i])*S(k*PI/10);return q
    }));
    grid(i=>colours[i],arc,false)
  }
}

end('body');
// Indigo waist and gathered cloth. The waist and the two drawers move independently.
begin();
turned(ivory,[[-8,16.91,10.88],[-3,18.71,12.3],[1,17.82,12.17],[6,15.62,11.37]],26,(p,a,j)=>[p[0],p[1],p[2]+(3-j)*.69*S(3*a)]);
band(blue,6.93,16.63,11.89,10.18,22);
for(const z of [2.58,10.92])band(gold,z,16.82,12.16,1.14,22);
for(let k=0;k<16;k++){
  const a=T*k/16;
  ball(gilt,16.67*C(a),12.01*S(a),6.64,.974,.91,.924,6,4)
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
  // Short-trouser silhouette of the tied cloth, with a fine corrugated hem
  const fold=(p,a,j)=>{
    const b=(.42+.58*S(10*a+.2*j))*(j<1?.22:1);
    return [p[0]+b*C(a),p[1]+b*S(a),p[2]+.79*C(a)]
  };
  turned((i,j)=>{
    const f=.915+.085*S(T*10*i/32+.2*j);
    return mul(hex(j>0?ivory:buff),f)
  },[[-44.04,6.66,6.91],[-41.69,8.12,8.71],[-36,8.76,9.46],[-27,8.61,10.54],[-18,9.88,11.55],[-9,10.16,11.51],[-3,9.95,11.32],[2.27,9.55,10.36],[6.72,5.26,6.62]],32,fold);
  for(const [z,h,a,b,t] of [[-42.85,1.08,8.41,9.25,gold],[-40.43,2.87,8.97,9.8,red],[-38.52,.62,9.26,10.03,brass],[-36.88,.69,9.34,10.19,buff]]){
    turned(t,[[z-h/2,a,b],[z+h/2,a+.17,b+.22]],26,(p,a)=>[p[0]+C(a)*.34,p[1]+S(a)*.34,p[2]+.82*C(a)],false)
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
    cord(skin,[[.03,f,-28.72],[0,f,-31.21],[-.92*d,f,-33.22+.54*Math.abs(f)],[-1.41*d,f,-34.27+.596*Math.abs(f)]],[1.14,1.07,.932,.646],6);
    ball(skin,-1.44*d,f,-34.27+.596*Math.abs(f),.739,.711,.78,6,4)
  }
  ball(skin,-1.87*d,2.79,-27.22,1.33,1.39,3.32,7,5);
  end('fore'+side)
}
function pennant(id,f,base,trim,fringe){
  begin();
  const X=[-1,-.939,-.812,-.745,-.638,-.53,0,.53,.638,.745,.812,.939,1];
  const rows=[0,.16,.31,.45,.57,.69,.76,.78,.82,.84,.9,.92,.97,1];
  const paint=(i,j)=>{
    if(j===7||j===11)return gilt;
    if(j===8||j===10)return trim;
    if(i===2||i===10)return gold;
    if(i===0||i===12)return trim;
    return i===3||i===9?trim:base
  };
  grid(paint,rows.map(t=>X.map(s=>f(s,t))),false);
  if(fringe)for(let i=0;i<8;i++){
    const p=f(i/3.5-1,1);
    cord(i%2?gold:base,[p,v(p,[.23*S(i),-1,-1.72+.43*C(i)])],.19,4)
  }
  end(id)
}
pennant('headTie',(s,t)=>[-t*7.71+s*(1.58+3.61*t)+1.4*S(6*t),-t*15.63+1.07*s,-17.7*t+2.45*S(6*t)+s*1.72],red,wine,true);
pennant('tieFold',(s,t)=>[t*3.94+s*(2.56+1.78*t),-t*13.62+s,-13.4*t+2.96*S(5*t)-s*1.27],flame,red,false);
pennant('frontPleat',(s,t)=>[1.42+s*(2.7+t*3.91),12.72+4.41*t+1.57*S(t*3.14)+.71*C(s*11),-28.44*t+.86*s],ivory,red,false);
pennant('beltTie',(s,t)=>[-10.08*t+s*(2.1+2.61*t),-8.68*t+s*1.41+2.34*S(6*t),-24.3*t+1.42*s],blue,navy,true);
window.courierParts=function(phase=0,moving=false,time=0,reach=0){
  const out=[];
  function add(id,matrix){out.push({...parts[id],matrix});return matrix}
  const w=moving?1:0,q=((phase%T)+T)%T,r=Math.max(0,Math.min(1,reach)),
        stride=w*C(q),weight=w*S(q),wind=S(time*3.47)+.62*w*S(2*q-.51),breath=S(2.37*time),
        H=87+w*(-1.77-2.75*C(2*q-.65))-2.49*r,dx=2.26*weight,
        hips=add('belt',mat(dx,0,H,0,.034*weight,.076*stride)),
        chest=add('body',mat(dx,0,H+.29*breath,-.071*w-.141*r-.008*breath,.026*weight,-.099*stride-.079*r)),
        neck=chain(chest,0,1.91,67.04,.023*w+.068*r+.011*S(time*1.83),-.012*weight,.047*stride+.055*S(1.88*time));
  add('face',neck);add('turban',neck);
  add('headTie',chain(neck,-5.51,-12.28,10.49,-.16*w+.066*wind,.13+.09*wind,.16*wind));
  add('tieFold',chain(neck,-4.51,-12.26,10.49,-.17*w+.087*S(time*3.47+.81),.014*wind,.08*wind));
  add('purse',chain(hips,0,0,0,.055*weight,.02*stride,-.061*stride));
  add('frontPleat',chain(hips,0,0,2.87,.254*Math.abs(stride)+.065*w-.05*r,.043*weight));
  add('beltTie',chain(hips,-9.72,-9.42,8.11,-.17-.18*w+.087*wind,.071*wind,.093*wind));
  for(const d of [-1,1]){
    const suffix=d>0?'R':'L',t=(q/PI+(d>0?0:1))%2,f=t<1?t:2-t,
          lift=t<1?0:Math.max(0,S((t-1)*PI)),
          py=d*stride*.62,px=d*8.84+dx,pz=H-.21*d*weight,
          pitch=w*(.119*Math.max(0,1-4*f)-.347*Math.max(0,4*f-3)-.41*lift),
          ax=d*(w?8.84:12.39),ay=w?29-58*f:d*4.4,
          az=6.03+w*14.3*lift+Math.max(0,-14.06*S(pitch),4.66*S(pitch)),
          bx=ax-px,by=ay-py,bz=pz-az,L=hypot(bx,bz),D=hypot(L,by),
          a=atan2(by,L)+acos(Math.max(-1,Math.min(1,D/82))),
          thigh=mat(px,py,pz,0,-atan2(bx,bz));
    // Bend about the projected lateral axis so foot contact is stable.
    const A=add('thigh'+suffix,chain(thigh,0,0,0,a));
    const kx=100*(A[12]-A[8]*.41),ky=100*(A[13]-A[9]*.41),kz=100*(A[14]-A[10]*.41);
    const shin=chain(mat(kx,ky,kz,0,-atan2(ax-kx,kz-az)),0,0,0,atan2(ay-ky,hypot(kz-az,ax-kx)));
    add('shin'+suffix,shin);
    add('foot'+suffix,mat(ax,ay,az,pitch,0,-.104*d));
    const upper=add('upper'+suffix,chain(chest,18.73*d,0,44.57,-.177-.52*stride*d-(w?0:.038*breath)+r*(d>0?1.354:-.115),-.161*d,-.021*d));
    add('fore'+suffix,chain(upper,0,0,-24.54,.516-.174*d*stride+.092*r,.128*d-.055*r,-.109*d))
  }
  return out;
};
})();
