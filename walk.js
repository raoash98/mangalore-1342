'use strict';
function makeWalk(samples){
 const bank=y=>samples[Math.max(0,Math.min(1200,Math.floor(40*y)))];
 const {sin,exp,min,max,ceil,abs}=Math;
 function ss(a,b,x){const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
 // Shore survey in local metres. Soften stones underfoot and round each stair edge.
 function floor(x,y){
  const d=x-bank(y);
  let h=.87*(1-exp(-d*.277))+.14*ss(1,4,d)+.044*sin(y*1.52)*sin(x*1.867)*ss(0,2,d)*(1-ss(3,6,d));
  h+=(1.01-h)*ss(4,6.35,d);
  if(x>=14.53&&x<21.48&&y>10.17&&y<18.2){
   if(x>=15.47)return 1.46;
   if(y>13.18&&y<15.18)h+=.163*ss(14.58,14.89,x)+.15*ss(14.86,15.17,x)+.15*ss(15.09,15.40,x)-.013*ss(15.39,15.47,x);
  }
  return h
 }
 // Keep doors, steps and the narrow run along the verandah open.
 const rects=[
  [14.97,10.01,15.66,13.28],[14.97,15.11,15.66,18.41],
  [14.99,9.95,21.69,10.57],[14.99,17.85,21.69,18.40],
  [21.02,10.03,21.69,18.31],[17.02,10.24,17.8,13.61],[17.02,14.76,17.8,18.13],
  [17.24,13.00,18.46,13.62],[17.24,14.76,18.46,15.36],
  [17.86,10.36,20.95,12.38],[19.70,12.36,21.35,13.44],
  [17.83,15.78,21.16,18.12],[19.29,15.03,21.23,16.35],
  [15.72,11.62,17.12,13.14],[15.77,16.04,16.97,17.85],
  [13.88,10.13,15.04,12.94],[13.56,16.85,15.26,18.27],
  [17.57,24.14,21.17,25.66],[22.17,24.14,25.83,25.66],
  [25.00,14.66,27.08,15.71],[25.20,17.26,27.63,18.19],[10.78,27.31,13.36,28.13],
  [19.64,2.1,28.78,4.24],[14.43,24.99,15.09,28.81],[21.66,17.35,22.90,18.64]
 ];
 const circles=[
  [7.58,10.88,.41],[9.44,19.38,.42],[8,4.52,.64],[13.4,19.39,.64],[14.91,20.23,1.11],[15.47,22.26,.74],
  [17.4,6.6,.9],[23.84,9.88,.61],[26.55,20.9,.54],[26.94,16.57,.58],[26.89,12.65,.62],[27.11,23.08,.76],
  [14,2.18,.59],[14.61,10.52,.56],[13.58,12.59,.79],[13.73,11.13,.51],[13.21,11.89,.52],
  [14.77,18.76,.48],[16.26,11.3,.64],[17,24.57,.51],[16.61,25.4,.66],[25.76,24.41,.57],[26.72,24.8,.54],
  [17.82,27.05,.33],[21.06,27.05,.33],[22.38,27.05,.33],[25.62,27.05,.33]
 ];
 function allowed(x,y){
  if(y<2.45||y>27.92||x<=bank(y)+.2||x>28.35)return false;
  for(const [l,b,r,t] of rects)if(x>l&&x<r&&y>b&&y<t)return false;
  for(const [a,b,r] of circles)if((x-a)**2+(y-b)**2<r*r)return false;
  return true
 }
 function move(p,dx,dy){
  const steps=max(1,ceil(max(abs(dx),abs(dy))/.042)),x=p[0],y=p[1];
  if(!Number.isFinite(steps))return 0;
  for(let k=0;k<steps;k++){
   const a=p[0]+dx/steps,b=p[1]+dy/steps;
   if(allowed(a,b)){p[0]=a;p[1]=b}
   else if(allowed(a,p[1]))p[0]=a;
   else if(allowed(p[0],b))p[1]=b;
  }
  return Math.hypot(p[0]-x,p[1]-y)
 }
 return {move,allowed,floor,bank}
}
if(typeof module!=='undefined')module.exports=makeWalk;

