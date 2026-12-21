/* Four moving planes beyond the walkable terraces. Everything is drawn with
   solid pigments. Only the grain layer above the scene stays fixed to the page. */
(()=>{
'use strict';
const {PI,sin,cos,pow,abs,min,max,floor}=Math;
const gold='#ffbf49',gilt='#ffd574',husk='#c8872e',night='#171527',plum='#301627',sea='#11295d',green='#123f32',rice='#ffe8b9';
const path=(c,d,f,s,w=1)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}};
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()};
const polygon=(c,p,f,s,w=1)=>{c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fillStyle=f;c.fill();if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}};
const rng=seed=>()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
function printed(width,height,draw,scale=1){
 const el=document.createElement('canvas');el.width=Math.ceil(width*scale);el.height=Math.ceil(height*scale);
 const c=el.getContext('2d');c.scale(scale,scale);c.lineJoin=c.lineCap='round';draw(c);
 return el;
}
function paper(){
 const ran=rng(77),size=509;
 return printed(size,size,c=>{
  const plane=c.createImageData(size,size),d=plane.data;
  const field=(n)=>{
   const a=Array.from({length:n*n},()=>ran()-.5);
   return (x,y)=>{
    const u=x*n/size,v=y*n/size,i=floor(u),j=floor(v),s=u-i,t=v-j;
    const row=k=>a[k*n+i]*(1-s)+a[k*n+(i+1)%n]*s;
    return row(j)*(1-t)+row((j+1)%n)*t
   }
  };
  const blot=field(16),fiber=field(94),spot=field(200);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const k=(j*size+i)*4,l=.86*(ran()+ran()-1)+.41*blot(i,j)+.65*fiber(i,j)+.46*spot(i,j);
   const z=l>0?240:54;
   d[k]=z+13;d[k+1]=z-8;d[k+2]=z-22;d[k+3]=min(65,abs(l)*36);
  }
  c.putImageData(plane,0,0);
  for(let i=0;i<950;i++){
   let x=ran()*size,y=ran()*size;
   rect(c,x,y,.48+ran()**2*2.8,ran()+.35,i%4?'#ffd48e3d':'#48172f29');
  }
 });
}
const ridges=printed(1500,148,c=>{
 const r=rng(133);
 for(let k=0;k<2;k++){
  let x=-140;
  while(x<1580){
   const y=(k?103:65)+r()*31,w=50+r()*108;
   c.beginPath();c.moveTo(x-w,155);c.bezierCurveTo(x-w*.5,y+21,x-w*.45,y,x,y);
   c.bezierCurveTo(x+w*.54,y+1,x+w*.68,145,x+w,149);c.closePath();
   c.fillStyle=k?(r()>.5?'#172e29':'#173c2c'):(r()>.5?'#264933':'#244632');c.fill();
   x+=w*(.56+r()*.58);
  }
 }
 for(let x=0;x<1500;x+=17+r()*29){
  const h=8+r()*15;rect(c,x,148-h,1,h,'#d68d2c');
  for(const a of [-1.21,-.74,0,.74,1.21]){
   c.save();c.translate(x,148-h*.59);c.rotate(a);
   path(c,'M0 0 Q-4 -6 0 -10 Q4 -6 0 0','#c9882d');
   c.restore()
  }
 }
 rect(c,0,146,1500,1.4,gold);
});
function waves(width,dy,seed){
 const r=rng(seed);
 return printed(width,52,c=>{
  for(let i=-1;i<=10;i++){
   const x=i*(width/10),k=width/20,base=37+r()*4;
   c.beginPath();c.moveTo(x-k-1,base);c.quadraticCurveTo(x,base-dy*2.2,x+k+1,base);
   c.lineTo(x+k+2,54);c.lineTo(x-k-1,54);c.fillStyle=r()>.43?'#112654':'#142858';c.fill();
   c.strokeStyle=r()>.43?'#edb462':'#f0c589';c.lineWidth=1+r()*.75;
   c.beginPath();c.moveTo(x-k,base-1);c.quadraticCurveTo(x,base-dy*2.18,x+k,base-1);c.stroke();
   if(r()>.23){
    c.strokeStyle='#dd943f';c.lineWidth=1.14;
    c.beginPath();c.moveTo(x-k*.65,base-1);c.quadraticCurveTo(x-k*.14,base-dy*1.25,x+k*.36,base-dy*.34);c.stroke()
   }
  }
 })
}
const blue=Array.from({length:12},(_,i)=>waves(465+i*75,6+i*1.01,256+i*61));
function tile(c,img,x,y,left,right){
 let start=x+img.width*Math.floor((left-x)/img.width);
 for(let i=start;i<right;i+=img.width)c.drawImage(img,i,y,img.width+.46,img.height);
}
function distance(c,cam,t){
 const {left:L,right:R,delta:D}=cam;
 rect(c,L-4,-740,R-L+8,1150,'#cb391c');
 const narrow=min(1,max(0,(1420-cam.width)/876));
 const sun=1111+D*.925-130*narrow,sunY=max(cam.top+51,68-79*narrow);
 dot(c,sun,sunY,36,'#ffb82f');
 for(let i=0;i<48;i++){
  const a=i*2.3998,r=5+(i%12)*2.18;
  dot(c,sun+r*cos(a),sunY+r*sin(a),i%3?.81:1.4,'#ffe2908a')
 }
 tile(c,ridges,D*.812,228,L-3,R+3);
 rect(c,L-3,376,R-L+6,224,sea);
 for(let i=0;i<12;i++){
  const y=344+i*8+i*i*.466+1.68*sin(1.41*t+i*.6);
  const z=D*(.61-.026*i);
  tile(c,blue[i],z+(i%2?25:0)+i*i*2+5.71*sin(t*.77+i*.81),y,L-2,R+2);
 }
 // Plank-built sailing boat and two smaller craft cross at different depths.
 const x=D*.31-56*narrow;
 if(x+1160>L&&x+578<R){c.save();c.translate(x,0);shipArt.ship(c,t);c.restore()}
 for(const [base,h,scale,direction] of [[-612,460,1,1],[2255,425,.61,-1],[3270,397,.37,1]]){
  const X=base+D*(scale===1?.163:.29)+direction*83*sin(.128*t+scale*4);
  if(X<L-270||X>R+270)continue;
  c.save();c.translate(X,h);c.scale(scale*direction,scale);shipArt.canoe(c,t);c.restore()
 }
}
function palm(c,x,y,k,flip,t){
 c.save();c.translate(x,y);c.scale(k*flip,k);c.translate(-123,-519);
 path(c,'M95 519 C137 340 237 158 418 54 C258 186 184 351 152 519Z',plum,'#1f1723',1.55);
 for(const pair of [[105,479,157,488],[116,440,163,451],[132,397,180,407],[149,354,194,368],[169,314,210,326],[189,275,232,290],[214,241,249,253],[241,207,269,222],[270,174,295,189],[299,147,319,160],[334,118,344,130],[367,91,374,102]]){
  const [a,b,X,Y]=pair;path(c,'M'+a+' '+b+' Q'+((a+X)*.5)+' '+(b-.57)+' '+X+' '+Y,null,'#d18533',2.3)
 }
 c.translate(409,60);c.rotate(.014*sin(t*1.23+x));
 function frond(angle,len,w,curve,tone,flop){
  c.save();c.rotate(angle);c.scale(1,flop);
  const mid=u=>curve*u*(u-1)*4;
  const point=(u,b)=>[u*len,mid(u)+b*w*pow(max(.0001,sin(u*PI)),.72)];
  const outline=[[0,0]];
  for(let i=1;i<=28;i++)outline.push(point(i/28,-.91));
  for(let i=28;i>0;i--){
   const u=i/28;
   outline.push(point(u,1));
   if((i%4===1||i===23)&&i>4&&i<27){
    outline.push(point(u-.082,.29));outline.push(point(u-.018,.955))
   }
  }
  polygon(c,outline,tone);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-2*curve,len,0);c.strokeStyle='#e69a34';c.lineWidth=1.56;c.stroke();c.restore()
 }
 frond(-2.12,207,37,52,'#133931',-1);
 frond(-1.41,196,32,38,'#20412e',1);
 frond(-.64,213,32,53,'#124031',1);
 frond(-.024,253,39,41,'#133d35',1);
 frond(.694,274,45,65,'#0c382e',1);
 frond(1.436,213,38,49,'#15432e',1);
 frond(2.314,259,40,57,'#124031',-1);
 frond(2.92,233,40,48,'#183b2c',-1);
 dot(c,0,0,6.6,'#25301f');c.restore()
}
function riceLoops(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k*.54);
 for(let i=0;i<4;i++){
  path(c,'M0 -10 C17 -27 19 -55 0 -55 C-19 -55 -17 -27 0 -10 L26 16 Q35 25 31 31 Q25 35 16 26 L-10 0',null,rice,2.4);
  for(let j=0;j<3;j++)dot(c,0,7+17*j,1.91,rice);
  c.rotate(PI*.5)
 }
 c.restore()
}
function blocks(x,y,w,h,nx,ny,seed){
 const r=rng(seed);
 return printed(w,h,c=>{
  rect(c,0,0,w,h,'#9a301f');
  const colors=['#bc4528','#be4021','#c45028','#ae3a25','#c74b27','#af381c','#b53c23','#c94e21'];
  for(let row=0;row<ny;row++){
   let X=0,H=h/ny,Y=row*H;
   while(X<w-1){
    let span=w/nx*(.73+.51*r());
    if(row%2&&X===0)span*=.48;
    const d=min(w-X,span);
    polygon(c,[[X+1,Y+1],[X+d-3,Y+1],[X+d,Y+5],[X+d-2,Y+H-1],[X+4,Y+H],[X+.5,Y+H-5]],colors[floor(r()*colors.length)]);
    rect(c,X+4,Y+1.5,d-6,1.7,'#fa915070');
    for(let i=0;i<d/2;i++){
     const j=r()*d;
     rect(c,X+j,Y+r()*2,1+r()*5,.4+r()*2.6,i%2?'#7e281e83':'#ffac574d');
     rect(c,X+r()*2.8,Y+r()*H,1+r()*1.7,.4+r()*4.1,i%2?'#6b221441':'#ffac5743')
    }
    rect(c,X+1,Y+5,1,H-9,'#ffc37051');
    for(let i=0;i<d*H*.095;i++)rect(c,X+r()*d,Y+r()*H,.73+2.26*r(),.71+1.3*r(),i%3?'#6b1a183c':'#ffc26a50');
    X+=d;
   }
  }
 });
}
const face=blocks(0,0,956,148,8,3,77),edging=blocks(0,0,916,28,14,1,12);
const stairs=[-1640,-545,932,2150,3510];
function steps(c,x){
 c.save();c.translate(x,0);
 const h=201/9;
 polygon(c,[[-193,748],[195,748],[303,697],[274,550],[125,599]],'#6b201eaa');
 polygon(c,[[173,748],[209,748],[277,702],[275,548],[188,626]],'#70241d');
 polygon(c,[[184,748],[206,748],[278,700],[275,552]],'#8d2e1b');
 polygon(c,[[-196,750],[193,750],[290,748],[295,745],[288,736],[189,725]],'#7a211939');
 for(let i=8;i>=0;i--){
  const y=749-h*i,w=390-8.9*i,z=-198+18*i;
  const v=12+i*.22;
  polygon(c,[[z-2,y],[z+3,y-v],[z+w,y-v],[z+w-2,y]],i%3?'#b84623':'#9f321a','#8d2d1b',1.1);
  for(let j=0;j<4;j++){
   const a=z+j*w/4+2;
   rect(c,a,y-v+2,w/4-1,1.21,'#f19543');
   rect(c,a,y-v+4,1.65,v-4,'#f08c44');
  }
  polygon(c,[[z+2,y-v],[z+18,y-h],[z+w+10,y-h],[z+w,y-v]],'#df733b','#ffb75a',1.6)
 }
 c.restore()
}
function wall(c,cam){
 const {left:L,right:R}=cam;
 rect(c,L-3,487,R-L+6,140,'#e27a4b');
 tile(c,edging,0,492,L-3,R+3);rect(c,L-3,491,R-L+6,3.12,'#f6a957');
 rect(c,L-3,520,R-L+6,41,'#e77a4f');
}
function lane(c,cam){
 const {left:L,right:R}=cam;
 rect(c,L-4,554,R-L+8,1150,'#e87352');
 tile(c,face,0,555,L-3,R+3);
 rect(c,L-4,554,R-L+8,5.6,'#f5985f');
 rect(c,L-4,701,R-L+8,5.3,'#aa3823');
 tile(c,edging,0,699,L-3,R+3);rect(c,L-4,698,R-L+8,3,'#f39b4e');
 rect(c,L-4,726,R-L+8,6,'#8e2b2466');
 for(const [a,b] of [[1207,1950],[2540,3350],[-2520,-1950]]){
  if(a>R||b<L)continue;
  c.save();c.beginPath();c.rect(a,554,b-a,188);c.clip();
  tile(c,face,a,555,L-4,R+4);tile(c,edging,a,698,L-4,R+4);tile(c,edging,a+34,725,L-4,R+4);rect(c,a,554,b-a,5,'#f79856');c.restore()
 }
 if(L<1958&&R>1190){
  rect(c,1192,526,764,5,'#91371f');rect(c,1192,525,764,2,'#ffba65')
 }
 for(const x of stairs)if(x+310>L&&x-250<R)steps(c,x);
 for(const x of [-2250,-932,1309,2635,3102,3820]){
  if(x>L-108&&x<R+108)riceLoops(c,x,790,1.3)
 }
}
window.land={printed,paper,distance,palm,lane,wall,stairs,polygon,rect,dot,path,rng};
})();
