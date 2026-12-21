'use strict';
// Static architecture only. Keep the actual holes between posts and through doors.
window.cameraProbe=function(){
 const batches=[];
 function add(m,v,ix,items){
  if(!/^(Shore store|Hip roof|Swing door|Market awning|Palm house|Jackwood |Sills |Lintel \| split beam|Racks |Garden \| wayside lamp)/.test(m.id))return;
  const raw=new Uint16Array(v.buffer,v.byteOffset,v.byteLength/2);
  for(const {mat:a} of items){
   const p=new Float32Array(m.vcount*3);
   for(let i=0,j=0;i<raw.length;i+=8,j+=3){
    const x=m.mn[0]+m.size[0]*raw[i]/65535,y=m.mn[1]+m.size[1]*raw[i+1]/65535,z=m.mn[2]+m.size[2]*raw[i+2]/65535;
    for(let k=0;k<3;k++)p[j+k]=a[k]*x+a[k+4]*y+a[k+8]*z+a[k+12];
   }
   // Consecutive faces generally share a beam, a panel, or a section of thatch.
   for(let start=0;start<ix.length;start+=96){
    const end=Math.min(start+96,ix.length);
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=start;i<end;i++){
     const j=ix[i]*3,x=p[j],y=p[j+1],z=p[j+2];
     x0=Math.min(x0,x);x1=Math.max(x1,x);
     y0=Math.min(y0,y);y1=Math.max(y1,y);
     z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
    batches.push({p,ix,start,end,x0,y0,z0,x1,y1,z1});
   }
  }
 }
 function clearance(x,y,z,dx,dy,dz){
  const length=Math.hypot(dx,dy,dz);
  if(!length)return 1;
  const pad=.17/length,ex=x+dx*(1+pad),ey=y+dy*(1+pad),ez=z+dz*(1+pad),
    x0=Math.min(x,ex),x1=Math.max(x,ex),y0=Math.min(y,ey),y1=Math.max(y,ey),z0=Math.min(z,ez),z1=Math.max(z,ez);
  let best=1+pad;
  for(const box of batches){
   if(box.x0>x1||box.x1<x0||box.y0>y1||box.y1<y0||box.z0>z1||box.z1<z0)continue;
   const {p,ix,start,end}=box;
   // Two-sided Möller–Trumbore in world space, without per-face allocations.
   for(let i=start;i<end;i+=3){
    const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2],
      ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],
      vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],
      hx=dy*vz-dz*vy,hy=dz*vx-dx*vz,hz=dx*vy-dy*vx,
      det=ux*hx+uy*hy+uz*hz;
    if(Math.abs(det)<1e-10)continue;
    const sx=x-p[a],sy=y-p[a+1],sz=z-p[a+2],u=(sx*hx+sy*hy+sz*hz)/det;
    if(u<0||u>1)continue;
    const qx=sy*uz-sz*uy,qy=sz*ux-sx*uz,qz=sx*uy-sy*ux,v=(dx*qx+dy*qy+dz*qz)/det;
    if(v<0||u+v>1)continue;
    const t=(vx*qx+vy*qy+vz*qz)/det;
    if(t>=0&&t<best)best=t;
   }
  }
  return best===1+pad?1:Math.max(0,best-pad);
 }
 return {add,clearance};
};
