/* The pepper house and the fish landing. Distances are in painted stage units. */
(function(){
'use strict';
const dark='#251425', plum='#391927', russet='#763020', rust='#ad3820', clay='#c34e27',
 vermilion='#c12817', pale='#f2bb74', ivory='#ffe6b9', ochre='#d3771a', gold='#ffac1b', straw='#ffd06a',
 indigo='#153669', dusk='#112442', green='#153e32', teal='#2d6050';
const {sin:S,cos:C,PI,abs}=Math;
function art(c,body){
 c.save(); c.lineCap='round';c.lineJoin='round';
 let state=1794;
 const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)/16777216;
 function shape(d,f,k,w=1){
  if(typeof d==='string')d=new Path2D(d);
  if(f){c.fillStyle=f;c.fill(d)}
  if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(d)}
 }
 function line(d,k,w){shape(d,null,k,w)}
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function dot(x,y,a,b,f,k,w=1,angle=0){
  const p=new Path2D();p.ellipse(x,y,a,b,angle,0,2*PI);shape(p,f,k,w)
 }
 function at(x,y,s,t,cb){c.save();c.translate(x,y);c.scale(s,t);cb();c.restore()}
 function bloom(x,y,a,f,core){
  for(let i=0;i<8;i++){
   const t=PI*i/4;
   dot(x+C(t)*a*.62,y+S(t)*a*.62,a*.38,a*.159,f,null,0,t)
  }
  dot(x,y,a*.22,a*.22,core||f)
 }
 function post(x,s){
  at(x,-29,s,.99,()=>{
   const d='M-38 0L-36 -9L-29 -11L-28 -18L-16 -21L-15 -27Q-32 -44 -17 -60L-15 -65L-11 -164L-12 -195Q-26 -211 -16 -226L-15 -279H15L16 -226Q26 -211 12 -195L11 -164L15 -65L17 -60Q32 -44 15 -27L16 -21L28 -18L29 -11L36 -9L38 0Z';
   shape(d,dark,dark,1.5);
   shape('M-11 -191L-3 -191L-1 -70L-12 -70ZM-15 -31Q-29 -47 -12 -59Q-19 -42 -10 -31Z',plum);
   for(const y of [-19,-26,-62,-69,-75,-191,-198,-226]){
    const a=y===-19?22:y<-220?20:16;
    line(`M${-a} ${y}h${2*a}`,plum,7);
    line(`M${-a+1} ${y}h${2*a-2}`,gold,3.1)
   }
   for(const sign of [-1,1])at(0,-218,sign,1,()=>{
    shape('M8 -56H78L79 -39Q79 -29 65 -31Q66 -18 52 -19Q52 -8 39 -11Q40 2 27 -1L24 8H14Z',dark);
    line('M16 2L20 1L20 -9Q36 -6 32 -18Q48 -14 45 -26Q62 -22 58 -37L73 -39',gold,2.1);
    dot(27,-17,3,3,gold);dot(41,-31,3,3,gold)
   })
  })
 }
 function warehouse(){
  // Painted limewash above a red laterite plinth.
  shape('M-491 -312H490L499 -47H-503Z',ivory,russet,2);
  shape('M-492 -304H493L495 -213Q224 -240 -16 -234Q-270 -241 -493 -226Z','#f5c486');
  for(const [y,h,t] of [[-278,5,rust],[-269,2,vermilion],[-122,3,rust],[-116,1.6,rust],[-85,4,rust],[-77,2,rust],[-72,30,clay]])box(-500,y,999,h,t);
  for(const d of [-1,1])at(0,0,d,1,()=>{
   for(let x=157;x<460;x+=31)bloom(x,-101,9,vermilion,vermilion);
   for(const x of [172,241,331,410])bloom(x,-204,10,rust,rust);
   // Shuttered vents in deep shade.
   for(const x of [197,380])at(x,-155,1,1,()=>{
    box(-44,-25,88,53,russet);box(-39,-21,78,44,dark);
    for(let j=-30;j<=31;j+=12){
     box(j,-21,4,44,'#873621');box(j,-20,1.25,41,ochre)
    }
    box(-50,23,100,6,plum);box(-46,-27,92,4,plum)
   });
   for(const x of [325,445])bloom(x,-157,9,vermilion);
  });
  box(-128,-267,256,228,plum);box(-114,-254,228,214,rust);box(-104,-245,208,205,'#1b111f');
  box(-104,-244,14,202,dark);
  for(const d of [-1,1]){
   box(d*117,-250,2,207,ochre);box(d*109,-250,2,207,ochre);
   box(d*96-7,-235,14,190,plum);
   for(let j=-228;j<-61;j+=18)dot(d*96,j,2,2,'#b4682a')
  }
  box(-139,-270,278,15,dark);
  for(let j=-113;j<=113;j+=28)bloom(j,-262,6,gold);
  // The low platform, with the same narrow light on the edges as the quay.
  shape('M-507 -46L507 -46L559 -28L556 -4H-555L-559 -28Z',clay,russet,1.6);
  shape('M-507 -46H507L558 -28H-558Z','#d76936');
  for(let x=-555;x<551;x+=62){
   const a=Math.min(60,555-x);box(x,-26,a,21,[rust,'#b34624','#af3f1c'][Math.floor(r()*3)]);
   line(`M${x} -5l-.8 -21l${a} -.5`,russet,1.1);line(`M${x+1} -27h${a-2}`,pale,2)
  }
  shape('M-125 -26H126L146 -13V-1H-145V-13Z',rust,russet);
  shape('M-125 -26H126L146 -13H-145Z','#db7136');line('M-144 -13H145',pale,2);
  for(let x=-100;x<140;x+=54)line(`M${x} -12v11`,russet);
  box(-537,-310,1076,35,dark);
  for(const x of [-470,-283,-131,131,283,470])post(x,abs(x)===470?1:.88);
  for(const d of [-1,1])at(0,0,d,1,()=>{
   for(const [x,l,y,hue] of [[128,156,-286,indigo],[282,188,-286,vermilion]]){
    at(x,y,l/185,1,()=>{
     shape('M0 -18Q92 38 185 -18V0Q92 82 0 0Z',hue,dark,1.3);
     line('M1 -4Q92 70 184 -4',gold,2.3);
     line('M3 -10Q92 56 182 -10',pale,1.4);
     for(let i=1;i<12;i++){
      const u=i/12;
      dot(185*u,140*u*(1-u)-9,1.75,1.7,gold)
     }
    })
   }
  });
  line('M-127 -259Q0 -205 127 -259',ochre,2);
  for(let i=0;i<19;i++){
   const t=(i+.6)/19.2;
   at(-127+254*t,-259+108*t*(1-t),1,1,()=>{
    c.rotate(.21*S(i*1.2));
    shape('M0 0Q-11 9 1 23Q10 9 0 0',i%2?green:teal);
    line('M0 1L1 16','#a39238',.75);
    dot(5,0,3,3,i%3?gold:vermilion)
   })
  }
  roof()
 }
 function roof(){
  // Stepped courses of thatch follow the eaves and break into separate reeds.
  shape('M-582 -287L-390 -432L-299 -504L299 -504L390 -432L582 -287Q352 -300 0 -301Q-386 -300 -588 -288Z',dark,dark,2);
  for(let j=4;j>0;j--){
   const w=300+70*j,h=300+70*(j-1),y=-510+53*j;
   const edge=(x)=>y+11*(x/w)**2+.6*S(x*.019)+.62*S(74*x);
   const step=(x,u)=>x*(1-u)+u*((h-4)/w*x-9*(x/w)**3);
   const ends=[];
   for(let x=w;x>=-w;x-=3.2)ends.push([x,edge(x)+r()*4]);
   const p=new Path2D();p.moveTo(-h-5,y-48);p.quadraticCurveTo(0,y-71,h+5,y-48);for(const [x,z]of ends)p.lineTo(x,z);
   p.closePath();
   shape(p,[null,'#ec9324','#f7a32c','#ffae32','#ffb53a'][j],russet,1.6);
   for(let x=-w+1;x<w;x+=1.6+r()*2.8){
    const u=.06+.92*r(),z=edge(x)+r()*3;
    line(`M${x} ${z}L${step(x,u)} ${z-54*u}`,r()>.28?ochre:'#8b421b',.45+r()*.8);
    if(r()<.56)line(`M${step(x,.35)+2} ${z-20}L${step(x,.87)+2} ${z-49}`,straw,1.4)
   }
   for(let x=-w+39;x<w;x+=46+r()*13){
    const z=edge(x);
    line(`M${x} ${z}l${-7*x/w} -10`,russet,1.5)
   }
  }
  shape('M-312 -504Q-292 -519 -241 -515H242Q290 -518 313 -504L281 -502H-276Z','#d77a1f',russet,2.1);
  line('M-302 -509Q-259 -515 0 -513T305 -507',straw,2);
  for(const x of [-288,-29,29,288])at(x,-508,1,1,()=>{
   shape('M-8 0Q-13 -9 -4 -11L0 -19L5 -10Q12 -9 8 0Z',gold,plum,1.6);
   line('M-8 -2H8',russet,1.6)
  })
 }
 function basket(x,y,scale,kind){
  at(x,y,scale,scale,()=>{
   shape('M-61 -68L-49 -6Q-39 5 42 -4L49 -8L61 -68Z','#c87323',russet,2);
   dot(0,-67,60,12,plum,gold,3);
   const lot=kind===0?[dusk,dark,plum,'#472436']:kind===1?[vermilion,clay,'#e76819',gold]:['#cc7127',gold,straw,pale];
   if(kind<3){
    shape('M-55 -65Q0 -113 55 -65Q15 -48 -55 -65',lot[1]);
    for(let k=0;k<210;k++){
     const u=2*r()-1,z=r(),yy=-68+(1-u*u)*(z*33-25);
     dot(54*u,yy,2.35+kind*1.6,2.32+.25*kind,lot[Math.floor(4*r())],kind?rust:dark,.6,5*r())
    }
   }
   line('M-60 -66Q0 -45 60 -66',russet,5);line('M-59 -67Q0 -47 59 -67',gold,2.6);
   for(let j=1;j<=8;j++){
    const y=-67+7.3*j,a=60-j*1.37;
    line(`M${-a} ${y}Q0 ${y+20-j*1.29} ${a} ${y}`,j%2?russet:ochre,j%2?1.6:2)
   }
   for(let i=-7;i<=7;i++){
    let u=i/7.5;
    line(`M${u*60} ${-66+10*(1-u*u)}L${u*49} ${-8+4*(1-u*u)}`,russet,2.3);
    for(let j=0;j<7;j++){
     const z=-66+7*j+(10-.55*j)*(1-u*u);
     line(`M${u*(60-1.4*j)} ${z}l${5-j*.23} 5`,j%2?straw:gold,1.5)
    }
   }
   line('M-51 -13Q0 -3 51 -13',plum,2.7);line('M-50 -12Q0 -2 50 -12',gold,1.9)
  })
 }
 function bale(x,y,a){
  at(x,y,1,1,()=>{
   c.rotate(a);
   shape('M-66 -37Q-68 -56 -59 -59Q-46 -64 3 -62L54 -60Q65 -60 67 -49L68 -12Q66 0 48 -2L-45 -1Q-64 -1 -66 -15Z',ivory,plum,2.4);
   shape('M-63 -18L-52 -12L53 -12L64 -18L63 -8L38 -4H-58Z',pale);
   line('M-63 -27Q0 -31 66 -26',russet,3.1);
   line('M-62 -27Q0 -30 66 -26',ochre,1.2);
   for(const u of [-37,34]){
    line(`M${u+1} -62q-4 27 0 61`,russet,4);
    line(`M${u} -63q-4 25 0 61`,ochre,2);
    dot(u,-28,6,4,russet);dot(u,-29,4,2,gold)
   }
   for(const u of [-51,-16,13,50])bloom(u,-43,8.2,vermilion,vermilion)
  })
 }
 function goods(){
  bale(126,-14,-.03);bale(116,-76,.037);
  basket(-28,-33,.94,1);basket(-131,-2,1.08,0);basket(41,-1,.74,2)
 }
 function fish(x,y,a,l){
  at(x,y,l,l,()=>{
   c.rotate(a);
   shape('M0 0Q-19 19 -2 56L-11 70L1 66L10 70L3 55Q21 16 0 0',ivory,dusk,1.4);
   shape('M0 1Q-17 20 -1 53Q-8 19 4 6Z',teal);dot(2,9,2.3,2.3,dark);
   line('M-7 14Q3 21 8 14M-4 25L3 30L8 24M-4 34L3 39L7 34',indigo,1.4)
  })
 }
 function fishery(){
  c.translate(0,-2);
  const outline='M-253 -222Q-139 -166 5 -211L-6 -68Q-133 -2 -239 -69Z';
  shape(outline,'rgba(22,48,58,.25)',plum,2);
  c.save();c.clip(new Path2D(outline));
  for(let j=-460;j<130;j+=14){
   line(`M${j} -238q30 72 138 225M${j} -238q-74 92 -137 225`,plum,1.16)
  }
  c.restore();
  line('M-251 -217Q-141 -162 5 -206M-240 -71Q-137 -8 -6 -72',straw,1.8);
  for(let j=0;j<12;j++){
   const u=(j+.55)/12;
   dot(-253+258*u,-220+u*106-97*u*u,7,5,ochre,plum,1.5,u*.4)
  }
  for(const [x,y,k]of [[-248,-6,1],[3,-14,.96],[248,-13,.94]]){
   at(x,y,1,k,()=>{
    shape('M-8 0L-6 -190L-17 -231L-11 -244L1 -214L18 -238L24 -230L8 -194L6 -1Z',plum,dark,2);
    line('M-3 -12L-2 -189L-10 -225',russet,2.3);
    for(let i=0;i<5;i++)line(`M-8 ${-191+4*i}l17 -4`,i%2?straw:ochre,2)
   })
  }
  for(let i=0;i<2;i++){
   const y=-187+i*81;
   line(`M-8 ${y}q137 9 268 1`,plum,7);
   line(`M-7 ${y-2}q137 9 267 1`,ochre,1.5);
   for(let j=0;j<7;j++){
    const x=23+j*33;
    line(`M${x} ${y+1}v10`,dark,2);
    fish(x,y+9,(r()-.5)*.23,.76+r()*.22)
   }
  }
  basket(-182,-7,.85,3);basket(-244,-2,.53,3);
  for(let i=0;i<6;i++){
   dot(-50,-12-i*4.5,54-1.6*i,10,null,plum,6.9);
   dot(-50,-13-i*4.5,54-1.6*i,10,null,ochre,3.9)
  }
  line('M-26 -42Q-17 -19 -26 -3M-21 -42Q-12 -19 -21 -4',straw,2.6)
 }
 try{[warehouse,goods,fishery][body]()}finally{c.restore()}
}
window.spiceArt={store:c=>art(c,0),baskets:c=>art(c,1),nets:c=>art(c,2)};
})();
