// The shadow is drawn in sail UVs. No lights, shadow map or render target.
window.harbourPrint = function () {
  const width = 1024, height = 768;
  function sheet() {
    const s = document.createElement('canvas');
    s.width = width;
    s.height = height;
    return s;
  }
  const canvas = sheet(), paper = sheet();
  const c = canvas.getContext('2d', {alpha:false}), p = paper.getContext('2d', {alpha:false});
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  let seed = 604;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
  // The grain and stamped madder flowers are made once, on the entire sheet.
  const cloth = p.createImageData(width,height);
  for (let i=0; i<cloth.data.length; i+=4) {
    const fleck = (rand()+rand()-1.1)*14;
    cloth.data[i] = 255+fleck*.6;
    cloth.data[i+1] = 233+fleck;
    cloth.data[i+2] = 188+fleck;
    cloth.data[i+3] = 255;
  }
  p.putImageData(cloth,0,0);
  p.save();
  p.translate(0,height);
  p.rotate(-Math.atan2(height,765));
  function stamp(x,y,rx,ry,tilt) {
    p.beginPath(); p.ellipse(x,y,rx,ry,tilt,0,2*pi); p.fill();
  }
  for (let i=21; i<1064; i+=26) {
    p.save();
    p.translate(i,19+rand()*1.5);
    p.rotate(rand()*.26-.13);
    p.fillStyle=rand()>.17?'#ac3124':'#be3a25';
    stamp(0,0,2,1.8,.15);
    for(let k=0;k<8;k++){
      const angle=k*pi/4;
      stamp(6.3*cos(angle),6.3*sin(angle),2.3+rand()*.4,1.94,angle+rand()*.26);
    }
    stamp(13,0,1.55,1.85,0);
    p.restore();
  }
  p.restore();
  const ink = '#503746', light = '#f4ad41';
  const paths = new Map();
  function mark(d,colour=ink) {
    if(!paths.has(d)) paths.set(d,new Path2D(d));
    c.fillStyle = colour;
    c.fill(paths.get(d));
  }
  function smooth(t) {
    t = Math.max(0,Math.min(1,t));
    return t*t*(3-2*t);
  }
  // Project the foot onto the deck, then solve the thigh and calf about the knee.
  function leg(hip, foot, reach, lift, toe, pivot) {
    const dx=foot-hip, dy=reach-lift;
    const a=Math.atan2(-dx,dy), len=Math.hypot(dx,dy);
    const angle=Math.acos(Math.min(1,len/100));
    const half=Math.max(len*.5,50);
    c.save();
    c.translate(hip,0);
    c.rotate(a-angle);
    c.scale(1,half/50);
    mark('M-12 -4 C-14 9 -12 24 -8 40 Q-6 45 -7 49 Q-6 58 1 57 Q8 57 8 50 C7 39 14 29 13 14 Q13 -8 -12 -4Z');
    c.restore();
    c.save();
    c.translate(foot,dy);
    c.rotate(a+angle);
    c.scale(1,half/50);
    mark('M-6 -52 C-6 -46 -12 -37 -9 -28 Q-6 -14 -5 -1 C-6 7 4 7 4 1 L5 -18 Q9 -42 6 -52 Q1 -59 -6 -52Z');
    c.restore();
    c.save();
    c.translate(foot,dy);
    c.rotate(toe);
    if(pivot) {
      mark("M-5 -2 Q0 -6 5 -2 Q10 10 0 8 Q-10 10 -5 -2Z");
      c.scale(1-1.74*pivot,1);
    }
    mark('M-5 -3 Q-7 3 -6 6 Q-6 9 1 8 C7 6 11 9 18 8 Q26 8 24 5 Q23 3 17 3 C12 3 7 1 4 -3 Q-1 -8 -5 -3Z');
    c.restore();
  }
  function brace() {
    mark('M-6 -66 Q-15 -73 -24 -72 Q-32 -74 -40 -73 C-39 -83 -33 -93 -34 -98 L-30 -104 Q-38 -110 -41 -100 C-42 -92 -50 -91 -53 -71 Q-54 -68 -51 -66 Q-42 -61 -23 -57 L-14 -54Z');
  }
  function arm(swing,up) {
    // Lift the other hand to take the weight during the turn.
    const a=(-.47-.27*swing)*(1-up)-1.76*up, b=(-.29-.29*swing)*(1-up)-3.45*up;
    c.save();
    c.translate(13,-62);
    c.rotate(a);
    mark('M-8 2 Q-9 14 -6 20 L-5 34 Q0 41 6 34 L7 22 Q12 2 4 -3 Q-3 -7 -8 2Z');
    c.translate(0,33);
    c.rotate(b-a);
    mark('M-5 -2 C-7 7 -5 14 -4 20 L-3 30 L4 31 C4 19 9 9 5 -1 Q2 -6 -5 -2Z');
    c.translate(0,29); c.rotate(-b*.5 - up*1.57);
    mark('M-3 -1 Q-7 3 -6 10 Q-5 13 -4 11 L-2 7 Q0 15 -3 17 Q-1 20 4 15 Q8 12 6 6 L3 -1Z');
    c.restore();
  }
  function load(tilt) {
    c.save();
    c.translate(0,-101); c.rotate(tilt); c.translate(0,101);
    mark('M-61 -120 C-62 -138 -49 -154 -35 -161 Q-27 -165 -17 -167 Q-9 -171 4 -172 C28 -176 47 -177 59 -167 Q76 -157 72 -132 C71 -115 58 -102 42 -101 Q14 -101 -5 -99 C-20 -100 -38 -94 -51 -100 Q-60 -104 -61 -120Z');
    mark('M-59 -133 C-37 -146 31 -164 69 -150 Q70 -149 70 -147 C40 -159 -37 -144 -60 -130Z M-26 -164 Q-36 -150 -35 -106 Q-42 -138 -29 -163Z M29 -174 Q48 -153 32 -106 C43 -120 45 -156 32 -174Z M49 -172 C63 -152 60 -117 48 -102 L51 -103 C65 -122 64 -155 52 -171Z',light);
    c.restore();
  }
  let frame=-1;
  function update(seconds) {
    const tick = Math.floor(seconds*15);
    if (tick===frame) return false;
    frame=tick;
    // A long first step, a shorter one to recover, then both hands steady the bale.
    const t=(tick/15 + 1)%8;
    const face=t<4?1:-1, u=t%4;
    const turn=smooth((u-3.58)/.42)+1-smooth(u/.42);
    const up=smooth((u-2.36)/1.04)+1-smooth((u-.15)/.72);
    const first=smooth((u-.27)/.75), second=smooth((u-1)/.95);
    const follow=smooth((u-1.97)/.54);
    const front=14+84*first+7*follow, back=-14+147*second;
    const stride=front-back;
    const sway=sin(u*pi/2);
    const centre=(front+back)*.5 + 4*sin(u*pi*2)*(1-turn);
    const hip = Math.min(7,Math.max(-7,stride*.29));
    const reach = Math.sqrt(10000-Math.pow(stride*.5-hip,2)) + Math.max(0,(stride-62)*.045);
    const scaleX=1.54;
    const x=565+(face===1?0:119*scaleX);
    c.drawImage(paper,0,0);
    c.save();
    c.translate(x+face*centre*scaleX,751);
    c.scale(scaleX*face,1.63);
    c.translate(0,-reach-8);
    const l1=sin(first*pi)*12+sin(follow*pi)*3, l2=sin(second*pi)*14;
    leg(-hip,back-centre,reach, l2+Math.max(0,(stride-62)*.090), l2*.02+Math.max(0,(stride-62)*.007), 1-smooth(u/.43));
    leg(hip,front-centre,reach, l1, l1*.022-Math.max(0,(stride-62)*.005), smooth((u-3.49)/.51));
    c.translate(2*sway,0);
    const swing=(stride-28)/100;
    arm(swing,up);
    brace();

    mark('M-5 -83 L-6 -74 Q-9 -71 -16 -70 Q-25 -68 -21 -55 C-17 -44 -13 -35 -17 -29 Q-23 -28 -21 -21 Q-27 -20 -24 -15 L-24 2 Q0 12 20 0 L12 -22 Q10 -26 13 -34 C15 -41 25 -48 21 -59 Q20 -65 13 -67 L8 -71 L8 -85Z');
    // The nose and chin recede as his head turns towards the viewer.
    c.save();
    c.scale(1-turn*.19,1);
    mark('M-12 -91 Q-16 -95 -8 -100 Q0 -105 14 -99 L14 -94 Q17 -86 11 -79 Q6 -75 -6 -79 Q-10 -81 -11 -86 Q-16 -84 -15 -89Z');
    if(turn<.8) mark('M11 -97 Q17 -96 15 -92 L19 -87 L16 -86 L16 -84 L14 -83 L15 -82 Q15 -77 10 -78 L4 -79Z');
    mark('M-13 -97 Q-19 -104 -7 -105 L13 -105 Q21 -100 14 -96 Q0 -93 -13 -97Z');
    c.restore();
    const fold=Math.max(0,swing);
    c.save(); c.rotate(fold*.27+.1*turn); c.translate(4*turn,0);
    mark('M-22 -19 Q-8 -13 12 -22 L26 22 C10 31 -10 35 -33 29 L-39 27 Q-36 5 -22 -19Z');
    c.translate(-12*turn,0); c.scale(1-.48*turn,1);
    mark('M11 -19 Q-2 -9 -32 10 Q-8 -1 11 -19 M11 -16 Q8 0 -11 27 Q6 8 11 -16',light);
    c.restore();
    c.scale(face,1);
    load(-.026*sin(u*pi*2)+.038*sin(2*u*pi/4));
    c.restore();
    return true;
  }
  update(0);
  return {canvas,update};
};
