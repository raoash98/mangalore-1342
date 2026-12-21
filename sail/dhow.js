// The Last Sail. The player and both sheets use the same deck coordinate system.
(() => {
  'use strict';
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  const night='#29132a', plum='#411d38', wood='#691e25', red='#bb321e',
    ivory='#ffeac3', brass='#f5a129', bright='#ffd577';
  const paths=new Map();
  function stroke(c,d,fill,edge,w=1) {
    if(typeof d==='string') {
      if(!paths.has(d)) paths.set(d,new Path2D(d));
      d=paths.get(d);
    }
    if(fill){c.fillStyle=fill;c.fill(d)}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(d)}
  }
  function bead(p,x,y,r,ry=r,a=0) {
    p.moveTo(x+r*cos(a),y+r*sin(a));
    p.ellipse(x,y,r,ry,a,0,pi*2);p.closePath();
  }
  function floret(p,x,y,r) {
    bead(p,x,y,r*.23);
    for(let j=0;j<8;j++) {
      const a=j*pi/4;
      bead(p,x+r*.71*cos(a),y+r*.71*sin(a),r*.32,r*.2,a);
    }
  }

  // Each sheet is cut on three cubic curves. Sample their inward normals to
  // embroider the hems, keeping the pattern attached when the cloth bellies out.
  function cutSheet(main,wind) {
    const edges=main?[
      [7,-15, 65-wind,-131, 145-wind,-197, 245,-246],
      [245,-246, 245+wind,-171, 244+wind,-77, 280,-10],
      [280,-10, 191,1+wind*.5, 66,-8+wind*.45, 7,-15]
    ]:[
      [271,-13, 304-wind,-80, 353-wind,-137, 396,-166],
      [396,-166, 397+wind,-108, 407+wind,-53, 436,-12],
      [436,-12, 383,-4+wind*.53, 324,-7+wind*.48, 271,-13]
    ];
    const [rise,fall,foot]=edges;
    const sheet=new Path2D(), rosettes=new Path2D(), dots=new Path2D(), stripes=[];
    sheet.moveTo(...rise.slice(0,2));
    for(const edge of edges) {
      sheet.bezierCurveTo(...edge.slice(2));
      const hem=new Path2D(); hem.moveTo(...edge.slice(0,2)); hem.bezierCurveTo(...edge.slice(2));
      stripes.push(hem);
    }
    sheet.closePath();
    function at(curve,t,inset) {
      const q=1-t;
      function pos(k) {
        return curve[k]*q*q*q+3*curve[k+2]*q*q*t+3*curve[k+4]*q*t*t+curve[k+6]*t*t*t;
      }
      function slope(k) {
        return (curve[k+2]-curve[k])*q*q+2*(curve[k+4]-curve[k+2])*q*t+(curve[k+6]-curve[k+4])*t*t;
      }
      const a=Math.atan2(slope(1),slope(0));
      return [pos(0)-sin(a)*inset,pos(1)+cos(a)*inset];
    }
    const k=main?1:.83,n=main?24:18;
    for(let j=1;j<n;j++)floret(rosettes,...at(rise,j/n,8.8*k),3.8*k);
    for(let j=1;j<n*1.2;j++)bead(dots,...at(foot,j/(n*1.2),4.7*k),1.44*k);
    const seam=new Path2D();
    seam.moveTo(fall[0]-4,fall[1]);
    seam.bezierCurveTo(fall[2]-9*k,fall[3],fall[4]-10*k,fall[5],fall[6]-23*k,fall[7]+5);
    const fold=new Path2D(seam);
    fold.lineTo(fall[6]+4,fall[7]+6);
    fold.bezierCurveTo(fall[4]+2,fall[5],fall[2]+2,fall[3],fall[0]+2,fall[1]);
    fold.closePath();
    return {sheet,fold,seam,stripes,rosettes,dots,k};
  }
  const frames=[new Map(),new Map()];
  function sheets(t) {
    return frames.map((bank,i)=>{
      // Small, bounded caches of ornamented outlines keep each frame cheap.
      const phase=1.52*t-i*.91;
      const billow=Math.round((sin(phase)*.76+sin(phase*2.2)*.24)*(i?9:14));
      if(!bank.has(billow))bank.set(billow,cutSheet(!i,billow/2));
      return bank.get(billow);
    });
  }
  window.sailMask=function(c,t=0) {
    const outline=new Path2D();
    for(const s of sheets(t))outline.addPath(s.sheet);
    c.clip(outline);
  };
  function unfurl(c,s) {
    const {sheet,fold,seam,stripes,rosettes,dots,k}=s;
    c.save(); c.clip(sheet);
    stroke(c,sheet,ivory);
    stroke(c,fold,'#f5ce97');
    stroke(c,seam,null,'#b47449',1.25);
    stroke(c,stripes[1],null,wood,5*k);
    stroke(c,stripes[2],null,red,15*k);
    stroke(c,stripes[2],null,'#f8c274',4*k);
    stroke(c,dots,ivory);
    stroke(c,stripes[0],null,red,29*k);
    stroke(c,stripes[0],null,'#ffd084',25.5*k);
    stroke(c,stripes[0],null,'#b83220',23*k);
    stroke(c,stripes[0],null,'#fbd587',8*k);
    stroke(c,rosettes,ivory);
    c.restore();
    stroke(c,sheet,null,wood,1.4);
  }
  function ensign(c,t) {
    const ribbon=new Path2D(), braid=new Path2D();
    function point(i,side) {
      const f=i/44;
      return [245+liveLength*f,-253+24*f+(1-f**1.45)*side*10.1
        +sin(12.4*f-3.7*t)*sin(pi*f)*9+f*5*sin(16*f-5.1*t)];
    }
    const liveLength=163+2.8*sin(3.7*t);
    ribbon.moveTo(...point(0,1));
    for(let i=0;i<=44;i++)ribbon.lineTo(...point(i,1));
    for(let i=44;i>=0;i--)ribbon.lineTo(...point(i,-1));
    ribbon.closePath();
    for(const side of [-.78,.78]){
      braid.moveTo(...point(0,side));
      for(let i=1;i<=42;i++)braid.lineTo(...point(i,side));
    }
    for(let i=3;i<34;i+=4) {
      const [x,y]=point(i,0), s=1-i/47;
      braid.moveTo(x-3*s,y);braid.lineTo(x,y-2.4*s);braid.lineTo(x+3*s,y);braid.lineTo(x,y+2.4*s);braid.closePath();
    }
    stroke(c,ribbon,'#d53119','#7d201a',1.3);
    stroke(c,braid,null,brass,1.15);
  }
  function finial(c,x,y,k) {
    c.save();c.translate(x,y);c.scale(k,k);
    stroke(c,'M-4 2V-14L-8 -17Q-10 -21 0 -30Q10 -21 8 -17L4 -14V2Z',brass,wood,1.5);
    stroke(c,'M-1 -26 Q-7 -21 -4 -18 Q-1 -16 -1 -26Z',bright);
    for(let j=0;j<3;j++) {
      stroke(c,'M-7 1 Q-9 -5 0 -5 Q9 -5 7 1 Q1 -1 -7 1Z',brass,wood,1.35);
      c.translate(0,-4.6);
    }
    c.restore();
  }
  function cargo(c) {
    for(const [x,y,a] of [[26,-14,-.07],[64,-11,.1],[41,-34,.065],[402,-13,-.08]]) {
      c.save();c.translate(x,y);c.rotate(a);
      stroke(c,'M-21 8 Q-24 -10 -13 -12 Q-4 -14 15 -12 Q25 -11 21 12 Q0 17 -21 12Z','#ba6223',wood,1.5);
      stroke(c,'M-22 0 Q-2 -4 21 -1 M-9 -13 Q-15 -4 -10 13 M11 -12 Q7 0 10 13',null,wood,3.5);
      stroke(c,'M-22 -1 Q0 -5 22 -2 M-8 -13 Q-14 -3 -9 13 M12 -12 Q8 0 11 13',null,'#ffd179',1.6);
      c.restore();
    }
    for(const [x,k] of [[90,.75],[378,.89],[428,1.15]]) {
      c.save();c.translate(x,-12*k);c.scale(k,k);
      stroke(c,'M-7 -15 Q-6 -11 -12 -6 Q-19 3 -8 14 H9Q18 1 12 -6Q6 -10 8 -15Z','#a5331a',wood,1.25);
      stroke(c,'M-8 -14 Q-14 -19 0 -19 Q14 -19 9 -14 Q0 -11 -8 -14Z',night,brass,1.25);
      stroke(c,'M-13 -4 Q0 0 13 -4 M-14 0 Q-2 4 14 0',null,brass,1.4);
      c.restore();
    }
  }
  const hull='M-49 -35 Q-36 -40 -18 -33 C-10 -26 -26 -10 0 0 H440 C463 -5 444 -36 460 -49 C475 -64 493 -48 489 -31 C467 -24 474 40 401 74 H58 Q-8 58 -25 -9 Q-30 -23 -48 -24Z';
  const goldwork=(()=>{
    const stamps=new Path2D(),inlays=new Path2D(),fasteners=new Path2D();
    for(let i=0;i<=16;i++) {
      const x=17+25.5*i, y=34-14*((x-221)/214)**2;
      const a=(221-x)*.00061;
      function pos(u,v) {return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]}
      if(i%4===0) floret(stamps,x,y,9.5);
      else {
        stamps.moveTo(...pos(-10,0));stamps.lineTo(...pos(0,-6));
        stamps.lineTo(...pos(10,0));stamps.lineTo(...pos(0,6));stamps.closePath();
        bead(inlays,x,y,3.9,2.4,a);
      }
      if(i<16)bead(stamps,...pos(12.8,0),1.22);
      if(i>0&&i<16)bead(fasteners,x,y+22,1.8);
    }
    return {stamps,inlays,fasteners};
  })();
  function planks(c) {
    stroke(c,hull,night,'#210f1e',1.8);
    c.save();c.clip(paths.get(hull));
    stroke(c,'M-35 -32 Q-12 12 30 24 Q229 55 428 20 Q462 14 479 -24 Q453 41 394 67 H76 Q4 54 -35 -32Z',plum);
    stroke(c,'M-9 -9 C14 9 408 6 446 -8 Q456 -9 485 -38 Q462 9 425 11 Q214 21 24 11 Q7 10 -9 -9Z','#722530');
    stroke(c,'M-16 -12 C11 15 417 11 443 0 C470 -7 449 -50 475 -51',null,brass,2.1);
    stroke(c,'M-17 -17 C-6 9 6 9 17 11 Q215 36 426 10 Q456 8 470 -23 M-5 14 Q10 32 27 33 Q220 56 414 34 Q438 32 454 11',null,'#e19029',1.7);
    stroke(c,'M14 35 C44 59 387 69 432 33 M51 66 Q228 72 413 63',null,'#a34a2e',1.25);
    stroke(c,goldwork.stamps,'#ffb027');
    stroke(c,goldwork.inlays,'#a53727');
    stroke(c,goldwork.fasteners,'#ca6726');
    stroke(c,'M-47 -33 L-24 -30 Q-22 6 6 23 Q-19 12 -29 -20 Q-34 -25 -48 -26Z','#63232c');
    stroke(c,'M452 -12 Q470 -22 472 -40 Q490 -43 480 -30 C463 -13 473 7 440 13Z','#651e2a');
    c.restore();
    // The rail remains straight between x=0 and x=440 for the runner.
    stroke(c,'M-48 -34 Q-33 -39 -19 -32 Q-20 -4 0 0 H440 Q457 -3 455 -30',null,brass,3.5);
    stroke(c,'M0 -.4 H440',null,bright,1.35);
    stroke(c,'M-48 -26L-25 -22 M-23 -17Q-13 5 1 8',null,brass,2);
    // A curling brass cap and a small painted eye on the raised prow.
    stroke(c,'M444 6 C458 -5 451 -32 461 -46 C471 -62 492 -49 486 -34 Q481 -24 471 -30 Q463 -37 472 -41 Q479 -44 479 -37 C479 -33 474 -34 475 -37 C470 -36 475 -30 480 -34 C488 -44 474 -51 468 -43 Q462 -38 461 -27 Q458 -4 444 6Z',brass,wood,1);
    stroke(c,'M454 -6 Q466 -14 465 -24 C482 -24 475 -5 454 -6Z',brass);
    stroke(c,'M457 -8 Q466 -19 471 -16 Q470 -9 457 -8Z',night);
    stroke(c,'M460 -40 C467 -54 480 -55 485 -43',null,bright,1.55);
  }
  window.sailDhow=function(c,t=0) {
    c.save();
    c.lineCap=c.lineJoin='round';
    const [main,fore]=sheets(t);
    stroke(c,'M-23 -25 Q91 -179 245 -248 Q295 -189 396 -168 Q431 -85 465 -32 M396 -165 Q332 -81 232 0 M245 -242 Q238 -113 343 -2',null,wood,1.35);
    stroke(c,'M244 -251 L237 -1 M396 -167 L401 -1',null,night,5);
    stroke(c,'M243 -247 L236 -1 M395 -165 L400 -1',null,brass,1.75);
    unfurl(c,fore);
    unfurl(c,main);
    ensign(c,t);
    finial(c,245,-245,.67);finial(c,396,-165,.61);
    cargo(c);
    planks(c);
    c.restore();
  };
})();
