import { deck, another, first, setNumber } from './odd.mjs';

const el = id => document.getElementById(id);
const board = el('deck');
const copy = board.dataset;
const game = { title: document.querySelector('h1').textContent, story: el('story').textContent,
  prompt: el('status').textContent };
const pads = [...board.querySelectorAll('.pad')];
const ticket = [...board.querySelectorAll('.ticket b')];
const languages = [...board.querySelectorAll('[data-lang]')];
const tips = [...board.querySelectorAll('.tip')];
const code = i => 'ABC'[i];
let mix, rounds, index, successful;
let player, version = 0, frame, timer, sources = [];
let busy = false, heard = false, marked = false;
const pending = new Map();

function disablePads(disabled) {
  pads.forEach(button => button.disabled = disabled);
}
function idle() {
  for (const pad of pads) pad.classList.remove('now');
}
function stop() {
  ++version;
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  for (const source of sources) {
    source.onended = null;
    try { source.stop(); } catch { /* Already ended. */ }
    source.disconnect();
  }
  sources = [];
  idle();
  busy = false;
  el('play').textContent = (heard || marked) ? copy.replay : copy.play;
  el('play').removeAttribute('aria-busy');
  disablePads(!heard || marked);
  if (!marked) el('status').textContent = heard ? copy.choose : game.prompt;
}

function load(ctx, name) {
  if (!pending.has(name)) {
    const job = fetch('words/' + name + '.mp3')
      .then(r => {
        if (!r.ok) throw new Error('Audio unavailable');
        return r.arrayBuffer();
      })
      .then(data => ctx.decodeAudioData(data));
    pending.set(name, job);
    job.catch(() => { if (pending.get(name) === job) pending.delete(name); });
  }
  return pending.get(name);
}

async function play() {
  if (busy) { stop(); return; }
  const id = ++version;
  busy = true;
  disablePads(true);
  el('play').textContent = copy.stop;
  el('play').setAttribute('aria-busy','true');
  if (!marked) el('status').textContent = copy.wait;
  else if (el('hint').textContent === copy.fail) el('hint').textContent = el('hint').dataset.tip;
  function error() {
    if (version !== id) return;
    stop();
    pending.clear();
    el(marked ? 'hint' : 'status').textContent = copy.fail;
  }
  timer = setTimeout(error, 9000);
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!player || player.state === 'closed') player = new Ctx();
    const ctx = player;
    // Resume on the tap, even if the short samples still need to load.
    await ctx.resume();
    if (version !== id) return;
    const clips = await Promise.all(rounds[index].clips.map(w => load(ctx, w.audio)));
    if (version !== id) return;
    if (ctx.state !== 'running' || document.hidden) { stop(); return; }
    if (!marked) el('status').textContent = copy.listen;
    const start = ctx.currentTime + .09;
    const interval = .9;
    const tick = () => {
      if (id !== version) return;
      const t = (ctx.currentTime - start) / interval;
      pads.forEach((p,i) => p.classList.toggle('now', t >= i && t < i + .89));
      frame = requestAnimationFrame(tick);
    };
    clips.forEach((buffer, i) => {
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      sources.push(node);
      if (i === 2) node.onended = () => {
        if (id !== version) return;
        if (ctx.state === 'running' && !document.hidden) heard = true;
        stop();
      };
      node.start(start + i * interval);
    });
    tick();
  } catch { error(); }
}

function show() {
  heard = marked = false;
  stop();
  el('num').textContent = index + 1;
  languages.forEach((s,i) => i === index ? s.setAttribute('aria-current','step') : s.removeAttribute('aria-current'));
  el('hint').textContent = '';
  el('next').hidden = el('mix').hidden = true;
  for (const button of pads) {
    button.classList.remove('correct','miss');
    button.querySelector('.word').textContent = '';
    button.querySelector('small').textContent = '';
  }
}

function choose(n) {
  if (!heard || busy || marked) return;
  marked = true;
  disablePads(true);
  const round = rounds[index];
  const hit = n === round.odd;
  if (hit) ++successful;
  pads.forEach((button, i) => {
    const clip = round.clips[i];
    const word = button.querySelector('.word');
    word.textContent = clip.text;
    word.lang = ['en','zh','yue'][index];
    button.querySelector('small').textContent = clip.cue;
    if (i === round.odd) button.classList.add('correct');
    else if (i === n) button.classList.add('miss');
  });
  const letter = ticket[index];
  letter.textContent = round.key;
  letter.classList.add('punched');
  const answer = hit ? copy.yes : copy.yours + ' ' + code(n) + (document.documentElement.lang === 'en' ? '.' : '。');
  const text = answer + ' ' + copy.answer + ' ' + round.key + ' · ' + round.clips[round.odd].text;
  const last = index === 2;
  const key = rounds.map(r=>r.key).join('');
  el('status').textContent = text + (last ? '　' + copy.correct + ' ' + successful + '/3' : '');
  el('hint').textContent = last
    ? (mix === first ? copy.reveal : copy.summary + ' · ' + key) + ' ' + tips[index].textContent
    : tips[index].textContent;
  el('hint').dataset.tip = el('hint').textContent;
  const action = el(last ? 'mix' : 'next');
  action.hidden = false;
  action.focus({preventScroll:true});
}

function start(set) {
  mix = set;
  rounds = deck(mix, document.documentElement.lang);
  index = successful = 0;
  document.querySelector('h1').textContent = mix === first ? game.title : copy.game;
  el('story').textContent = mix === first ? game.story : copy.intro;
  const suffix = mix === first ? '' : '?mix=' + mix;
  el('mix-id').textContent = String(mix).padStart(3,'0');
  el('share').value = document.querySelector('link[rel="canonical"]').href + suffix;
  for (const link of document.querySelectorAll('nav a')) link.search = suffix;
  el('copied').textContent = '';
  el('share').hidden = true;
  ticket.forEach(t => { t.textContent='·'; t.classList.remove('punched'); });
  show();
}
el('play').addEventListener('click', play);
el('next').addEventListener('click', () => {
  if (!marked || index >= 2) return;
  index++;
  show();
  el('play').focus({preventScroll:true});
});
pads.forEach((button,i) => button.addEventListener('click', () => choose(i)));
el('mix').addEventListener('click', () => {
  if (!marked || index !== 2) return;
  start(another(mix));
  history.replaceState(null,'',location.pathname + new URL(el('share').value).search);
  board.scrollIntoView({block:'nearest'});
  el('play').focus({preventScroll:true});
});
el('copy').addEventListener('click', async () => {
  const url = el('share').value;
  try {
    await navigator.clipboard.writeText(url);
    if (el('share').value === url) el('copied').textContent = copy.copied;
  } catch {
    if (el('share').value !== url) return;
    el('share').hidden = false;
    el('share').select();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
window.addEventListener('pagehide', () => {
  stop();
  player?.close().catch(() => {});
  player = null;
  pending.clear();
});
start(setNumber(new URL(location.href).searchParams.get('mix')));
board.hidden = el('copy').hidden = false;
