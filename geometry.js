'use strict';
function unpackTerrain(meta,raw,sink){
 const max=new Uint8Array(raw);
 if(max.byteLength!==meta.bytes)throw new Error("Scene data is incomplete");
 for (const m of meta.meshes) {
  const b=new Uint8Array(m.vcount*16),j=new Uint8Array(m.count*4);
  let off=m.offset;
  for(let k=0;k<16;k++)for(let i=k;i<b.length;i+=16)b[i]=max[off++];
  for(let k=0;k<4;k++)for(let i=k;i<j.length;i+=4)j[i]=max[off++];
  const ix=new Uint32Array(j.buffer);
  let sum=0;
  for(let i=0;i<ix.length;i++){
   sum=(sum+ix[i])>>>0;
   if(sum>=m.vcount)throw Error("Invalid geometry in "+m.id);ix[i]=sum;
  }
  const instances=m.instances.map(ins=>{
    const mat=new Float32Array(ins.slice(1)),q=m.mn.map((n,i)=>n+m.size[i]*.5);
    const center=[0,1,2].map(i=>mat[i+12]+mat[i]*q[0]+mat[i+4]*q[1]+mat[i+8]*q[2]);
    const r=.5*Math.hypot(...m.size)*Math.max(...[0,4,8].map(j=>Math.hypot(mat[j],mat[j+1],mat[j+2])));
    return {action:ins[0],mat,center,r}
  })
  sink(m,b,ix,instances);
 }
}
function cameraAxes(yaw,pitch,mirror=false){
 const s=Math.sin(yaw),c=Math.cos(yaw),p=Math.sin(pitch),r=Math.cos(pitch),z=mirror?-1:1
 return new Float32Array([c,-s,0,-p*s,-p*c,r*z,s*r,c*r,p*z]);
}
function inFrame(eye,axes,scale,instance) {
 const [x,y,z]=instance.center,dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],r=instance.r+.29
 const depth=dx*axes[6]+dy*axes[7]+dz*axes[8];
 return depth+r>.02&&Math.abs(dx*axes[0]+dy*axes[1]+dz*axes[2]) < scale[0]*depth+r*(1+scale[0]) &&
 Math.abs(dx*axes[3]+dy*axes[4]+dz*axes[5]) < scale[1]*depth+r*(1+scale[1]);
}
if(typeof module!=='undefined')module.exports={cameraAxes,unpackTerrain,inFrame}
