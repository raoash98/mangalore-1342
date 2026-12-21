/* The Last Sail • bonnet macaque. Local origin on the bough under its feet. */
(()=>{
'use strict';
const {sin,cos,PI,hypot,sqrt,min,max,atan2}=Math;
const ink='#2b1422',brown='#72432f',fur='#a8683c',warm='#d3904d',pale='#ffe2a8',
      cheek='#efba7b',pink='#e57e57',hand='#61342e',shade='#754135';
const paths=new Map();
const lerp=(a,b,u)=>a+(b-a)*u,clamp=x=>max(0,min(1,x)),ease=x=>x*x*(3-2*x);
function mark(c,d,f,s=ink,w=1.4){
 let p=paths.get(d);
 if(!p){p=new Path2D(d);paths.set(d,p)}
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
function oval(c,x,y,rx,ry,f,s,w=1,a=0){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*PI);
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
window.sailCoconut=function(c,t=0){
 c.save();c.lineCap=c.lineJoin='round';c.rotate(t*3.85);
 const shell='M-5 -15Q5 -19 13 -10C17 -4 18 6 10 13Q5 17 -2 16Q-16 13 -16 1Q-17 -12 -5 -15Z';
 mark(c,shell,null,'#fff1c7',5.3);
 mark(c,shell,'#0d3730',ink,2.9);
 mark(c,'M-11 9Q-17 -6 -5 -14Q5 -18 10 -10C1 -13 -9 -5 -11 9Z','#b08a2d',null);
 mark(c,'M-7 12Q-3 -7 11 -8Q0 -3 0 14ZM5 13Q12 6 12 -5Q16 8 5 13Z','#49713b',null);
 mark(c,'M-14 4Q-11 -8 0 -13M-3 1Q2 -6 8 -6',null,'#ffd35f',1.25);
 mark(c,'M-15 1Q-4 2 11 -12L15 -6Q4 7 -13 9Z','#ec3514',ink,1.35);
 mark(c,'M-14 3Q-1 3 11 -10',null,'#ffac26',1.8);
 mark(c,'M-1 -2L4 -2L2 3L-3 3Z','#fff3b7',null);
 oval(c,-7,-8,2.4,1.42,pale,null,1,-.75);c.restore()
};
window.sailMonkey=function(c,t=0,action=0){
 const a=clamp(action),wind=ease(a),shot=clamp(4*(action-1)),cast=shot*shot*(1.64-.64*shot),
       after=clamp((action-1.25)/.75),rest=ease(after),load=wind*(1-cast),
       thrust=cast*(1-rest)+.24*sin(2*PI*after)*(1-after),idle=1-load-thrust;
 const hx=-19+14*load-7*thrust,hy=-61-3*load+10*thrust+.89*sin(t*2.93)*idle;
 const sx=hx+14,sy=hy+20;
 c.save();c.lineJoin=c.lineCap='round';
 const path=(...v)=>mark(c,...v),spot=(...v)=>oval(c,...v);
 function at(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
 // A broad curled tail with a tapered counter-swing as the arm goes up.
 at(20,-18,.11*sin(t*2.4)-.18*load+.22*thrust);
 path('M-7 8C28 20 49 2 46 -26C43 -50 21 -46 21 -30C21 -20 32 -15 34 -26C31 -19 25 -24 26 -30C27 -41 42 -38 41 -23C40 -3 21 10 2 -2Z',fur);
 path('M3 0C21 10 40 -1 41 -18',null,warm,1.6);
 c.restore();
 // The rear haunch and the free hand curl under the ledge.
 path('M15 -27C2 -35 -19 -32 -20 -21Q-22 -14 -12 -7L-22 -5Q-28 -3 -20 0H1L5 -11Z',brown);
 path('M-10 -46Q-24 -42 -27 -22L-31 -5Q-36 2 -28 3L-23 2L-22 -7Q-10 -27 1 -36Z',shade);
 path('M-32 -3Q-38 1 -33 5L-31 2Q-31 6 -28 6L-26 3Q-23 5 -22 2L-23 -4Q-26 -8 -32 -3Z',hand);
 // Rotate the trunk around planted hips instead of translating the entire pose.
 at(6,-15,.31*load-.16*thrust+.025*sin(t*2.9)*idle);
 path('M-6 -38C5 -38 14 -24 20 -14C25 1 17 12 3 12Q-11 12 -18 -1Q-26 -16 -21 -28Q-18 -35 -6 -38Z',fur);
 path('M-6 -36Q11 -32 18 -13L12 -17L15 -10Q3 -20 -6 -19Z',warm,null);
 path('M-19 -30Q-23 -14 -17 -11L-19 -13Q-19 -1 -8 5Q-3 7 2 1C-7 -8 2 -26 -19 -30Z',cheek,null);
 path('M-19 -26Q-21 -17 -16 -11Q-14 -18 -8 -14L-12 -26Z',pale,null);
 c.restore();
 path('M23 -26C17 -32 1 -32 -5 -25Q-10 -18 6 -8L-3 -6Q-10 -4 -5 0H15Q22 0 25 -8C29 -17 27 -23 23 -26Z',fur);
 path('M-3 -18C-10 -30 18 -30 22 -23Q9 -26 -3 -18Z',warm,null);
 path('M8 -9C12 -8 19 -9 20 -13M12 -18Q18 -21 24 -15',null,brown,1.13);
 path('M-5 -5Q-11 -2 -7 1Q0 3 8 0L15 -2L13 -6Q5 -7 -5 -5Z',hand);
 path('M-3 -4L-4 0M1 -4L-1 0M5 -4L4 -1',null,'#c37551',.99);
 // Bonnet, pale whiskers, pink muzzle and side-looking eye.
 at(hx,hy,-.17*load-.18*thrust+.047*sin(2.86*t));
 path('M-16 -5Q-19 -20 -4 -20L-7 -23Q0 -24 5 -20L4 -23Q19 -19 18 -7L21 0L17 -2Q21 8 12 14L13 19L8 17L5 21C1 19 -6 20 -13 14Q-21 8 -16 -5Z',fur);
 path('M-15 -8Q-14 -18 -3 -18Q-6 -19 -5 -20Q0 -20 6 -16Q14 -15 16 -7Q7 -13 1 -10Z',warm,null);
 path('M-14 -5Q-6 -12 6 -4Q9 -7 14 -6Q17 1 10 5L14 7L7 9L11 12Q6 15 1 15L3 19Q-7 19 -11 14Z',pale,null);
 spot(11,-1,6.9,7.8,brown,ink,1.1);spot(11,-1,4.9,5.52,pink);
 path('M13 -2Q10 -5 9 -1Q11 3 8 3',null,hand,1.18);
 path('M-17 -8Q-10 -14 1 -9C6 -6 4 -2 -.5 3Q3 12 -7 14Q-19 17 -21 10Q-24 4 -17 1Z','#e89a66',ink,1.2);
 path('M-19 2Q-14 -1 -11 2L-4 5Q-2 11 -9 13Q-22 17 -22 7Q-22 4 -19 2Z',pink,null);
 path('M-18 -8Q-11 -14 2 -10L8 -9Q4 -6 1 -6Q-10 -10 -18 -7Z',brown,null);
 path('M-16 -8Q-11 -6 -5 -9Q-8 -5 -16 -6Z',ink,null);
 const blink=clamp(1-Math.abs((t+.31)%3.72-.64)/.095);
 at(-10,-2,.14-.29*load);
 c.scale(1,1-.92*blink);
 path('M-6 0Q-4 -4 5 -2Q1 4 -6 0Z','#fff1c8',ink,1.08);
 spot(-2.5,-.54,2.14,2.42,ink);spot(-3,-1.37,.62,.72,pale);c.restore();
 spot(-18,3.29,2.25,1.21,hand);spot(-14.2,3.2,.81,.81,hand);
 path('M-20 8Q-12 12 -6 6Q-10 14 -20 8Z',ink,null);
 path('M-8 5Q-5 5 -5 8',null,brown,1.12);c.restore();
 // The lifted fruit follows a curved sweep around the head. At release
 // it is exactly (-61,-39). The hand continues beyond its last contact.
 const fruitX=lerp(-42,11,wind)-35*sin(PI*wind)-72*cast;
 const fruitY=lerp(-32,-102,wind)-6*sin(PI*wind)+63*cast*cast+.84*sin(t*3)*idle;
 const gripAngle=.49+.81*load+.31*thrust;
 const releaseGripX=-61+12*cos(.8),releaseGripY=-39+12*sin(.8);
 const wx=action<=1.25?fruitX+12*cos(gripAngle):lerp(releaseGripX,-17,rest)-6*sin(PI*after);
 const wy=action<=1.25?fruitY+12*sin(gripAngle):lerp(releaseGripY,-6,rest)+13*sin(PI*after);
 const dx=wx-sx,dy=wy-sy,len=hypot(dx,dy)||1,bend=sqrt(max(2,23*23-.25*len*len))*(1-2*load*load);
 const ex=sx+.5*dx+dy*bend/len,ey=sy+.5*dy-dx*bend/len;
 function limb(x,y,u,v,w,b,col){
  at(x,y,atan2(v-y,u-x));const l=hypot(v-y,u-x);
  c.beginPath();c.moveTo(0,-w);c.quadraticCurveTo(l*.5,-w,l,-b);
  c.arc(l,0,b,-PI/2,PI/2);c.quadraticCurveTo(l*.37,w+.4,0,w);c.arc(0,0,w,PI/2,1.5*PI);
  c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1.32;c.stroke();c.restore()
 }
 limb(sx,sy,ex,ey,7.9,5.67,fur);limb(ex,ey,wx,wy,5.78,3.83,warm);
 spot(ex,ey,5.36,5.45,warm);
 if(action<=1.25){
  at(fruitX,fruitY,.36*wind-.36*cast);window.sailCoconut(c,0);c.restore()
 }
 at(wx,wy,gripAngle+.41*rest);
 path('M6 -4Q3 -10 -1 -9L-6 -12Q-10 -12 -7 -8L-4 -5L-11 -8Q-15 -7 -12 -4L-6 0L-11 -1Q-15 0 -12 3L-5 6Q-7 9 -3 8Q7 7 6 -4Z',hand,ink,1.1);
 path('M-7 -8L-1 -3M-9 -4L-4 1M-9 1L-4 4',null,'#c47752',1.04);
 c.restore();c.restore()
};
})();
