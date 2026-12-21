// The lateen's shadow and the open canoe are paper silhouettes. All coordinates
// belong to the scroll, except for the canoe which pivots about its waterline.
window.shipArt = (() => {
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  const gold='#ffac0e', rust='#b63721', wine='#351929', ivory='#ffe7bf';
  const paths=new Map();
  function path(d) {
    if (typeof d !== 'string') return d;
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  function paint(c,d,colour,edge,width=1) {
    const p=path(d);
    if(colour) { c.fillStyle=colour; c.fill(p); }
    if(edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(p); }
  }
  function spot(c,x,y,r,colour,ry=r,a=0) {
    c.fillStyle=colour;
    c.beginPath(); c.ellipse(x,y,r,ry,a,0,2*pi); c.fill();
  }
  function shadow(c,seconds) {
    const ink='#4b303d', light='#f7aa29', plum='#513343';
    function mark(d,col=ink){paint(c,d,col)}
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
      c.rotate(a-angle); c.scale(.83,1);
      c.scale(1,half/50);

      mark('M-17 -4 C-22 9 -19 22 -13 34 Q-9 42 -10 49 C-12 60 7 65 10 52 Q10 42 15 32 C22 17 18 5 14 -4 Q1 -12 -17 -4Z',tone);
      c.restore();
      c.save();
      c.translate(foot,dy);
      c.rotate(a+angle); c.scale(.776,1);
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
    }
    function arm(swing,up) {
      // The wrist folds inwards as the second hand takes the weight.
      const a=(-.46-.31*swing)*(1-up)-1.79*up, b=(-.29-.23*swing)*(1-up)-3.39*up;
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
        c.restore();

      }
      c.save(); c.translate(-6*turn,0);
      mark('M-13 -91 C-22 -93 -20 -79 -13 -81 Q-6 -82 -9 -88Z');
      c.restore();
      mark('M-17 -106 C-28 -110 -31 -99 -26 -96 Q-32 -92 -29 -87 Q-21 -91 -17 -100Z');
      mark('M-21 -91 C-30 -98 -27 -108 -21 -110 C-19 -121 -8 -122 0 -120 C13 -124 24 -116 24 -110 Q29 -101 22 -98 Q9 -104 -11 -94Z');
      c.restore();
    }
    function wrap(swing,turn) {
      c.save();
      c.rotate(.15*Math.max(0,swing));
      c.translate(2*turn,0);
      // Short tucked dhoti, its front panel fanning over the advancing knee.
      mark('M-26 -26 Q-13 -20 20 -28 C23 -14 33 -10 39 11 L47 22 Q41 28 30 28 Q22 39 4 37 Q-11 45 -26 36 Q-41 36 -52 26 C-40 14 -43 2 -32 -9 Q-35 -18 -26 -26Z');

      c.save(); c.translate(2*turn,0); c.scale(1-.4*turn,1);
      mark('M20 -22 Q-1 -12 -43 18 Q-4 0 20 -22Z M19 -19 Q10 9 -10 32 Q15 12 19 -19Z',light);
      c.restore();
      c.restore();
    }
    function load(tilt) {
      c.save();
      c.translate(0,-117); c.rotate(tilt-.072); c.scale(1.27,1.15); c.translate(0,101);
      mark('M-61 -120 C-62 -138 -49 -154 -35 -161 Q-27 -165 -17 -167 Q-9 -171 4 -172 C28 -176 47 -177 59 -167 Q76 -157 72 -132 C71 -115 58 -102 42 -101 Q14 -101 -5 -99 C-20 -100 -38 -94 -51 -100 Q-60 -104 -61 -120Z');
      mark('M-59 -133 C-37 -146 31 -164 69 -150 Q70 -149 70 -147 C40 -159 -37 -144 -60 -130Z M-26 -164 Q-36 -150 -35 -106 Q-42 -138 -29 -163Z M29 -174 Q48 -153 32 -106 C43 -120 45 -156 32 -174Z M49 -172 C63 -152 60 -117 48 -102 L51 -103 C65 -122 64 -155 52 -171Z',light);
      c.restore();
    }
    const t=(seconds+1.1)%8;
      const face=t<4?1:-1, u=t%4;
      const turn=smooth((u-3.58)/.42)+1-smooth(u/.42);
      const up=smooth((u-2.36)/1.04)+1-smooth((u-.15)/.72);
      const first=smooth((u-.2)/.94), second=smooth((u-1.13)/1.22);
      const follow=smooth((u-2.35)/.54);
      const front=18+72*first-29*follow, back=-18+115*second;
      const stride=front-back;
      const sway=sin(u*pi/2);
      const centre=(front+back)*.5 + 3.5*sin(u*pi*2)*(1-turn);
      const hip = Math.min(9,Math.max(-9,stride*.35));
      const reach = Math.sqrt(10000-Math.pow(stride*.5-hip,2)) + Math.max(0,(stride-62)*.045);
      const scaleX=.582;
      const x=844+(face===1?0:79*scaleX)+face*centre*scaleX;

      c.save();
      c.translate(x,395.7+.061*(x-865)); c.rotate(.061);
      c.scale(scaleX*face,.637);
      c.translate(0,-reach-8);
      const l1=sin(first*pi)*12+sin(follow*pi)*3, l2=sin(second*pi)*14;
      leg(-hip,back-centre,reach, l2+Math.max(0,(stride-62)*.090), l2*.02+Math.max(0,(stride-62)*.007), 1-smooth(u/.43),plum);
      leg(hip,front-centre,reach, l1, l1*.022-Math.max(0,(stride-62)*.005), smooth((u-3.49)/.51),ink);
      c.translate(3*sway,0); c.scale(.848,.867);
      const swing=(stride-28)/100;
      arm(swing,up);
      brace();
      mark('M-4 -81 Q-12 -75 -26 -75 C-41 -70 -32 -58 -29 -53 Q-22 -41 -25 -30 Q-32 -21 -24 -10 L21 -9 C19 -20 29 -28 26 -41 C38 -52 36 -65 25 -69 Q14 -71 13 -81Z');
      head(turn);
      wrap(swing,turn);
      c.scale(face,1);
      load(-.026*sin(u*pi*2)+.038*sin(2*u*pi/4));
      c.restore();
  }
  // A narrow ribbon of changing width. The leading edge is laced to the pole.
  function pennant(c,t) {
    const flag=new Path2D(), stitches=new Path2D();
    function wave(f,side) {
      const x=946+201*f;
      const y=128+12*f-10*Math.sin(10.6*f-2.9*t)*sin(pi*f)
              -5*sin(4.2*f+1.9*t)*f+4*sin(16*f-4*t)*f;
      return [x,y+side*(1-f**1.8)*(9.5+sin(6*f+t))];
    }
    for(let k=0;k<=50;k++) {
      const f=k/50;
      if(k===0)flag.moveTo(...wave(f,-1));else flag.lineTo(...wave(f,-1));
      if(k%5===1 && k<43) for(const s of [-.72,.72]) {
        stitches.moveTo(...wave(f,s)); stitches.lineTo(...wave(f+.045,s));
      }
    }
    for(let k=50;k>=0;k--)flag.lineTo(...wave(k/50,1));
    flag.closePath();
    paint(c,flag,'#d54315','#6f1915',1.2);
    paint(c,stitches,null,'#ef8714',1.35);
  }
  function waterStrokes(c,t,start,y,n,step) {
    for(let i=0;i<n;i++) {
      const k=i*3.43+t*1.6, x=start+i*step+3*sin(k);
      const crest=new Path2D(), a=y+sin(k*.8)*1.5;
      crest.moveTo(x,a); crest.quadraticCurveTo(x+6,a-3.1,x+15+4*cos(k),a-.4);
      paint(c,crest,null,i%3?'#e79634':'#ffdd86',1);
    }
  }
  const rosettes=(() => {
    const stamp=new Path2D();
    function flower(x,y,rx,ry,a) {
      stamp.moveTo(x+rx*cos(a),y+rx*sin(a));
      stamp.ellipse(x,y,rx,ry,a,0,2*pi);stamp.closePath();
    }
    // Follow the exact cubic of the luff. Flowers sit inside the stitched edge.
    for(let k=0;k<29;k++) {
      const f=.034+k*.0331, q=1-f;
      const x=677*q**3+3*738*f*q*q+3*835*f*f*q+947*f**3+7*q+2.5;
      const y=377*q**3+3*275*f*q*q+3*195*f*f*q+136*f**3+3+6*f;
      if(x>938)continue;
      for(let j=0;j<8;j++) {
        const a=j*pi/4+k*.41;
        flower(x+3.45*cos(a),y+3.45*sin(a),1.14,.96,a);
      }
      flower(x,y,.92,.92,0);
    }
    return stamp;
  })();
  function ship(c,t) {
    c.save();
    c.lineCap=c.lineJoin='round';
    c.translate(853,434+1.45*sin(1.46*t));
    c.rotate(.0043*sin(t*1.13));
    c.translate(-853,-434);
    pennant(c,t);
    paint(c,'M944 139L943 101L946 92L950 101L948 139Z',gold,'#70231a',1.2);
    paint(c,'M946 96 C937 103 938 108 945 109 C953 109 956 103 946 96Z',gold,'#5b171b',1.25);
    spot(c,944.3,102,1.8,'#ffdf80',2.4,.45);
    for(let i=0;i<5;i++) {
      c.save();c.translate(946,112+i*5.52);
      paint(c,'M-6 3Q-10 -4 0 -4Q9 -4 7 3Q0 0 -6 3Z',gold,'#70221b',1.2);
      c.restore();
    }
    const sail='M677 377 C738 275 835 195 947 136 C948 228 952 333 997 400 C918 408 752 393 677 377Z';
    paint(c,sail,ivory,'#752418',1.6);
    paint(c,'M681 377 C742 276 836 198 945 139 M943 138 C940 251 952 328 975 400 M947 138 Q943 197 953 260',null,'#b96f3c',1.2);
    paint(c,'M943 165 C941 253 951 327 975 400',null,'#874225',.8);
    paint(c,rosettes,'#b93021');
    c.save(); c.clip(path(sail)); shadow(c,t); c.restore();
    // The sternpost and prow rise out of the same curve as the lower planks.
    paint(c,'M616 313 Q630 313 652 320 L652 327 L648 328 Q652 361 672 368 L680 373 C780 394 998 414 1035 390 Q1050 385 1055 367 Q1060 364 1087 361 L1087 368 Q1075 368 1070 382 Q1059 423 1038 435 L696 435 Q654 415 644 372 L631 334 Q627 321 616 322Z','#341b2a','#291627',1.1);
    paint(c,'M622 319 Q635 318 645 325 C659 396 676 420 747 434 L698 434 Q657 406 648 370 Q636 317 622 319Z','#3b202a');
    paint(c,'M615.8 321 L615.8 312.4 Q629 311.5 652 319.4 M656 372 C716 395 975 425 1043 393 Q1051 389 1055 367 Q1063 363 1086 361',null,gold,2.25);
    paint(c,'M667 374L670 365L681 367',null,gold,1.72);
    const studs=[[682,387],[710,392],[738,397],[767,401],[796,405],[823,408],[849,410],[876,412],[902,413],[928,413],[953,413],[978,412],[1003,410],[1027,406]];
    for(const [x,y] of studs) {
      c.save(); c.translate(x,y); c.rotate(.18-(x-680)*.00076);
      paint(c,'M-9.5 0 L-.7 -4.6 L9.5 -.4 L.8 4.1Z',gold);
      spot(c,0,0,1.3,'#dc7e1d',.86);
      c.restore();
    }
    waterStrokes(c,t,681,435,11,32);
    c.restore();
  }
  function cargo(c) {
    const outline='#491b1d';
    // Sealed jars in front of the coir bales.
    for(const [x,y,angle] of [[-47,-38,-.09],[-4,-40,.15],[-24,-67,-.03]]) {
      c.save(); c.translate(x,y);c.rotate(angle);
      paint(c,'M-22 11 Q-28 -3 -21 -12 Q-17 -18 10 -15 C29 -15 28 10 20 14 Q-3 19 -22 11Z','#cd7623',outline,1.1);
      paint(c,'M-23 -1 Q-1 -5 24 -1 M-11 -15 Q-16 2 -11 14 M11 -15 Q7 -4 11 15',null,'#7b301f',2.7);
      paint(c,'M-23 -2 Q-1 -6 24 -2 M-10 -15 Q-15 2 -10 14 M12 -15 Q8 -4 12 15',null,'#ffc04a',1.3);
      c.restore();
    }
    for(const x of [21,40,-66]){
      c.save();c.translate(x,-37);c.rotate(.07);
      paint(c,'M-7 -9Q-4 -6 -11 0 Q-15 8 -8 16 H8 Q15 7 11 0 Q4 -6 7 -9Z','#a6361b',outline,1);
      paint(c,'M-8 -9 Q-12 -12 0 -12 Q11 -12 8 -9 Q2 -6 -8 -9Z',wine,gold,1);
      paint(c,'M-10 0 Q1 5 11 0 M-11 3 Q0 8 12 3',null,'#ef9a33',1.2);
      c.restore();
    }
  }
  function paddler(c,x,t,second) {
    const phase=t*2.05+(second ? .39 : 0);
    const drive=sin(phase), lift=(1-cos(phase))*.5;
    const tilt=.04-.19*drive, pole=.03+.47*drive;
    const cx=35+2*cos(phase), cy=-25-16*lift;
    const skin=second?'#bd561c':'#cf641f', edge='#421724';
    const blouse=second?'#13624d':'#143969', cloth=second?'#cd3e1e':ivory;
    function hand(n) {return [cx-sin(pole)*n,cy-cos(pole)*n]}
    function reach(h,near) {
      const sx=30*sin(tilt)+(near?-5:7), sy=-58;
      const ax=h[0]-sx, ay=h[1]-sy, length=Math.hypot(ax,ay);
      const bend=Math.sqrt(Math.max(0,24*24-length*length/4));
      const ex=sx+ax*.5-ay/length*bend, ey=sy+ay*.5+ax/length*bend;
      function part(x1,y1,x2,y2,d) {
        c.save();c.translate(x1,y1);
        c.rotate(Math.atan2(y2-y1,x2-x1)); c.scale(Math.hypot(y1-y2,x1-x2)/24,1);
        paint(c,d,skin,edge,.8);
        c.restore();
      }
      part(sx,sy,ex,ey,'M-4 -2 Q2 -8 12 -5 L24 -3 C29 -3 28 4 24 4 Q15 3 9 6 Q-5 6 -4 -2Z');
      part(ex,ey,h[0],h[1],'M-2 -3 Q5 -6 16 -3 L24 -2.5 L24 3 Q14 3 6 4 C3 5 -2 4 -3 2');
      c.save(); c.translate(...h); c.rotate(-pole);
      paint(c,'M-4 -2 Q-3 -6 1 -5 L5 -4 Q7 0 4 4 L1 5 Q-5 4 -4 -2Z',skin,edge,.8);
      paint(c,'M0 -2 L5 -1 M1 0 L5 1',null,edge,.65);
      c.restore();
    }
    c.save(); c.translate(x,0);
    c.save(); c.translate(0,-27);c.rotate(tilt);
    paint(c,'M-14 4Q-10 -4 -14 -17 C-22 -35 -8 -35 -5 -38 L-4 -48 L6 -48 L6 -38 Q19 -35 13 -22 Q10 -13 12 1Z',skin,edge,1);
    paint(c,'M-12 -34 Q-9 -37 -6 -37 Q-4 -21 16 -9 L12 0 Q-7 -11 -12 -34Z',blouse,edge,.8);
    paint(c,'M-7 -37 Q-5 -22 14 -9',null,gold,1.15);
    c.save(); c.translate(1,-47);c.rotate(-tilt*.8);
    paint(c,'M-9 -8 Q0 -17 10 -10 L11 -5 L15 0 Q15 1 12 1 L12 4 L11 5 Q12 9 8 9 Q1 10 -5 5 Q-12 1 -9 -8Z',skin,edge,.92);
    paint(c,'M-8 6 C-23 3 -17 -15 -7 -16 C3 -20 11 -14 11 -8 Q6 -11 3 -7 L1 -1 Q-3 -5 -4 2Z','#1e111a',edge,.85);
    paint(c,'M4 -5 Q7 -8 11 -6 Q7 -6 4 -5 M4 -3 Q9 -6 10 -3 Q8 -1 4 -3',edge);
    spot(c,8.6,-3.3,.63,'#fff0ca');
    paint(c,'M6 3 Q10 0 13 3 Q9 2 6 3',edge);
    if(second) {
      spot(c,-14,-5,6.2,'#251423');
      paint(c,'M-15 -6 Q-8 -11 8 -14 L11 -10 Q0 -11 -13 -2Z',gold,edge,.9);
    } else {
      paint(c,'M-12 -7 Q-25 -9 -29 -2 Q-34 3 -39 1 Q-36 7 -30 5 Q-22 5 -13 -1Z',ivory,edge,.8);
      paint(c,'M-16 -7 Q-12 -18 -5 -17 Q6 -19 11 -10 Q4 -12 -9 -2 Q-15 0 -16 -7Z',ivory,edge,.85);
      paint(c,'M-16 -4 Q-5 -15 4 -15 L6 -14 Q-6 -11 -14 -1Z','#bb2e1f');
    }
    spot(c,-2,3.8,1.65,gold,2.3);
    c.restore(); c.restore();
    paint(c,'M-17 -20 Q-23 -26 -12 -36 Q-4 -32 10 -36 C26 -47 39 -39 44 -17Z',cloth,edge,1.1);
    paint(c,'M-10 -31 Q8 -30 22 -38 M1 -25 Q21 -29 25 -37',null,second?gold:rust,1.1);
    c.restore();
    return function drawOar() {
      c.save(); c.translate(x,0);
      c.save(); c.translate(cx,cy); c.rotate(-pole);
      paint(c,'M-1.7 -43Q0 -46 1.7 -43L1.6 18 Q6 25 5 42 Q1 46 -5 42 Q-7 27 -1.6 18Z','#923717',edge,1);
      paint(c,'M-1 -41L-1 18Q-5 31 -4 40',null,'#ffab2b',1.15);
      c.restore();
      reach(hand(39),false); reach(hand(16),true);
      const wakeX=cx+sin(pole)*32;
      if(lift<.85)waterStrokes(c,t,wakeX-18,4,2,15);
      c.restore();
    };
  }
  function canoe(c,t) {
    c.save(); c.lineJoin=c.lineCap='round';
    c.translate(0,1.4*sin(1.78*t)); c.rotate(.008*sin(t*1.75));
    paint(c,'M-195 -40 Q-21 -7 184 -48 L157 -15 L-164 -12Z','#712729',wine,1.5);
    cargo(c);
    const stern=paddler(c,-128,t,false), bow=paddler(c,87,t,true);
    paint(c,'M-211 -67 Q-209 -43 -187 -35 Q-36 -9 157 -38 Q186 -43 192 -65 C196 -86 217 -73 207 -63 Q202 -62 204 -69 Q196 -67 197 -58 Q192 -17 150 -1 L-155 0 Q-207 -14 -211 -67Z',wine,'#260f1b',1.4);
    paint(c,'M-210 -62 Q-210 -44 -189 -33 C-116 -17 52 -18 158 -36 Q188 -40 194 -66 Q198 -78 206 -73 Q211 -70 207 -66',null,gold,2.1);
    paint(c,'M-195 -26 Q-36 9 178 -29 Q159 -9 145 -7 Q-1 4 -156 -6Z','#70242a');
    paint(c,'M-191 -25 Q-31 8 177 -29 M-167 -10 Q-42 9 158 -15',null,'#e18a29',1.15);
    for(let k=0;k<18;k++){
      const x=-171+k*19.3,y=-11-.00039*(x+13)**2;
      c.save();c.translate(x,y);c.rotate(-.00081*(x+13));
      paint(c,'M-7 0L0 -3.1 L7 0 L0 3.1Z',gold);spot(c,0,0,.96,rust);c.restore();
    }
    stern();bow();
    waterStrokes(c,t,-187,1,12,32);
    c.restore();
  }
  return {ship,canoe};
})();
