'use strict';

// The HTML remains a readable worksheet when scripts are disabled.
const cards = [...document.querySelectorAll('.work article')];
const reset = document.querySelector('#reset');
function show(n) {
  cards.forEach((card,i) => {card.hidden = i !== n;});
  reset.hidden = n !== cards.length - 1;
}
function move(target) {
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
}
function start() {
  for (const card of cards) {
    const note = card.querySelector('.decision');
    note.open = false;
    note.hidden = true;
    card.querySelector('.decision-yours').hidden = true;
    for (const choice of card.querySelectorAll('[data-choice]')) {
      choice.setAttribute('aria-pressed','false');
    }
  }
  show(0);
}
cards.forEach((card,i) => {
  const choices = card.querySelector('.choices');
  const next = card.querySelector('.advance');
  choices.hidden = next.hidden = false;
  const note = card.querySelector('.decision');
  const you = note.querySelector('.decision-yours');
  for (const choice of choices.querySelectorAll('button')) {
    choice.addEventListener('click',() => {
      for (const btn of choices.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed',String(btn === choice));
      }
      you.querySelector('b').textContent = choice.textContent;
      you.hidden = note.hidden = false;
      note.open = true;
      note.scrollIntoView({block:'nearest'});
      move(note.querySelector('.call'));
    });
  }
  next.addEventListener('click',() => {
    if (i + 1 < cards.length) {
      show(i + 1);
      cards[i+1].scrollIntoView({block:'nearest'});
      move(cards[i+1].querySelector('h2'));
    } else {
      const kit = document.querySelector('#kit');
      kit.scrollIntoView({block:'start'});
      move(kit);
    }
  });
});
start();
reset.addEventListener('click',() => {
  start();
  move(cards[0].querySelector('h2'));
});
const copy = document.querySelector('#copy');
copy.hidden = false;
copy.addEventListener('click',async () => {
  const reply = document.querySelector('#copied');
  const brief = document.querySelector('#brief');
  try {
    await navigator.clipboard.writeText(brief.textContent);
    reply.textContent = reply.dataset.ok;
  } catch {
    reply.textContent = reply.dataset.alt;
    const selection = window.getSelection();
    if (selection) selection.selectAllChildren(brief);
  }
});
