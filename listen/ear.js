// Audio samples are the six short synthetic word clips from our L & N app.
const find = id => document.getElementById(id);
const pairs = {
  en: [['light','L','en-light'],['night','N','en-night']],
  zh: [[document.documentElement.lang === 'zh-Hans' ? '蓝' : '藍','lán','zh-lan'],['南','nán','zh-nan']],
  yue:[['理','lei5','yue-lei'],['你','nei5','yue-nei']]
};
const chooser = [...find('pairs').querySelectorAll('button')];
const choices = [...find('answers').querySelectorAll('button')];
const hear = find('hear'), result = find('result'), next = find('next');
const copy = find('playground').dataset;
const player = find('sound');
const compareCue = find('compare-cue');
let current, clip, serial = 0, index = 0, score = 0, key, phase;
function comparison(message = copy.compare) {
  if (!compareCue) return;
  for (const btn of choices) btn.removeAttribute('data-playing');
  compareCue.textContent = message;
}
function cancel() {
  serial += 1;
  player.onended = player.onerror = null;
  player.pause();
  player.removeAttribute('src');
}
function controls(locked) {
  for (const choice of choices) choice.disabled = locked;
}
function step() {
  cancel();
  phase = 'fresh';
  key = Math.random() < 0.5 ? 0 : 1;
  clip = 'words/' + pairs[current][key][2] + '.mp3';
  find('track').textContent = (index + 1) + ' / 3';
  result.textContent = copy.prompt;
  find('action').textContent = copy.play;
  next.hidden = true;
  if (compareCue) compareCue.hidden = true;
  comparison();
  controls(true);
  choices.forEach((b,i) => {
    const [word,cue] = pairs[current][i];
    b.classList.remove('key');
    b.removeAttribute('aria-label');
    b.removeAttribute('data-audio');
    b.querySelector('strong').textContent = word;
    b.querySelector('strong').lang = {en:'en',zh:'zh',yue:'yue'}[current];
    b.querySelector('small').textContent = cue;
  });
}
function select(pair) {
  if (current === pair) return;
  current = pair;
  index = score = 0;
  for (const btn of chooser) btn.setAttribute('aria-pressed', String(btn.dataset.pair === current));
  find('intro').textContent = chooser.find(btn => btn.dataset.pair === current).dataset.title;
  for (const a of document.querySelectorAll('nav a[hreflang]')) a.hash = current;
  for (const row of document.querySelectorAll('[data-hint]')) row.hidden = row.dataset.hint !== current;
  step();
}
function play(which = null) {
  const seq = ++serial;
  const completed = phase === 'scored';
  const sample = completed && which !== null ? pairs[current][which] : null;
  if (completed) comparison();
  function failed() {
    if (seq !== serial) return;
    serial++;
    if (!completed) { phase = 'fresh'; controls(true); result.textContent = copy.error; }
    if (sample) comparison(copy.error);
    else find('action').textContent = copy.retry;
  }
  if (!completed) {
    phase = 'hearing';
    controls(true);
  }
  player.pause();
  if (sample) {
    choices[which].setAttribute('data-playing', '');
    compareCue.textContent = copy.listening + ' ' + sample[0];
  }
  player.onerror = failed;
  player.onended = () => {
    if (seq !== serial) return;
    if (!completed) {
      phase = 'choose';
      result.textContent = copy.choose;
      controls(false);
    }
    if (completed) comparison();
    find('action').textContent = copy.replay;
  };
  find('action').textContent = sample ? copy.replay : copy.listening;
  player.src = sample ? 'words/' + sample[2] + '.mp3' : clip;
  try { player.play().catch(failed); } catch { failed(); }
}
function answer(which) {
  // After scoring, both word buttons are listening controls. The large
  // replay button still plays the original question, even after a miss.
  if (phase === 'scored' && compareCue) return play(which);
  if (phase !== 'choose') return;
  phase = 'scored';
  if (which === key) score++;
  const [word,cue] = pairs[current][key];
  if (compareCue) {
    choices.forEach((button,i) => {
      const [name, label] = pairs[current][i];
      button.setAttribute('data-audio', '');
      button.setAttribute('aria-label', copy.hearWord + ' ' + name + ' · ' + label);
    });
    compareCue.hidden = false;
  } else {
    // A cached copy of the old page still gets the original quiz.
    controls(true);
  }
  choices[key].classList.add('key');
  const what = (which === key ? copy.yes : copy.was) + ' ' + word + ' · ' + cue;
  result.textContent = what + (index === 2 ? '　' + copy.score + ' ' + score + '/3' : '');
  next.textContent = index === 2 ? copy.again : copy.next;
  next.hidden = false;
  next.focus({preventScroll:true});
}
function fromURL() {
  const pair = location.hash.slice(1);
  if (Object.hasOwn(pairs, pair)) select(pair);
  else if (!current) select(copy.start);
}
for (const button of chooser) {
  button.addEventListener('click', () => {
    const pair = button.dataset.pair;
    select(pair);
    history.replaceState(null,'','#'+pair);
  });
}
next.addEventListener('click', () => {
  if (phase !== 'scored') return;
  if (++index === 3) index = score = 0;
  step();
  hear.focus({preventScroll:true});
});
hear.addEventListener('click', () => play());
choices.forEach((b,i) => b.addEventListener('click', () => answer(i)));
window.addEventListener('hashchange', fromURL);
window.addEventListener('pagehide', () => {
  cancel();
  comparison();
  if (phase === 'hearing') step();
  else find('action').textContent = phase === 'fresh' ? copy.play : copy.replay;
});
fromURL();
find('playground').hidden = false;
