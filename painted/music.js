/* Mangalore 1342 • music and foley. Everything is made here on first use. */
(function () {
  'use strict';
  const random = Math.random, choose = list => list[Math.floor(random() * list.length)];
  const ratios = [1, 9/8, 5/4, 3/2, 5/3];
  const pitch = n => 146.83 * ratios[(n%5+5)%5] * 2 ** Math.floor(n/5);
  let place = 0, active = false, ac, main, room, noise, strings, pipe;
  let timer, muteTimer, serial = 0, stepAt = -1, foot = 0, cueAt = -1;
  let next = 0, lapAt = 0, birdAt = 0, beat = 0, cycle = 0, phrase, pulse;

  // Sum damped, slightly inharmonic string modes once. Faster overtones die
  // first, leaving the slowly beating pair at the tonic to ring under the reed.
  function stringSample(f) {
    const sr = Math.min(32000, ac.sampleRate), len = Math.floor(3.9*sr);
    const b = ac.createBuffer(1, len, sr), x = b.getChannelData(0);
    const strengths = [.123,.52,.222,.146,.056,.078,.031,.052,.036,.014,.019,.009];
    strengths.forEach((strength, k) => {
      const hz = f * (k ? k*(1+.00014*(k*k-1)) : 1.0031);
      const angle = Math.PI*2*hz/sr, tau = .835 / (1+.104*k*k);
      const damp = Math.exp(-1/(tau*sr)), c = 2*damp*Math.cos(angle), d = damp*damp;
      let prev = -Math.sin(angle)*strength, v = 0;
      for (let i=0, end=Math.min(len, Math.ceil(8*sr*tau)); i<end; i++) {
        x[i] += v;
        const w = c*v - d*prev;
        prev = v;
        v = w;
      }
    });
    for (let i=0; i<len; i++) {
      if (i<.018*sr) x[i] += (random()-.5)*.09*(1-i/(.018*sr));
      x[i] *= Math.min(1,i/(sr*.0028),(len-i)/(sr*.31));
    }
    return b;
  }
  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    ac = new Context();
    main = ac.createGain();
    main.gain.value = 0;
    main.connect(ac.destination);
    const sr = ac.sampleRate;
    noise = ac.createBuffer(1, Math.ceil(sr*3.6), sr);
    const buf = noise.getChannelData(0);
    for (let k=0;k<buf.length;k++) buf[k] = random()*2-1;
    room = null;
    if (ac.createConvolver) {
      const ir = ac.createBuffer(2, Math.floor(sr*1.42), sr);
      for (let i=0;i<2;i++) {
        const x = ir.getChannelData(i);
        for (let j=Math.floor(sr*.037); j<x.length; j++)
          x[j]=(random()-.5)*(1-j/x.length)**4;
      }
      room = ac.createConvolver();
      room.buffer = ir;
      const wet = ac.createGain();
      wet.gain.value = .164;
      room.connect(wet);
      wet.connect(main);
    }
    strings = [-5,0,5,10].map(n => stringSample(pitch(n)));
    pipe = ac.createPeriodicWave(new Float32Array(6), new Float32Array([0,1,.22,.091,.018,.026]));
    cycle=beat=0;
    next=ac.currentTime+.09;
    lapAt=next;
    birdAt=next+2+random()*4;
    stepAt=cueAt=-1;
  }
  function voice(node, level, pan, wet=true) {
    const g = ac.createGain();
    g.gain.value = level;
    node.connect(g);
    let out = g;
    if (ac.createStereoPanner && pan) {
      out=ac.createStereoPanner();
      out.pan.value=pan;
      g.connect(out);
    }
    out.connect(main);
    if (room && wet) out.connect(room);
    return g.gain;
  }
  function env(g,t,a,d,vol) {
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(vol,t+a);
    g.exponentialRampToValueAtTime(.00001,t+d);
  }
  function pluck(n,t,vol,pan=0) {
    const s = ac.createBufferSource(), reg = Math.max(-1,Math.min(2,Math.round(n/5)));
    s.buffer = strings[reg+1];
    s.playbackRate.value = pitch(n)/pitch(reg*5) * (.999+random()*.002);
    voice(s,vol,pan);
    s.start(t);
  }
  function breath(t, length, centre, vol, pan=0, q=.84, endHz=centre, attack=.04) {
    const s=ac.createBufferSource(), f=ac.createBiquadFilter();
    s.buffer=noise;
    f.type='bandpass';
    f.Q.value=q;
    f.frequency.setValueAtTime(centre,t);
    f.frequency.exponentialRampToValueAtTime(endHz,t+length);
    s.connect(f);
    const v=voice(f,0,pan,false);
    v.setValueAtTime(0,t);
    v.linearRampToValueAtTime(vol,t+attack);
    v.exponentialRampToValueAtTime(.00001,t+length);
    s.start(t,random()*Math.max(.01,3.58-length),length);
  }
  function bead(t, hz, end, d, v, pan=0) {
    const s = ac.createOscillator();
    s.frequency.setValueAtTime(hz,t);
    s.frequency.exponentialRampToValueAtTime(end,t+Math.min(.082,d*.55));
    env(voice(s,0,pan),t,.005,d,v);
    s.start(t);
    s.stop(t+d+.01);
  }
  function flute(n, from, t, d, v) {
    const s=ac.createOscillator(), f=pitch(n);
    s.setPeriodicWave(pipe);
    s.frequency.setValueAtTime(from===n ? f*.95 : pitch(from),t);
    s.frequency.exponentialRampToValueAtTime(f*1.006,t+.084);
    s.frequency.linearRampToValueAtTime(f,t+.147);
    for(let u=.23;u<d-.075;u+=.058)
      s.frequency.linearRampToValueAtTime(f*(1+.006*Math.sin(30*u)),t+u);
    s.frequency.linearRampToValueAtTime(f*.984,t+d);
    const g=voice(s,0,.17);
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(v,t+.082);
    g.linearRampToValueAtTime(v*.76,t+d*.7);
    g.linearRampToValueAtTime(0,t+d);
    breath(t,d,2050,v*.41,.16,.63,1420,.072);
    s.start(t);
    s.stop(t+d+.01);
  }
  function drum(t, high, v) {
    const p=high?-.14:-.26;
    bead(t,high?284:143,high?233:91,high ? .32 : .68,v,p);
    bead(t,high?536:313,high?499:271,.18,v*.37,p);
    breath(t,.129,high?1930:882,v*.285,p,.66,530,.003);
  }

  // Short answering phrases. Note onsets are on a 16-pulse cycle, with
  // small changes to spacing, ornamentation and instrumentation on each pass.
  const lines = [
    [[0,0],[3,2],[4,3],[7,5],[9,4],[10,3],[13,2]],
    [[0,3],[2,4],[3,5],[6,7],[9,6],[11,5],[14,3]],
    [[0,5],[3,4],[5,2],[6,3],[10,1],[12,0]],
    [[0,2],[2,1],[3,2],[6,3],[8,4],[9,3],[12,5]],
    [[0,5],[4,6],[7,8],[8,7],[11,6],[12,5]],
    [[0,3],[2,2],[5,1],[7,0],[10,1],[11,2],[14,0]]
  ];
  function music(t) {
    if (!beat) {
      pulse=[.47,.394,.512][place]+random()*.027;
      phrase=choose(lines.filter(p=>p!==phrase));
      pluck(-5,t,.176,-.32);
    }
    if(beat===8) pluck(-2,t,.105,.29);
    const j=phrase.findIndex(pair=>pair[0]===beat);
    if (j>=0) {
      const n=phrase[j][1], rest=(phrase[j+1]?.[0] ?? 16)-beat;
      const answer = cycle%3===1 || (place===2 && cycle%3===2);
      const at=t+random()*.018;
      if (answer) {
        const up = phrase.some(pair=>pair[1]<3) ? 5 : 0;
        const last=j ? phrase[j-1][1] : n;
        flute(n+up, Math.abs(last-n)===1 ? last+up : n+up,at,Math.min(1.62,rest*pulse*.94),.054+random()*.009);
      } else {
        pluck(n,at,.104+.048*random(),-.105);
        if (rest>2 && random()<.27) pluck(n+5,at+.084,.036,.22);
      }
    }
    if (place===1 || (place===0 && cycle%3!==1)) {
      if (beat===0 || beat===8 || (beat===12 && random()<.48))
        drum(t,false,place===1 ? .089 : .066);
      if ([3,6,10,13,15].includes(beat) && random()<(place===1 ? .76 : .29))
        drum(t+random()*.026,true,.034+random()*.013);
    }
    beat=(beat+1)%16;
    if (!beat) cycle++;
    next=t+pulse;
  }
  function pump() {
    if (!active || document.hidden || ac.state!=='running') return;
    const now=ac.currentTime;
    if (next<now) next=now+.02;
    if (next<now+.245) music(next);
    if (now+.21>lapAt) {
      const t=now+.043, bank=place===0;
      breath(t,3.14,bank?475:1530,bank ? .096 : .023,-.39,.58,bank?1250:672,.72);
      if (bank) breath(t+.41,1.78,2320,.023,-.54,.83,790,.26);
      lapAt=t+1.48+random()*(bank?1.04:2.35);
    }
    if (now+.16>birdAt) {
      const p=random()*1.43-.7, h=1360+random()*661, t=now+.037;
      bead(t,h,h*1.3,.252,.021,p);
      bead(t+.187,h*1.23,h*.936,.302,.018,p);
      birdAt=t+6+random()*(place===2?10:22);
    }
  }
  function cue(name) {
    if (!active || !ac || document.hidden || ac.state!=='running') return;
    const t=ac.currentTime+.018;
    if (name==='step') {
      if (t-stepAt<.133) return;
      stepAt=t;
      const p=(foot++%2?1:-1)*.096;
      breath(t,.197,place===2?1110:757,.103,p,.58,366,.01);
      bead(t,146+random()*18,81,.163,.046,p);
      return;
    }
    if (t-cueAt<.058 && name!=='win' && name!=='depart') return;
    cueAt=t;
    if (name==='open') {
      breath(t,.392,3710,.054,0,.75,1370,.061);
      pluck(5,t+.04,.16);
    } else if (name==='miss') {
      drum(t,false,.113);
      bead(t+.059,237,184,.294,.052);
    } else if (name==='pick') {
      pluck(7,t,.191);
      pluck(10,t+.111,.137,.17);
    } else if (name==='win' || name==='depart') {
      const notes=name==='win'?[3,5,7,8,10]:[0,3,5,6,8,7,5];
      notes.forEach((n,i)=>pluck(n,t+i*(name==='win' ? .109 : .189),.182,(i-2)*.087));
      if (name==='depart') flute(10,9,t+1.09,1.58,.071);
    }
  }

  function pause(immediate) {
    clearInterval(timer);
    clearTimeout(muteTimer);
    if (!ac || ac.state==='closed') return;
    main.gain.cancelScheduledValues(ac.currentTime);
    main.gain.setTargetAtTime(0,ac.currentTime,.024);
    const stop=()=>{ if (ac.state!=='closed') ac.suspend().catch(()=>{}); };
    if (immediate) stop();
    else muteTimer=setTimeout(stop,150);
  }
  async function play() {
    const key=++serial;
    clearTimeout(muteTimer);
    clearInterval(timer);
    if (document.hidden) return active;
    try {
      if (!ac || ac.state==='closed') init();
      await ac.resume();
      if (!active || key!==serial || document.hidden) return active;
      main.gain.cancelScheduledValues(ac.currentTime);
      main.gain.setTargetAtTime(.49,ac.currentTime,.13);
      pump();
      timer=setInterval(pump,126);
    } catch (_) {
      if (key===serial) {
        active=false;
        if (ac && ac.close) ac.close().catch(()=>{});
        ac=null;
      }
    }
    return active;
  }
  document.addEventListener('visibilitychange',()=>{
    if (!active) return;
    if (document.hidden) { serial++; pause(true); }
    else play();
  });
  window.folioAudio={
    async toggle() {
      active=!active;
      if (active) return play();
      serial++;
      pause(false);
      return false;
    },
    scene(id) { if (id===0 || id===1 || id===2) place=id; },
    cue
  };
})();
