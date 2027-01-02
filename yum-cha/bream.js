'use strict';
{
  const counters = [...document.querySelectorAll('.counter')];
  for (const counter of counters) {
    const row = counter.querySelector('.row');
    const answer = counter.querySelector('.key');
    const status = counter.querySelector('.say');
    const buttons = [...row.querySelectorAll('button')];
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        const correct = index === Number(counter.dataset.key);
        buttons.forEach(b => b.removeAttribute('data-hit'));
        button.dataset.hit = correct ? 'yes' : 'no';
        counter.toggleAttribute('data-good', correct);
        answer.open = correct;
        status.textContent = button.dataset.feedback;
        if (correct) answer.scrollIntoView({block:'nearest'});
      });
    });
    row.hidden = false;
  }

  const copy = document.getElementById('copy');
  const message = document.querySelector('.manual');
  const href = document.querySelector('link[rel="canonical"]').href;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(href);
      message.textContent = copy.dataset.ok;
    } catch {
      message.textContent = href;
    }
  });

  // An intentional replay resets this page only. There is no stored score.
  document.querySelector('.share a').addEventListener('click', () => {
    for (const el of document.querySelectorAll('details')) el.open = false;
    for (const btn of document.querySelectorAll('[data-hit]')) btn.removeAttribute('data-hit');
    for (const card of counters) card.removeAttribute('data-good');
    for (const line of document.querySelectorAll('[role="status"]')) line.textContent = '';
  });
}
