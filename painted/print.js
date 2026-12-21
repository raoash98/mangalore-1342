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
  const ink = '#472b3b', light = '#f6ad40', plum = '#5b3743';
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
  function leg(hip, foot, reach, lift, toe, pivot, tone) {
    const dx=foot-hip, dy=reach-lift;
    const a=Math.atan2(-dx,dy), len=Math.hypot(dx,dy);
    const angle=Math.acos(Math.min(1,len/100));
    const half=Math.max(len*.5,50);
    c.save();
    c.translate(hip,0);
    c.rotate(a-angle);
    c.scale(1,half/50);

    mark('M-17 -4 C-22 9 -19 22 -13 34 Q-9 42 -10 49 C-12 60 7 65 10 52 Q10 42 15 32 C22 17 18 5 14 -4 Q1 -12 -17 -4Z',tone);
    c.restore();
    c.save();
    c.translate(foot,dy);
    c.rotate(a+angle);
    c.scale(1,half/50);
    mark('M-9 -51 C-9 -45 -18 -35 -14 -26 C-12 -20 -7 -12 -7 -6 Q-8 0 -6 3 Q1 7 6 2 Q4 -5 7 -14 C11 -30 13 -40 10 -51 Q4 -59 -9 -51Z',tone);
    c.restore();
    c.save();
    c.translate(foot,dy);
    c.rotate(toe);
    if(pivot) {
      mark('M-6 -3 Q0 -8 6 -3 Q12 9 0 8 Q-12 9 -6 -3Z',tone);
      c.scale(1-1.74*pivot,1);
    }
    mark('M-7 -5 C-7 1 -13 8 -5 9 Q0 10 4 8 Q10 6 17 9 Q25 10 28 8 Q32 3 25 3 Q24 1 18 1 C12 0 8 -3 6 -7 Q-4 -13 -7 -5Z',tone);
    c.restore();
  }
  function brace() {
    // A high, flexed elbow under the near edge of the bale.
    mark('M-4 -65 Q-11 -79 -27 -77 C-38 -82 -43 -83 -51 -82 C-51 -94 -45 -101 -43 -110 Q-41 -114 -34 -114 L-29 -119 L-46 -121 C-53 -117 -53 -108 -59 -104 C-70 -96 -74 -80 -72 -73 Q-71 -69 -64 -66 C-56 -62 -44 -57 -34 -57 Q-19 -45 -4 -51Z');
    mark('M-44 -79 Q-51 -74 -48 -63 Q-54 -70 -47 -80Z M-54 -110 Q-50 -105 -44 -106 Q-49 -102 -56 -107Z',light);
  }
  function arm(swing,up) {
    // The wrist folds inwards as the second hand takes the weight.
    const a=(-.44-.26*swing)*(1-up)-1.79*up, b=(-.95-.32*swing)*(1-up)-3.39*up;
    c.save();
    c.translate(19,-62);
    c.rotate(a);
    mark('M-13 -1 C-16 13 -10 22 -9 31 C-10 40 1 46 8 38 Q11 34 10 29 C15 24 15 17 14 11 C21 -10 -7 -21 -13 -1Z',plum);
    c.translate(0,35);
    c.rotate(b-a);
    mark('M-8 -4 Q-11 4 -8 14 Q-5 21 -6 32 L6 33 C6 22 16 10 9 -2 Q4 -10 -8 -4Z',plum);
    c.translate(0,31);
    c.rotate(-b*.63 - up*2.18);
    mark('M-5 -3 Q-11 2 -10 10 Q-9 13 -7 10 Q-7 7 -4 6 Q0 10 -4 16 Q-6 20 -2 19 L2 15 Q1 19 -1 21 Q2 22 5 17 L4 20 Q9 17 10 12 C11 7 8 1 5 -2Z',plum);
    c.restore();
  }
  function head(turn) {
    c.save();
    c.translate(7*(1-turn),0);
    // A jaw in profile, a cut-paper eyelid, an earring and a tied head cloth.
    mark('M-17 -105 C-23 -92 -17 -84 -10 -79 L-12 -68 Q0 -59 12 -68 L11 -78 Q19 -78 19 -87 L18 -103Z');
    if(turn<.74) {
      c.save(); c.translate(-6*turn,0);
      mark('M6 -104 L18 -103 Q21 -101 20 -97 L26 -89 Q27 -87 21 -87 L23 -84 L21 -82 Q24 -74 17 -74 Q9 -74 5 -81Z');
      mark('M8 -96 Q14 -100 19 -96 Q15 -97 8 -96Z M10 -93 Q15 -96 18 -93 C17 -90 13 -90 10 -93Z M7 -87 Q14 -81 21 -86 Q16 -79 7 -87Z',light);
      c.restore();
    } else {
      mark('M-13 -94 Q-8 -97 -3 -94 Q-9 -95 -13 -94Z M4 -94 Q10 -97 14 -94 Q9 -95 4 -94Z M-12 -91 Q-8 -95 -5 -91 Q-8 -88 -12 -91Z M6 -91 Q9 -95 12 -91 Q10 -88 6 -91Z M-10 -84 Q-5 -83 0 -86 Q5 -83 10 -84 Q6 -81 0 -83 Q-4 -81 -10 -84Z',light);
    }
    c.save(); c.translate(-6*turn,0);
    mark('M-13 -91 C-22 -93 -20 -79 -13 -81 Q-6 -82 -9 -88Z');
    mark('M-9 -90 C-18 -90 -17 -78 -10 -78 C-3 -78 -3 -86 -6 -88 Q-5 -82 -10 -82 C-14 -82 -14 -87 -9 -90Z',light);
    c.restore();
    mark('M-17 -106 C-28 -110 -31 -99 -26 -96 Q-32 -92 -29 -87 Q-21 -91 -17 -100Z');
    mark('M-21 -91 C-30 -98 -27 -108 -21 -110 C-19 -121 -8 -122 0 -120 C13 -124 24 -116 24 -110 Q29 -101 22 -98 Q9 -104 -11 -94Z');
    mark('M-22 -96 Q-1 -103 19 -114 Q9 -105 -22 -96Z M-17 -105 Q-5 -113 12 -115 Q3 -111 -17 -105Z',light);
    c.restore();
  }
  function wrap(swing,turn) {
    c.save();
    c.rotate(.15*Math.max(0,swing));
    c.translate(2*turn,0);
    // Short tucked dhoti, its front panel fanning over the advancing knee.
    mark('M-26 -26 Q-13 -20 20 -28 C23 -14 33 -10 39 11 L47 22 Q41 28 30 28 Q22 39 4 37 Q-11 45 -26 36 Q-41 36 -52 26 C-40 14 -43 2 -32 -9 Q-35 -18 -26 -26Z');
    c.save(); c.translate(32*turn,0);
    mark('M-26 -20 C-33 -25 -47 -21 -40 -11 Q-45 -5 -55 -4 Q-58 3 -64 5 C-45 11 -38 -8 -29 -7 L-27 -14 Q-35 -5 -44 -5Z');
    mark('M-33 -18 Q-40 -19 -37 -14 Q-36 -12 -33 -13 Q-43 -10 -41 -17 Q-40 -22 -33 -18Z',light);
    c.restore();
    c.save(); c.translate(2*turn,0); c.scale(1-.4*turn,1);
    mark('M-29 -19 C-13 -14 6 -20 20 -24 Q7 -15 -20 -11 Q-25 -11 -29 -19Z M20 -19 C2 -5 -24 -3 -41 21 C-19 1 16 -2 20 -19Z M19 -12 C6 10 -15 10 -28 31 C-15 16 13 15 19 -12Z M20 -2 Q9 24 -7 34 Q15 28 20 -2Z M25 -3 Q31 16 23 29 Q35 18 25 -3Z ',light);
    c.restore();
    c.restore();
  }
  function load(tilt) {
    c.save();
    c.translate(0,-117); c.rotate(tilt); c.scale(.95,.84); c.translate(0,101);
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
    const t=(tick/15 + 1.1)%8;
    const face=t<4?1:-1, u=t%4;
    const turn=smooth((u-3.58)/.42)+1-smooth(u/.42);
    const up=smooth((u-2.36)/1.04)+1-smooth((u-.15)/.72);
    const first=smooth((u-.2)/.94), second=smooth((u-1.13)/1.22);
    const follow=smooth((u-2.35)/.54);
    const front=14+84*first+7*follow, back=-14+147*second;
    const stride=front-back;
    const sway=sin(u*pi/2);
    const centre=(front+back)*.5 + 3.5*sin(u*pi*2)*(1-turn);
    const hip = Math.min(9,Math.max(-9,stride*.35));
    const reach = Math.sqrt(10000-Math.pow(stride*.5-hip,2)) + Math.max(0,(stride-62)*.045);
    const scaleX=1.54;
    const x=565+(face===1?0:119*scaleX);
    c.drawImage(paper,0,0);
    c.save();
    c.translate(x+face*centre*scaleX,751);
    c.scale(scaleX*face,1.63);
    c.translate(0,-reach-8);
    const l1=sin(first*pi)*12+sin(follow*pi)*3, l2=sin(second*pi)*14;
    leg(-hip,back-centre,reach, l2+Math.max(0,(stride-62)*.090), l2*.02+Math.max(0,(stride-62)*.007), 1-smooth(u/.43),plum);
    leg(hip,front-centre,reach, l1, l1*.022-Math.max(0,(stride-62)*.005), smooth((u-3.49)/.51),ink);
    c.translate(3*sway,0);
    const swing=(stride-28)/100;
    arm(swing,up);
    brace();
    mark('M-4 -81 Q-12 -75 -26 -75 C-41 -70 -32 -58 -29 -53 Q-22 -41 -25 -30 Q-32 -21 -24 -10 L21 -9 C19 -20 29 -28 26 -41 C38 -52 36 -65 25 -69 Q14 -71 13 -81Z');
    head(turn);
    mark('M-12 -72 C-9 -63 7 -56 21 -66 Q7 -51 -12 -72Z',light);
    wrap(swing,turn);
    c.scale(face,1);
    load(-.026*sin(u*pi*2)+.038*sin(2*u*pi/4));
    c.restore();
    return true;
  }
  update(0);
  return {canvas,update};
};
