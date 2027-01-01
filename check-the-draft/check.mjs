// Five fictional drafts. Deliberately no transmission of scores or examples.
const $ = sel => document.querySelector(sel);
const quiz = $('#quiz');
const cards = Array.from(quiz.querySelectorAll('.case'));
const score = $('#score');
let current=0, correct=0;

function show(n, move=true) {
  current=n;
  for (const [i,card] of cards.entries()) card.hidden = i!==n;
  score.hidden=n!==cards.length;
  if (!score.hidden) score.querySelector('output').textContent=correct+' / '+cards.length;
  if (move) (cards[n] || score).querySelector('h2').focus();
}

function start() {
  correct=0;
  for (const card of cards) {
    card.querySelector('.choices').hidden=false;
    card.querySelector('.answer').hidden=true;
    card.classList.remove('graded');
  }
  show(0,false);
}

for (const [i,card] of cards.entries()) {
  const feedback=card.querySelector('.answer');
  const choices=card.querySelector('.choices');
  for (const button of choices.querySelectorAll('button')) {
    button.addEventListener('click',()=>{
      if (current!==i || !feedback.hidden || choices.hidden) return;
      const right=button.dataset.choice===card.dataset.fix;
      if (right) correct++;
      const mark=card.querySelector('.mark');
      const category=mark ? quiz.dataset.revise+' “'+mark.textContent+'”' : quiz.dataset.safe;
      feedback.querySelector('b').textContent=(right?quiz.dataset.right:quiz.dataset.wrong)+' · '+category;
      feedback.hidden=false;
      card.classList.add('graded');
      choices.hidden=true;
      feedback.focus();
      card.querySelector('.next').scrollIntoView({block:'nearest'});
    });
  }
  card.querySelector('.next').addEventListener('click',()=>{
    if (current===i && !feedback.hidden) show(i+1);
  });
}
$('#reset').addEventListener('click',()=>{
  if (score.hidden) return;
  start();
  show(0);
});
$('#copy').addEventListener('click',async()=>{
  const msg=$('#msg');
  try {
    await navigator.clipboard.writeText($('blockquote').textContent);
    msg.textContent=msg.dataset.ok;
  } catch {
    msg.textContent=msg.dataset.no;
    const range=document.createRange();
    range.selectNodeContents($('blockquote'));
    const sel=window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
});
$('#paper').addEventListener('click',()=>window.print());
start();
quiz.hidden=false;
$('#paper').hidden=$('#copy').hidden=false;
document.documentElement.classList.add('ready');
