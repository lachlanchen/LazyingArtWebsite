export const boxes = Object.freeze(['red','blue','white']);

export function truths(box) {
  if (!boxes.includes(box)) throw new RangeError("Unknown box");
  const a = box === 'red';
  const b = box !== 'blue';
  return [a,b,!a];
}

export const solve = box => truths(box).filter(Boolean).length === 1;

function attach(root) {
  const get = id => root.querySelector('#'+id);
  const cards = [...root.querySelectorAll('.boxes button')];
  const hint = get('hint');
  const answer = get('answer');
  const explanation = get('instructions');
  const feedback = get('response');
  const printed = get('copied');
  const raw = get('plain').textContent;
  const reset = get('restart');
  const copy = get('copy');

  function result(box) {
    const correct = solve(box);
    cards.forEach(btn => {
      const selected = box === btn.dataset.box;
      btn.classList.toggle('hit',selected && correct);
      btn.setAttribute('aria-pressed',String(selected));
    });
    const active = cards[boxes.indexOf(box)];
    feedback.textContent = active.dataset.message;
    feedback.dataset.state = correct ? 'found' : 'retry';
    answer.open = correct;
    if (correct) hint.open = false;
  }

  function clearGuess() {
    for (const btn of cards) {
      btn.setAttribute('aria-pressed','false');
      btn.classList.remove('hit');
    }
    feedback.textContent = feedback.dataset.ready;
    feedback.dataset.state = 'start';
  }

  function initial() {
    for (const el of root.querySelectorAll('details')) el.open = false;
    clearGuess();
    printed.textContent = '';
    cards[0].focus({preventScroll:true});
    get('puzzle').scrollIntoView({block:'start'});
  }

  cards.forEach(btn => btn.addEventListener('click',()=>result(btn.dataset.box)));
  reset.addEventListener('click',initial);
  answer.addEventListener('toggle',()=>{
    if (answer.open) return;
    get('bonus').open = false;
    if (feedback.dataset.state === 'found') clearGuess();
  });
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(raw);
      printed.textContent = copy.dataset.ok;
    } catch {
      printed.textContent = copy.dataset.manual;
      get('text').open = true;
      get('plain').focus();
    }
  });
  get('walk').addEventListener('click',()=>{explanation.open = true;});
  for (const el of root.querySelectorAll('[data-js]')) el.hidden=false;
}
if(typeof document!=='undefined') attach(document);
