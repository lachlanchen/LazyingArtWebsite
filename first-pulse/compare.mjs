// In standard tuning, 002210 adds just one open string to x02210.
const open = [40, 45, 50, 55, 59, 64];
const frets = [0, 0, 2, 2, 1, 0];

export function notes(lowE, alone, octave) {
  const first = lowE ? 0 : 1;
  return open.slice(first, alone ? first + 1 : 6)
    .map((note, i) => note + frets[i + first] + (octave ? 12 : 0));
}

// Sum short, decaying plucked-string harmonics. Leave the five shared
// strings identical, down to the timing of their individual attacks.
export function voice(lowE, alone, octave, rate) {
  const out = new Float32Array(Math.round(2.16 * rate));
  const gap = Math.round(.036 * rate);
  for (const [i, note] of notes(lowE, alone, octave).entries()) {
    const hz = 440 * 2 ** ((note - 69) / 12);
    const begin = (i + (lowE || alone ? 0 : 1)) * gap;
    const gain = alone ? .34 : .128;
    for (let partial = 1; partial <= 11 && partial * hz < rate / 2; partial++) {
      const omega = 2 * Math.PI * hz * partial / rate;
      let amp = gain * Math.sin(partial * .69) / partial ** 1.32;
      const decay = Math.exp(-(1.76 + .81 * partial) / rate);
      for (let j = begin; j < out.length; j++) {
        out[j] += amp * Math.sin((j - begin) * omega);
        amp *= decay;
      }
    }
  }
  for (let j = 0; j < out.length; j++) {
    out[j] *= Math.min(1, j / (.004 * rate), (out.length - 1 - j) / (.18 * rate));
  }
  return out;
}

export function bindBass(root, Context) {
  const hint = root.querySelector('[role=status]');
  const options = root.querySelectorAll('input');
  const buttons = root.querySelectorAll('button');
  const tip = hint.textContent;
  if (!Context) {
    hint.textContent = hint.dataset.blocked;
    return;
  }
  const view = root.ownerDocument;
  let serial = 0, ctx, player;
  const clear = () => {
    serial++;
    if (player) {
      player.onended = null;
      player.stop();
      player.disconnect();
      player = null;
    }
    for (const b of buttons) delete b.dataset.playing;
  };
  async function play(button, lowE) {
    clear();
    const current = serial;
    try {
      if (!ctx || ctx.state === 'closed') ctx = new Context();
      if (ctx.state !== 'running') await ctx.resume();
      if (current !== serial || view.hidden) return;
      const samples = voice(lowE, options[0].checked, options[1].checked, ctx.sampleRate);
      const wave = ctx.createBuffer(1, samples.length, ctx.sampleRate);
      wave.getChannelData(0).set(samples);
      const source = ctx.createBufferSource();
      source.buffer = wave;
      source.connect(ctx.destination);
      try { source.start(); } catch (error) {
        source.disconnect();
        throw error;
      }
      player = source;
      player.onended = () => { if (current === serial) clear(); };
      button.dataset.playing = 'true';
      hint.textContent = tip;
    } catch {
      if (current !== serial) return;
      clear();
      hint.textContent = hint.dataset.blocked;
    }
  }
  options.forEach(toggle => {
    toggle.disabled = false;
    toggle.addEventListener('change', clear);
  });
  buttons.forEach((button, i) => {
    button.disabled = false;
    button.addEventListener('click', () => play(button, i === 1));
  });
  view.addEventListener('visibilitychange', () => { if (view.hidden) clear(); });
  view.defaultView.addEventListener('pagehide', clear);
}

if (typeof document !== 'undefined') {
  bindBass(document.getElementById('bass'), window.AudioContext || window.webkitAudioContext);
}
