// Perspective sample of an equirectangular Cycles render, used when WebGL is unavailable.
function project360(src,sw,sh,dst,w,h,yaw,pitch,fov){
 const f=2*Math.tan(fov*.5)/h,ang=sw/(2*Math.PI),c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 let offset=0
 for(let j=0;j<h;j++){
  const t=(h*.5-j-.5)*f,g=cp-sp*t,z=sp+cp*t
  for(let i=0;i<w;i++){
   const k=(i+.5-w*.5)*f,x=s*g+c*k,y=c*g-s*k;
   let u=sw*.5+ang*Math.atan2(x,y)-.5,v=sh*.5-ang*Math.atan2(z,Math.sqrt(x*x+y*y))-.5;
   u=(u+sw)%sw; v=Math.min(sh-1.001,Math.max(0,v));
   const a=u|0,b=v|0,U=u-a,V=v-b,lo=(a+b*sw)*4,hi=lo+(a===sw-1?4-4*sw:4),r=sw*4;
   for(let m=0;m<3;m++)dst[offset++]=((1-U)*((1-V)*src[lo+m]+V*src[lo+r+m])+U*((1-V)*src[hi+m]+V*src[hi+r+m])+.5)|0;
   dst[offset++]=255;
  }
 }
}
if(typeof module!=='undefined')module.exports=project360;

