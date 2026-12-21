// The crane and the spice crates share a vermilion warning seal.
// Local y=0 is the actual bottom of both obstacles.
(()=>{
'use strict';
const ink='#251123', plum='#421929', wood='#713020', sun='#bf6229',
  rust='#922116', red='#ed371c', orange='#ff6323', gilt='#ffb132',
  cream='#fff1c7', ochre='#d9923b', straw='#f7c576';
const strokes=new Map();
function paint(c,d,f,s,w){
 let p=strokes.get(d);
 if(!p){p=new Path2D(d);strokes.set(d,p)}
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
function edge(c,d,colour){
 paint(c,d,null,cream,5.5);
 paint(c,d,colour,ink,2)
}
function seal(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size,size);
 const rim='M-13 -16H13L16 -13V10L12 14L0 17L-12 14L-16 10V-13Z';
 paint(c,rim,red,ink,4.4);paint(c,rim,null,gilt,1.55);
 paint(c,'M-14 -12L-11 -14H11L14 -12Z',orange);
 paint(c,'M-8 -8L8 8M8 -8L-8 8',null,rust,7.8);
 paint(c,'M-8 -8L8 8M8 -8L-8 8',null,cream,5.9);
 c.restore()
}
window.quayCrate=function(c,t){
 c.save();c.lineJoin=c.lineCap='round';
 edge(c,'M-31 -3V-30H-27V-57H24V-30H31V-3Z',wood);
 paint(c,'M-26 -56H23V-32H-26ZM-30 -29H30V-4H-30Z',plum);
 paint(c,'M-23 -53H20V-36H-23ZM-27 -26H26V-8H-27Z',wood);
 paint(c,'M-23 -45H21M-26 -17H27M-25 -33H22M-30 -6H30',null,ink,1.5);
 paint(c,'M-25 -54H22M-29 -27H29M-29 -5H29',null,sun,2.3);
 paint(c,'M-24 -36L-10 -52M20 -36L5 -52M-28 -8L-14 -25M28 -8L14 -25',null,'#a94a23',4);
 const bands='M-20 -55V-32M17 -55V-32M-24 -28V-5M24 -28V-5';
 paint(c,bands,null,ink,7);paint(c,bands,null,red,4.3);
 paint(c,'M-21 -56V-32M16 -56V-32M-25 -28V-6M23 -28V-6',null,orange,1.25);
 paint(c,'M-21 -53h2M16 -53h2M-25 -8h2M23 -8h2',null,gilt,2);
 paint(c,'M-31 -30H31',null,ink,2.25);
 seal(c,0,-30,1);c.restore()
};
window.quayLoad=function(c,t){
 c.save();c.lineJoin=c.lineCap='round';
 // Two lengths of coir stay visible against both sky and eaves.
 const lift='M-2.4 -1450V-89M2.4 -1450V-89';
 paint(c,lift,null,cream,7.6);paint(c,lift,null,ink,4.3);paint(c,lift,null,sun,1.5);
 const bridle='M-4 -87L-43 -46M4 -87L43 -46M-2 -86L-21 -48M2 -86L21 -48';
 paint(c,bridle,null,cream,7.7);paint(c,bridle,null,ink,4.2);paint(c,bridle,null,ochre,1.25);
 edge(c,'M-8 -95Q0 -99 8 -95L7 -85Q0 -82 -7 -85Z',rust);
 paint(c,'M-7 -94L7 -92M-7 -90L7 -88M-6 -86L6 -85',null,orange,2.2);
 const body='M-44 -43Q-44 -57 -28 -63L-31 -69L-21 -72L-21 -64Q-13 -64 -8 -59L1 -67L-2 -74L10 -74L8 -67Q16 -65 21 -57L24 -62L23 -69L34 -66L30 -59Q44 -54 44 -40L39 -22Q34 -5 13 -4Q0 -2 -14 -4Q-38 -6 -41 -28Z';
 edge(c,body,ochre);
 paint(c,'M-42 -42Q-41 -53 -24 -62Q-13 -61 -9 -55L-14 -32L-36 -29ZM-9 -54Q-3 -67 6 -65Q17 -60 19 -48L9 -33H-15ZM17 -50L27 -60Q43 -53 42 -42L38 -30H23Z',straw);
 paint(c,'M-29 -63L-20 -65M-1 -68L8 -68M22 -63L31 -59',null,rust,3.4);
 paint(c,'M-23 -61Q-32 -55 -32 -48M-18 -60L-22 -52M3 -65Q-3 -61 -4 -56M7 -65L12 -55M27 -58Q33 -54 35 -47',null,sun,1.65);
 // A curved diamond lattice drawn on the rounded bundle.
 const lattice='M-43 -46Q-32 -17 -12 -4M-36 -55Q-19 -22 6 -4M-22 -62Q-1 -26 24 -6M-7 -60Q11 -34 36 -15M10 -61Q23 -44 41 -31M24 -60L44 -42M44 -44Q28 -18 13 -4M36 -55Q19 -22 -6 -4M22 -59Q1 -26 -24 -6M7 -65Q-11 -34 -36 -15M-10 -60Q-23 -44 -41 -31M-25 -60L-44 -43';
 paint(c,lattice,null,ink,2.3);
 paint(c,'M-42 -45Q-35 -15 -11 -6M42 -45Q34 -12 11 -6M-44 -45Q0 -33 44 -45',null,ink,3.8);
 paint(c,'M-43 -44Q0 -32 43 -44',null,sun,1.55);
 seal(c,0,-33,1.12);
 c.restore()
};
})();
