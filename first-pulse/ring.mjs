// A single pluck. Both examples use exactly the same attack and pitch.
// The bit that changes is whether the string can vibrate after contact.
export const landing = .7;
export const duration = 2.35;
export const drills = {
  G: {midi:55, next:'D', fret:2, finger:2},
  e: {midi:64, next:'B', fret:1, finger:1}
};

export function pluck(string, cut, rate) {
  const hz = 440 * 2 ** ((drills[string].midi - 69) / 12);
  const out = new Float32Array(Math.round(duration * rate));
  const land = Math.round(landing * rate);
  for (let h = 1; h <= 15 && h * hz < rate / 2; h++) {
    const omega = 2 * Math.PI * h * hz / rate;
    let gain = .41 * Math.sin(h * .88) / h ** 1.41;
    const decay = Math.exp(-(.73 + .3 * h) / rate);
    for (let i = 0; i < out.length; i++) {
      out[i] += gain * Math.sin(i * omega);
      gain *= decay;
    }
  }
  for (let i = 0; i < out.length; i++) {
    const fade = Math.min(1, i / (.003 * rate), (out.length - 1 - i) / (.21 * rate));
    const damp = cut ? Math.max(0, Math.min(1, 1 - (i - land) / (.033 * rate))) : 1;
    out[i] *= fade * damp ** 2;
  }
  return out;
}

export function bindRing(panel, Audio) {
  const doc = panel.ownerDocument;
  const win = doc.defaultView;
  const choice = panel.querySelectorAll('[data-string]');
  const controls = panel.querySelectorAll('[data-result]');
  const output = panel.querySelector('[role=status]');
  const prompt = Audio ? output.textContent : output.dataset.blocked;
  const tip = panel.querySelector('#tip');
  const cursor = panel.querySelector('#elapsed');
  let key = 'G';
  let generation = 0;
  let ctx, source, frame;

  function release() {
    generation++;
    win.cancelAnimationFrame(frame);
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    cursor.style.transform = 'scaleX(0)';
    controls.forEach(button => button.removeAttribute('data-playing'));
    delete panel.dataset.phase;
    output.textContent = prompt;
  }
  function select(name) {
    release();
    key = name;
    panel.dataset.drill = name;
    const {next, fret, finger} = drills[name];
    tip.setAttribute('transform', 'translate(' + (51 + 46 * 'EADGBe'.indexOf(next)) + ' ' + (28 + 52 * fret) + ')');
    tip.querySelector('text').textContent = finger;
    choice.forEach(button => button.setAttribute('aria-pressed', String(name === button.dataset.string)));
    panel.querySelectorAll('[data-lesson]').forEach(p => {p.hidden = p.dataset.lesson !== name;});
  }
  async function hear(button) {
    release();
    const token = generation;
    const outcome = button.dataset.result;
    try {
      ctx ??= new Audio();
      await ctx.resume();
      if (token !== generation || doc.hidden) return;
      if (ctx.state !== 'running') throw new Error('Audio unavailable');
      const buffer = ctx.createBuffer(1, Math.round(duration * ctx.sampleRate), ctx.sampleRate);
      buffer.getChannelData(0).set(pluck(key, outcome === 'cut', ctx.sampleRate));
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        if (token !== generation) return;
        release();
        panel.dataset.phase = outcome;
        output.textContent = output.dataset[outcome];
      };
      const begin = ctx.currentTime;
      source.start(begin);
      button.dataset.playing = '';
      panel.dataset.phase = 'open';
      output.textContent = output.dataset[key.toLowerCase()];
      function paint() {
        if (token !== generation) return;
        const t = ctx.currentTime - begin;
        cursor.style.transform = 'scaleX(' + Math.min(1, t / duration) + ')';
        if (t >= landing && panel.dataset.phase === 'open') {
          panel.dataset.phase = outcome;
          output.textContent = output.dataset[outcome];
        }
        frame = win.requestAnimationFrame(paint);
      }
      paint();
    } catch {
      if (token !== generation) return;
      release();
      output.textContent = output.dataset.blocked;
    }
  }

  choice.forEach(button => {
    button.addEventListener('click', () => select(button.dataset.string));
  });
  select(key);
  if (Audio) controls.forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => hear(button));
  });
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) release(); });
  win.addEventListener('pagehide', release);
  panel.classList.add('enhanced');
}

if (typeof document !== 'undefined') {
  const panel = document.querySelector('#ring');
  if (panel) bindRing(panel, window.AudioContext || window.webkitAudioContext);
}
