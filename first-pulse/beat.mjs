// One four-beat count-in followed by the four bars of Musia's First Pulse.
// This page cues the fingers visually. The full audio exercise lives in Musia.
export const bars = ['Em', 'Am', 'Em', 'Am'];
export const seconds = 4 * (1 + bars.length);

export function cueAt(ms) {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError('elapsed time');
  const elapsed = Math.floor(ms / 1000);
  if (elapsed >= seconds) return {phase:'done', chord:bars.at(-1), shape:bars.at(-1), beat:0, bar:bars.length};
  const bar = Math.floor(elapsed / 4);
  // Release the sounding chord on four. Show the new fingering a beat early.
  const prepare = bar > 0 && bar < bars.length && elapsed % 4 === 3;
  const chord = bars[Math.max(0, bar - 1)];
  return {
    phase:bar === 0 ? 'count' : prepare ? 'move' : 'play',
    chord,
    shape:prepare ? bars[bar] : chord,
    beat:1 + elapsed % 4,
    bar
  };
}

export function bind(board, frame, cancel, now) {
  const view = board.ownerDocument;
  const one = selector => board.querySelector(selector);
  const change = one('#change'), start = one('#start'), status = one('#cue');
  const dots = [...board.querySelectorAll('.pulse span')];
  const label = one('#label');
  let request, origin, last;

  function move(chord) {
    board.dataset.chord = chord;
    one('#current').textContent = chord;
    change.textContent = chord === 'Em' ? change.dataset.am : change.dataset.em;
  }

  function end(done = false) {
    if (request != null) cancel(request);
    request = null;
    last = null;
    start.textContent = done ? start.dataset.again : start.dataset.start;
    change.disabled = false;
    label.textContent = label.dataset.now;
    board.dataset.phase = done ? 'done' : 'idle';
    dots.forEach(dot => dot.removeAttribute('aria-current'));
    status.textContent = done ? status.dataset.done : status.dataset.idle;
  }

  function advance() {
    const current = cueAt(now() - origin);
    if (current.phase === 'done') {
      move(current.chord);
      return end(true);
    }
    if (current.bar !== last?.bar || current.phase !== last?.phase) {
      move(current.shape);
      label.textContent = current.phase === 'play' ? label.dataset.now : label.dataset.prepare;
      board.dataset.phase = current.phase;
      status.textContent = current.phase === 'count' ? status.dataset.count :
        current.phase === 'move' ? status.dataset.move + ' ' + current.shape :
        status.dataset.bar.replace('{n}', current.bar) + ' · ' + current.chord;
    }
    if (current.beat !== last?.beat) {
      dots.forEach((dot, i) => {
        if (i + 1 === current.beat) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
    }
    last = current;
    request = frame(advance);
  }

  change.addEventListener('click', () => {
    if (request != null) return;
    end();
    move(board.dataset.chord === 'Em' ? 'Am' : 'Em');
  });
  start.addEventListener('click', () => {
    if (request != null) return end();
    origin = now();
    start.textContent = start.dataset.stop;
    change.disabled = true;
    advance();
  });
  const reset = () => { if (request != null) end(); };
  view.addEventListener('visibilitychange', () => { if (view.hidden) reset(); });
  view.defaultView.addEventListener('pagehide', reset);
  one('.controls').hidden = false;
}

if (typeof document !== 'undefined') {
  bind(document.querySelector('#board'), cb => requestAnimationFrame(cb), id => cancelAnimationFrame(id), () => performance.now());
}
