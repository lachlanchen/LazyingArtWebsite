// Each lane runs through six equal divisions. The two taps at zero are simultaneous.
export const lanes = Object.freeze({ bun: [0, 3], tea: [0, 2, 4] });
export const speeds = Object.freeze([2400, 2000, 1600]);
export const rounds = 4;
export const warmup = 2;
export const max = rounds * (lanes.bun.length + lanes.tea.length);

export function timeline(ms) {
  if (!speeds.includes(ms)) throw new RangeError('Unknown period');
  const marks = [];
  for (let r = -warmup; r < rounds; r++) {
    for (const [key, slots] of Object.entries(lanes)) {
      slots.forEach(slot => marks.push({key, r, slot, time:(r + slot/6)*ms}));
    }
  }
  return marks.sort((a, b) => a.time - b.time);
}

export function frame(t, ms) {
  const r = Math.floor(t/ms);
  if (r < -warmup) return {phase:'ready'};
  if (r >= rounds) return {phase:'done'};
  const phase = r < 0 ? 'watch' : 'go';
  const frac = (t-r*ms) / ms;
  return {phase, r, frac, step:Math.min(5, Math.floor(frac*6 + 1e-9))};
}

// In a round a press can claim one mark of its own colour at most.
// Extra taps reduce the score so drumming nonstop cannot game the result.
export function practice(ms) {
  const cues = timeline(ms).filter(x => x.r >= 0);
  const tolerance = Math.round(ms / 15);
  const seen = new Set();
  const hits = {bun:0,tea:0};
  let extra = 0;
  function tap(key, t) {
    if (!Object.hasOwn(lanes,key) || !Number.isFinite(t) ||
        t < -tolerance || t >= ms*rounds) return 'outside';
    const target = cues.find(x=>x.key===key && Math.abs(x.time-t) <= tolerance+1e-6);
    if (target && !seen.has(target)) {
      seen.add(target);
      hits[key]++;
      return 'hit';
    }
    extra++;
    return 'extra';
  }
  function result() {
    return {...hits,extra,score:Math.max(0,seen.size-extra)};
  }
  return {tap,result,tolerance};
}

// Short, unpitched percussion cues generated in the browser. No input or samples.
export function knock(key, rate) {
  const tea = key === 'tea';
  const out = new Float32Array(Math.ceil(rate*.084));
  let low = 0, seed = tea ? 37 : 11;
  for (let i=0;i<out.length;i++) {
    const sec = i/rate;
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    const noise = seed/2147483648 - 1;
    low += Math.min(1,6800/rate)*(noise-low);
    const contact = tea ? (noise-low)*.23 : low*.62;
    const body = tea ? 0.24*Math.sin(2*Math.PI*1460*sec)+.10*Math.sin(2*Math.PI*2790*sec)
                     : 0.38*Math.sin(2*Math.PI*(294-550*sec)*sec)+.10*Math.sin(2*Math.PI*527*sec);
    const decay = Math.exp(-sec * (tea ? 71 : 61));
    out[i] = .77*Math.min(1,sec*2100,(out.length-1-i)/64)*decay*(body+contact*Math.exp(-sec*220));
  }
  return out;
}

function audioQueue(ac,ms,origin) {
  const clips = {};
  const pending = [];
  for (const key of Object.keys(lanes)) {
    const pcm=knock(key, ac.sampleRate);
    const buffer=ac.createBuffer(1,pcm.length,ac.sampleRate);
    buffer.getChannelData(0).set(pcm);
    clips[key] = buffer;
  }
  const start = ac.currentTime+(origin-performance.now())/1000;
  const cancel=()=>pending.forEach(x=>{try{x.stop();}catch{} x.disconnect();});
  try {
    for(const beat of timeline(ms)) {
      const src=ac.createBufferSource();
      src.buffer=clips[beat.key];
      src.connect(ac.destination);
      pending.push(src);
      src.start(start+beat.time/1000);
    }
  } catch(error) {cancel(); throw error;}
  return cancel;
}

export function mount(game) {
  const find = sel => game.querySelector(sel);
  const pads = Array.from(game.querySelectorAll('[data-lane]'));
  const lanesByName = Object.fromEntries(pads.map(el=>[el.dataset.lane,el]));
  const action = find('#play');
  const text = game.dataset;
  const phase = find('#phase');
  const line = find('#tally');
  const hint = find('#tip');
  const speed = find('select');
  const sound = find('#sound');
  const progress = find('#marker');
  const cells = Array.from(game.querySelectorAll('[data-step]'));
  let ac, current;
  const held = new Set();
  const label = (s,map) => s.replace(/\{(\w+)\}/g,((_,k)=>map[k]));
  function reset() {
    action.textContent = text.play;
    speed.disabled = sound.disabled = false;
    for (const pad of pads) {
      pad.classList.remove('lit','ping','miss');
      pad.setAttribute('aria-disabled','true');
    }
    cells.forEach(c=>c.classList.remove('lit'));
    progress.style.setProperty('--at','0%');
    held.clear();
  }
  function finish(stopped) {
    if (!current) return;
    const run=current; current=null;
    cancelAnimationFrame(run.frameId);
    run.silence?.();
    reset();
    game.dataset.phase = stopped?'idle':'done';
    if (stopped) {
      phase.textContent=text.stopped;line.textContent='';hint.textContent=text.instruction;
    } else {
      const counts=run.drill.result();
      phase.textContent=label(text.end,counts);
      line.textContent=label(text.details,counts);
      hint.textContent=counts.score===max ? text.won : counts.extra>1 ? text.fewer :
        counts.bun/8 < counts.tea/12 ? text.left : text.right;
      action.textContent=text.retry;
    }
  }
  function paint(run) {
    if(current!==run)return;
    const now=performance.now();
    const state=frame(now-run.origin,run.ms);
    if(state.phase==='done'){finish(false);return;}
    if (run.round!==state.r || run.mode!==state.phase) {
      run.mode=state.phase;
      run.round=state.r;
      game.dataset.phase=run.mode;
      phase.textContent=state.phase==='ready'?text.ready:label(text[run.mode],{n:state.r<0?state.r+warmup+1:state.r+1});
      if(state.phase==='watch' && state.r===-1)hint.textContent=text.join;
      if(state.phase==='go')hint.textContent=text.drum;
    }
    const active=state.step!==undefined;
    progress.style.setProperty('--at',(state.frac||0)*100+'%');
    if (run.step!==state.step) {
      run.step=state.step;
      cells.forEach(c=>c.classList.toggle('lit',Number(c.dataset.step)===state.step));
      const lit=active?Object.keys(lanes).filter(k=>lanes[k].includes(state.step)):[];
      pads.forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.lane)));
    }
    pads.forEach(p=>{
      if (now >= run.feedback[p.dataset.lane]) p.classList.remove('ping','miss');
    });
    run.frameId=requestAnimationFrame(()=>paint(run));
  }
  async function play() {
    if(current){finish(true);return;}
    const ms=Number(speed.value);
    const run={ms,drill:practice(ms),feedback:{bun:0,tea:0}};
    current=run;
    speed.disabled=sound.disabled=true;
    action.textContent=text.stop;
    phase.textContent=text.ready;
    game.dataset.phase='ready';
    hint.textContent=text.instruction;line.textContent='';
    let audio=false;
    if (sound.checked) {
      try {
        ac ||= new (window.AudioContext||window.webkitAudioContext)();
        if (ac.state!=='running') await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,380))]);
        audio=ac.state==='running';
      } catch {}
    }
    if(current!==run)return;
    run.origin=performance.now()+550+warmup*ms;
    if(audio){
      try {run.silence=audioQueue(ac,ms,run.origin);} catch {audio=false;}
    }
    if (sound.checked && !audio) line.textContent=text.silent;
    for(const e of pads)e.setAttribute('aria-disabled','false');
    paint(run);
  }
  function press(key) {
    if(!current?.origin)return;
    const now=performance.now();
    const verdict=current.drill.tap(key,now-current.origin);
    const pad=lanesByName[key];
    pad.classList.remove('ping','miss');
    pad.classList.add(verdict==='extra'?'miss':'ping');
    current.feedback[key]=now+124;
  }
  for(const el of pads){
    el.addEventListener('pointerdown',event=>{
      if (event.button!==0 || !current) return;
      event.preventDefault();
      press(el.dataset.lane);
    });
    // Keyboard and assistive activations lack the pointer-down event.
    el.addEventListener('click',event=>{if(event.detail===0)press(el.dataset.lane);});
    el.addEventListener('contextmenu',event=>{if(current)event.preventDefault();});
  }
  document.addEventListener('keydown',event=>{
    if (!current || event.ctrlKey || event.metaKey || event.altKey ||
        event.target?.closest?.('input,select,textarea,[contenteditable=true]'))return;
    if(event.key==='Escape'){finish(true);return;}
    const k=event.key.toLowerCase();
    if (!['f','j'].includes(k))return;
    event.preventDefault();
    if (event.repeat||held.has(k))return;
    held.add(k);
    press(k==='f'?'bun':'tea');
  });
  document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>held.clear());
  window.addEventListener('pagehide',()=>finish(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true);});
  action.addEventListener('click',play);
  const copy = find('#copy'), marker = find('#share-url');
  const link = document.querySelector('link[rel=canonical]')?.href;
  if (link === marker.href) {
    copy.hidden=false;
    const idle=copy.textContent;
    copy.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(link);
        copy.textContent=copy.dataset.success;
        setTimeout(()=>{copy.textContent=idle;},2600);
      } catch {marker.hidden=false; marker.focus();}
    });
  }
  reset();
  game.querySelector('fieldset').disabled=false;
  game.classList.add('active');
}

if (typeof document!=='undefined') {
  const board = document.querySelector('#duet');
  if (board) mount(board);
}
