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
const recap = find('recap');
// Each side occurs at least once. A shared link picks one of these six
// orders, so their indexes stay stable across translations and updates.
const runs = ['001', '010', '011', '100', '101', '110'];
let order, guesses;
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
function begin(fixed) {
  const ids = runs.map((_,i) => i).filter(i => i !== order);
  order = fixed ?? ids[Math.floor(Math.random() * ids.length)];
  guesses = [];
  index = score = 0;
  for (const a of document.querySelectorAll('nav a[hreflang]')) a.hash = current+'-'+(order+1);
  if (recap) {
    recap.hidden = true;
    find('round-link').hidden = true;
    find('copy-result').textContent = '';
  }
  step();
}
function showRound() {
  const list = values => values.map(i => pairs[current][i][0]).join(' · ');
  find('played').textContent = list([...runs[order]]);
  find('picked').textContent = list(guesses);
  find('played').lang = find('picked').lang = current;
  const link = find('round-link');
  link.hash = current+'-'+(order+1);
  link.textContent = link.href;
  const suggestion = score === 3 ? copy.five : copy.three;
  find('stretch').textContent = current === 'yue' && copy.record ? copy.record : suggestion;
  recap.hidden = false;
}
function step() {
  cancel();
  phase = 'fresh';
  key = Number(runs[order][index]);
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
function select(pair, fixed) {
  if (current === pair && (fixed === undefined || fixed === order)) return;
  if (current !== pair) order = undefined;
  current = pair;
  for (const btn of chooser) btn.setAttribute('aria-pressed', String(btn.dataset.pair === current));
  find('intro').textContent = chooser.find(btn => btn.dataset.pair === current).dataset.title;
  for (const row of document.querySelectorAll('[data-hint]')) row.hidden = row.dataset.hint !== current;
  begin(fixed);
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
  guesses.push(which);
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
  if (index === 2 && recap) showRound();
  next.textContent = index === 2 ? copy.again : copy.next;
  next.hidden = false;
  next.focus({preventScroll:true});
  // On short screens, keep the answer and the button to play again ahead of the links.
  const panel = index === 2 && find('round-result');
  (panel || next).scrollIntoView?.({block:'nearest'});
}
function fromURL() {
  const target = /^#(en|zh|yue)(?:-([1-6]))?$/.exec(location.hash);
  if (target) select(target[1], target[2] ? Number(target[2])-1 : undefined);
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
  if (++index === 3) {
    begin();
    history.replaceState(null,'','#'+current+'-'+(order+1));
  } else step();
  hear.focus({preventScroll:true});
  hear.scrollIntoView?.({block:'nearest'});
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
