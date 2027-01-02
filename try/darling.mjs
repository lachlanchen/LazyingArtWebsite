// Every line and translation remains readable without JavaScript.
const book = document.querySelector('#scenes');
const leaves = [...book.querySelectorAll('.scene')];
const next = document.querySelector('#next');
const forward = next.textContent;
const jump = document.querySelector('.jump');
const answers = leaves.map(leaf => leaf.querySelector('.reveal'));
let current = 0;

function openAt(pos) {
  current = pos;
  leaves.forEach((leaf, i) => {
    leaf.hidden = i !== current;
    leaf.querySelector('.question').hidden = false;
    answers[i].hidden = true;
    answers[i].querySelector('.chosen').hidden = true;
  });
  next.parentElement.hidden = true;
  next.textContent = current === leaves.length - 1 ? next.dataset.first : forward;
}
function pick(leaf, button) {
  if (leaves[current] !== leaf || !answers[current].hidden) return;
  const reveal = answers[current];
  const same = leaf.dataset.answer === button.dataset.phrase;
  const result = reveal.querySelector('.match');
  const selection = reveal.querySelector('.chosen');
  if (!result.dataset.other) result.dataset.other = result.textContent;
  result.textContent = same ? book.dataset.agree : result.dataset.other;
  if (!same) {
    const phrase = document.createElement('span');
    phrase.lang = 'en';
    phrase.textContent = button.textContent;
    selection.replaceChildren(book.dataset.choice+' · ', phrase);
    selection.hidden = false;
  }
  reveal.hidden = false;
  leaf.querySelector('.question').hidden = true;
  next.parentElement.hidden = false;
  result.focus({preventScroll:true});
  if (next.getBoundingClientRect().bottom > window.innerHeight - 8 || result.getBoundingClientRect().top < 0) {
    reveal.scrollIntoView({block:'start'});
  }
}

leaves.forEach(leaf => {
  for (const button of leaf.querySelectorAll('button[data-phrase]')) {
    button.addEventListener('click', () => pick(leaf,button));
  }
});
next.addEventListener('click', () => {
  if (answers[current].hidden) return;
  openAt((current+1) % leaves.length);
  leaves[current].querySelector('h2').focus({preventScroll:true});
  if (book.getBoundingClientRect().top < 0 || jump.getBoundingClientRect().bottom > innerHeight) {
    book.scrollIntoView({block:'start'});
  }
});
openAt(0);
