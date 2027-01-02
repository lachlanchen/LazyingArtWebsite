import { strum } from './strings.mjs';

export function chord(major, isolate = false) {
  const third = major ? 56 : 55; // G sharp or G on string 3
  return isolate ? [third] : [40, 47, 52, third, 59, 64];
}

export function sound(major, isolate, rate) {
  return strum(chord(major, isolate), rate, isolate ? .34 : .128);
}

export function bindQuiz(root, Context, random = Math.random) {
  const doc = root.ownerDocument;
  const status = root.querySelector('[role=status]');
  const prompt = status.textContent;
  const cards = [...root.querySelectorAll('[data-play]')];
  const answers = [...root.querySelectorAll('[data-answer]')];
  const reveal = root.querySelector('#shapes');
  const choices = root.querySelector('#choices');
  const solo = root.querySelector('#solo');
  const reset = root.querySelector('#again');
  const label = i => cards[i].dataset.play;
  let major, heard, audio, source, turn = 0;

  function silence() {
    ++turn;
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    cards.forEach(card => delete card.dataset.sounding);
  }

  function round() {
    silence();
    major = random() < .5 ? 0 : 1;
    heard = new Set();
    cards.forEach(card => {
      delete card.dataset.key;
      card.disabled = false;
      card.querySelector('.name').textContent = '';
    });
    answers.forEach(button => { button.disabled = true; });
    choices.hidden = false;
    reset.hidden = true;
    solo.checked = false;
    solo.disabled = false;
    status.textContent = prompt;
    reveal.hidden = true;
  }

  function silentLesson() {
    silence();
    cards.forEach(card => { card.disabled = true; });
    solo.disabled = true;
    reset.hidden = true;
    choices.hidden = true;
    status.textContent = status.dataset.silent;
    reveal.hidden = false;
  }

  if (!Context) return silentLesson();
  round();

  async function play(i) {
    silence();
    const ticket = turn;
    try {
      if (!audio || audio.state === 'closed') audio = new Context();
      if (audio.state !== 'running') await audio.resume();
      if (ticket !== turn || doc.hidden) return;
      if (audio.state !== 'running') throw new Error('Audio unavailable');
      const values = sound(i === major, solo.checked, audio.sampleRate);
      const wave = audio.createBuffer(1, values.length, audio.sampleRate);
      wave.getChannelData(0).set(values);
      const next = audio.createBufferSource();
      next.buffer = wave;
      next.connect(audio.destination);
      try { next.start(); } catch (e) {
        next.disconnect();
        throw e;
      }
      source = next;
      cards[i].dataset.sounding = 'yes';
      next.onended = () => {
        if (turn === ticket) {
          next.disconnect();
          source = null;
          delete cards[i].dataset.sounding;
        }
      };
      if (choices.hidden) return;
      heard.add(i);
      if (heard.size === 2) {
        status.textContent = status.dataset.question;
        answers.forEach(button => { button.disabled = false; });
      } else {
        status.textContent = status.dataset.other.replace('{other}', label(1 - i));
      }
    } catch {
      if (ticket === turn) silentLesson();
    }
  }

  function answer(i) {
    if (heard.size !== 2 || choices.hidden) return;
    cards.forEach((card, k) => {
      const key = k === major ? 'E' : 'Em';
      card.dataset.key = key;
      card.querySelector('.name').textContent = key;
    });
    const result = i === major ? status.dataset.correct : status.dataset.retry;
    status.textContent = result.replace('{answer}', label(major));
    choices.hidden = true;
    reset.hidden = false;
    reveal.hidden = false;
    reset.focus({preventScroll:true});
  }

  cards.forEach((card, i) => card.addEventListener('click', () => play(i)));
  answers.forEach((button, i) => button.addEventListener('click', () => answer(i)));
  solo.addEventListener('change', silence);
  reset.addEventListener('click', () => {
    round();
    cards[0].focus({preventScroll:true});
  });
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) silence(); });
  doc.defaultView.addEventListener('pagehide', silence);
}

if (typeof document !== 'undefined') {
  bindQuiz(document.getElementById('quiz'), window.AudioContext || window.webkitAudioContext);
}
