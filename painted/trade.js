/* The cargo ledger — three small illustrated puzzles. */
(function () {
  'use strict';
  const gold = '#f1bb4c', light = '#fff0b6', ink = '#492116', madder = '#bc3b1f';
  const svg = (w,h,art) => `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const rand = n => Math.floor(Math.random()*n);
  const cue = k => window.folioAudio?.cue(k);
  function flower(x,y,r=1,colour=gold){
    return `<g transform="translate(${x} ${y}) scale(${r})" stroke="${ink}" stroke-width="1">${repeat(8,i=>`<ellipse cy="-7" rx="3.4" ry="6.8" transform="rotate(${i*45})" fill="${colour}"/>`)}<circle r="4.7" fill="${madder}"/><circle r="2.2" fill="${light}"/></g>`;
  }
  function weight(n,on){
    return svg(70,70,`<g stroke="${ink}" stroke-width="1.8">
      <path fill="${gold}" d="M24 24Q22 19 27 16L29 12Q25 6 35 5Q45 6 41 12L43 16Q48 19 46 24Z"/>
      <path d="M28 13H42M26 18H44" fill="none"/>
      <path d="M17 21H53L62 58L66 61V66H4V61L8 58Z" fill="${on?'#a3331d':'#e9af48'}"/>
      <path d="M18 23L10 58H16L22 23M5 61H64M29 9H38" fill="${on?'#cd6334':'#ffe8a2'}" stroke="${on?gold:ink}" stroke-width="1"/>
      <path d="M52 23L60 58H53L49 23Z" stroke="none" fill="${on?'#632313':'#c97828'}"/>
      <circle cx="35" cy="41" r="16" fill="${on?'#74212a':'#f9d373'}" stroke="${on?gold:ink}"/>
      <text x="35" y="50" text-anchor="middle" font-family="Georgia,serif" font-size="26" font-weight="bold" stroke="none" fill="${on?light:ink}">${n}</text></g>`);
  }
  function scales(){
    const tray = `<path d="M-56 80L0 0L56 80M0 0V81" fill="none" stroke="${ink}" stroke-width="2"/>
      <path d="M-56 80Q-42 105 0 106Q43 105 56 80Z" fill="${gold}" stroke="${ink}" stroke-width="2"/>
      <path d="M-47 88Q0 97 47 88L38 95Q0 110 -38 95Z" fill="${madder}"/>
      <path d="M-56 82H56M-42 88Q0 96 42 88" fill="none" stroke="${light}" stroke-width="2"/>
      ${repeat(7,i=>`<circle cx="${i*10-30}" cy="${98-(3-i)**2*.52}" r="1.6" fill="${light}"/>`)}
      <circle r="6" fill="${gold}" stroke="${ink}" stroke-width="2"/><circle r="2" fill="${madder}"/>`;
    const spice = `<path d="M-50 79Q0 21 50 79Z" fill="#241e21" stroke="${ink}"/>${repeat(7,i=>repeat(14-2*i,j=>{
      const x=(j+i-6.5)*6.15, y=76-i*4.25+1.2*Math.sin(j*8+i*19);
      return `<circle cx="${x}" cy="${y}" r="3.4" fill="#292128" stroke="#110f12"/><circle cx="${x-.9}" cy="${y-1}" r=".83" fill="#c29965"/>`;
    }))}`;
    return svg(400,205,`<ellipse cx="200" cy="195" rx="80" ry="4" fill="#7f3b1b" opacity=".19"/>
    <g stroke="${ink}" stroke-width="2">
     <path fill="${gold}" d="M149 193V187L172 182L184 170L192 167L196 60L189 50L197 29L193 19L200 4L207 19L203 29L211 50L204 60L208 167L216 170L228 182L251 187V193Z"/>
     <path d="M186 170H214L221 177H179ZM151 187H249M191 132H209V137H191ZM192 91H208V96H192Z" fill="${madder}"/>
     <path d="M199 62L197 165M161 190H226" stroke="${light}"/>
     <g class="tr-beam" style="transform-origin:200px 46px"><path fill="${madder}" d="M62 43L164 38L199 32L236 38L338 43V49L234 51L199 60L165 51L62 49Z"/>
     <path d="M67 46L171 43H229L333 46" stroke="${gold}" fill="none"/>
     ${repeat(10,i=>`<path d="M${90+22*i} 44l4 -4 4 4-4 5Z" fill="${light}" stroke-width=".8"/>`)}</g></g>
     ${flower(200,46,1.36)}
     <g class="tr-tray tr-left">${spice}${tray}</g>
     <g class="tr-tray tr-right"><g class="tr-load"></g>${tray}</g>`);
  }
  const motifNames=['Lotus','Fish','Sun','Leaf'];
  function motif(i){
    const art=[
      `<path d="M40 61Q19 64 5 35Q23 34 40 46Q58 34 75 35Q62 64 40 61Z" fill="#418776"/>
      <path d="M40 61Q16 54 16 20Q32 21 40 46Q49 21 64 20Q65 54 40 61Z" fill="${madder}"/>
      <path d="M40 62Q14 34 40 8Q66 35 40 62Z" fill="#f8d5a3"/><path d="M40 51Q27 33 40 20Q53 33 40 51Z" fill="${madder}"/>
      <path d="M22 67Q40 61 58 67M32 71H48" fill="none"/>`,
      `<path fill="${madder}" d="M45 33Q33 10 22 14L24 32M45 47Q33 70 22 66L24 48M54 40L73 21Q67 40 73 59Z"/>
      <path fill="#69a4a1" d="M7 40Q24 12 58 40Q25 68 7 40Z"/>
      <path d="M23 28Q35 40 23 51M33 29L40 40L33 51M42 32L48 40L42 48" fill="none"/>
      <circle cx="18" cy="38" r="4" fill="${ink}" stroke="${light}"/>`,
      `<g transform="translate(40 40)">${repeat(12,a=>`<path d="M-4 -21L0 -34L4 -21Z" fill="${gold}" transform="rotate(${a*30})" stroke-width="1"/>`)}
      <circle r="17" fill="${madder}"/><circle r="11" fill="${gold}"/><circle r="5" fill="${light}" stroke="none"/></g>`,
      `<path d="M10 69Q30 65 20 45Q10 18 65 10Q56 22 59 39Q62 66 29 58Q23 68 10 69" fill="#41775d"/>
      <path d="M17 65L55 21M31 48L28 34M31 48L49 47M42 35L40 25M42 35L52 35" stroke="${light}" fill="none"/>`
    ];
    return svg(80,80,`<g stroke="${gold}" stroke-width="2.25">${art[i]}</g>`);
  }
  function tile(elbow){
    const path=elbow?'M40 0V18Q40 40 62 40H80':'M40 0V80';
    return svg(80,80,`<rect width="80" height="80" class="tr-box"/><rect x="4" y="4" width="72" height="72" fill="none" stroke="#ffce76" stroke-width="1"/>
      ${repeat(4,i=>`<g transform="rotate(${i*90} 40 40)"><path d="M8 8H24L9 23Z" fill="#792420"/><circle cx="13" cy="13" r="2.5" fill="#f9da86"/></g>`)}
      <g class="tr-tile" fill="none"><path d="${path}" stroke="#562616" stroke-width="31"/><path d="${path}" stroke="#e8aa45" stroke-width="27"/>
      <path d="${path}" stroke-width="19" class="tr-water"/><path d="${path}" stroke-width="2" class="tr-ripple"/>
      ${elbow?flower(25,55,.82):''}</g>`);
  }
  function side(well){
    const art=well?`<path d="M9 37V11H14V37M56 37V11H61V37M7 8H63V13H7Z" fill="#984220"/>
      <path d="M33 8V38M25 6V16M29 6V16M37 6V16M41 6V16" stroke-width="2.6"/>
      <path d="M6 36H64V62Q35 78 6 62Z" fill="${madder}"/>
      <path d="M6 50Q35 65 64 50M22 46V56M50 46V56M36 57V69" stroke="${gold}" stroke-width="1.6" fill="none"/>
      <ellipse cx="35" cy="36" rx="30" ry="11" fill="#f0ac46"/><ellipse cx="35" cy="36" rx="24" ry="7" fill="#225979"/>
      <path d="M15 36Q24 32 32 36T52 36" fill="none" stroke="${light}"/>`:`<path d="M33 12H55Q47 20 57 28Q79 43 55 68H32Q9 42 31 28Q40 20 33 12Z" fill="${madder}"/>
      <ellipse cx="44" cy="11" rx="15" ry="4" fill="${gold}"/>
      <path d="M31 27Q44 31 57 27M22 42Q44 48 66 42M26 57Q44 64 62 57M32 65Q44 69 56 65" stroke="${light}" fill="none"/>
      ${flower(44,43,.87)}`;
    return `<div class="tr-side">${svg(80,80,`<g stroke="${ink}" stroke-width="2"><path d="${well?'M57 40H80':'M0 40H27'}" stroke="#1f5476" stroke-width="17"/>${art}</g>`)}<span>${well?'Well':'Jar'}</span></div>`;
  }
  function runTrade(index,host,finish){
    let done=false,closed=false,timer;
    const $=s=>host.querySelector(s);
    host.classList.add('trade');
    function view(place,title,desc,body){
      host.innerHTML=`<div class="tr-body">
       <div class="tr-step">${place}</div>
       <h2>${title}</h2>
       <p>${desc}</p>${body}
       <div class="tr-status" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>`;
    }
    const say=msg=>{$('.tr-status').textContent=msg};
    function win(msg){
      if(done||closed)return;
      done=true;
      $('.tr-body').classList.add('tr-ok');
      say(msg);
      timer=setTimeout(()=>{if(!closed)finish()},960);
    }
    function pieceAction(action){
      return () => {if(!closed&&!done)action()};
    }
    if(index===0){
      const weights=[1,2,3,5,8],target=9+rand(10),on=weights.map(()=>false);
      view('Spice store','Weigh the pepper',`The pepper weighs ${target} measures. Add or remove brass weights to level the beam.`,
       `<div class="tr-balance">${scales()}</div><div class="tr-pieces">${weights.map(n=>`<button type="button" aria-label="${n} ${n===1?'measure':'measures'}" aria-pressed="false">${weight(n,false)}</button>`).join('')}</div>`);
      const buttons=[...host.querySelectorAll('.tr-pieces button')];
      function weigh(){
        const load=weights.filter((n,i)=>on[i]),sum=load.reduce((a,b)=>a+b,0);
        const delta=Math.sign(sum-target)*Math.min(32,Math.abs(sum-target)*5+6);
        const shift=138-Math.sqrt(138*138-delta*delta);
        $('.tr-beam').style.transform=`rotate(${Math.asin(delta/138)}rad)`;
        $('.tr-left').style.transform=`translate(${62+shift}px,${46-delta}px)`;
        $('.tr-right').style.transform=`translate(${338-shift}px,${46+delta}px)`;
        $('.tr-load').innerHTML=load.map((n,j)=>{
          const x=(j-(load.length-1)*.5)*19;
          return `<path d="M${x-8} 79v-9l5 -3v-4h6v4l5 3v9Z" fill="${gold}" stroke="${ink}" stroke-width="1.5"/><path d="M${x-6} 73h12" stroke="${madder}" stroke-width="3"/>`;
        }).join('');
        if(sum===target)win('Balanced! Pepper packed.');
        else say(`${sum} of ${target} measures${sum>target?' · Too heavy':''}`);
      }
      buttons.forEach((b,i)=>{b.onclick=pieceAction(()=>{
        on[i]=!on[i]; b.setAttribute('aria-pressed',String(on[i]));b.innerHTML=weight(weights[i],on[i]);cue('pick');weigh()
      })});
      weigh();
    }else if(index===1){
      const pattern=[rand(4)];
      for(let i=1;i<4;i++)pattern.push((pattern[i-1]+1+rand(3))%4);
      const guess=[];
      view('Cloth market','Find the indigo cloth','Remember the four motifs from left to right.',
        `<div class="tr-cloth"><div class="tr-print" role="img"></div></div>
          <button type="button" class="tr-begin">Begin</button>
          <div class="tr-palette" hidden><div class="tr-print">${motifNames.map((n,i)=>`<button type="button">${motif(i)}${n}</button>`).join('')}</div>
          <button type="button" class="tr-study">See the pattern again</button></div>`);
      const panel=$('.tr-cloth .tr-print'),begin=$('.tr-begin'),palette=$('.tr-palette');
      const buttons=[...palette.querySelectorAll('.tr-print button')];
      function draw(study){
        const seq=study?pattern:guess;
        panel.setAttribute('aria-label',seq.length?seq.map(i=>motifNames[i]).join(', '):'Four blank spaces');
        panel.innerHTML=repeat(4,i=>i<seq.length?`<span>${motif(seq[i])}</span>`:`<span class="tr-empty ${i===seq.length?'tr-cur':''}"></span>`);
      }
      function study(){
        guess.length=0;
        $('.tr-body p').textContent='Remember the four motifs from left to right.';
        palette.hidden=true;begin.hidden=false;draw(true);say('');
      }
      study();
      begin.onclick=pieceAction(()=>{
        begin.hidden=true;palette.hidden=false;
        $('.tr-body p').textContent='Choose the motifs in the order you saw them.';
        draw(false);buttons[0].focus();say('Choose the first motif.');
      });
      $('.tr-study').onclick=pieceAction(()=>{study();begin.focus()});
      buttons.forEach((b,i)=>{b.onclick=pieceAction(()=>{
        if(pattern[guess.length]!==i){
          cue('miss');guess.length=0;draw(false);say('Try again from the start.');return;
        }
        guess.push(i);cue('pick');draw(false);
        if(guess.length===4)win('A match! Indigo cloth packed.');
        else say(`${motifNames[i]} · ${guess.length} of 4`);
      })});
    }else{
      // Bit order goes clockwise from north. A wet joint needs two open ends.
      const start=[3,3,5,3,5,3,5,3,3];
      const rotations=start.map((m,i)=>i===3||i===5?rand(2)*2:rand(m===3?4:2));
      rotations[3]=rand(2); // source initially shut
      rotations[5]=2+rand(2); // outlet initially shut
      view('Courtyard well','Fill the water jar','Turn the channels to carry water from the well to the jar.',
       `<div class="tr-court">${side(true)}<div class="tr-grid">${start.map(m=>`<button type="button">${tile(m===3)}</button>`).join('')}</div>${side(false)}</div>`);
      const tiles=[...host.querySelectorAll('.tr-grid button')];
      function flow(){
        const masks=start.map((m,i)=>((m<<(rotations[i]%4))|(m>>(4-rotations[i]%4)))&15);
        const wet=new Set();
        if(masks[3]&8)wet.add(3);
        for(const j of wet){
          [-3,1,3,-1].forEach((delta,k)=>{
            const n=j+delta;
            if(n<0||n>=9||Math.abs(j%3-n%3)>1)return;
            if((masks[j]&(1<<k))&&(masks[n]&(1<<((k+2)%4))))wet.add(n);
          });
        }
        const dirs=['up','right','down','left'];
        tiles.forEach((b,i)=>{
          const ends=dirs.filter((d,k)=>masks[i]&(1<<k)).join(' and ');
          b.setAttribute('aria-label',`Row ${Math.floor(i/3)+1}, column ${1+i%3}. Open ${ends}. ${wet.has(i)?'Water here. ':''}Turn clockwise.`);
          b.classList.toggle('tr-flow',wet.has(i));
          b.querySelector('.tr-tile').style.transform=`rotate(${rotations[i]*90}deg)`;
        });
        if(wet.has(5)&&(masks[5]&2))win('Fresh water aboard!');
        else if(wet.size)say(`Water reaches ${wet.size} ${wet.size===1?'tile':'tiles'}.`);
        else say('Start beside the well.');
      }
      tiles.forEach((b,i)=>{b.onclick=pieceAction(()=>{rotations[i]++;cue('pick');flow()})});
      flow();
    }
    const root=$('.tr-body');
    return ()=>{
      if(closed)return;closed=true;clearTimeout(timer);
      if(root.parentElement===host){root.remove();host.classList.remove('trade')}
    };
  }
  window.runTrade=runTrade;
})();
