(() => {
  'use strict';
  const steps = document.querySelector('#steps');
  const rounds = [...steps.querySelectorAll('.round')];
  const end = document.querySelector('#end');
  const copy = document.querySelector('.copy');
  const status = document.querySelector('.copy-status');
  const fallback = document.querySelector('.tools label');
  const share = fallback.querySelector('input');

  function focus(node) {
    node.focus({preventScroll:true});
    if (node.getBoundingClientRect().bottom > window.innerHeight - 12 ||
        node.getBoundingClientRect().top < 0) node.scrollIntoView({block:'center'});
  }
  function show(step, initial = false) {
    end.hidden = step < rounds.length;
    steps.hidden = !end.hidden;
    for (const [i, round] of rounds.entries()) {
      round.hidden = i !== step;
      round.querySelector('.wrong').hidden = true;
      round.querySelector('.explain').hidden = true;
      for (const option of round.querySelectorAll('.pick')) {
        option.disabled = false;
        option.removeAttribute('data-state');
      }
    }
    if (initial) return;
    if (end.hidden) {
      const prompt = rounds[step].querySelector('.prompt');
      prompt.tabIndex = -1;
      focus(prompt);
    } else focus(end.querySelector('h2'));
  }
  for (const [i, round] of rounds.entries()) {
    const choices = round.querySelectorAll('.pick');
    const explain = round.querySelector('.explain');
    const wrong = round.querySelector('.wrong');
    for (const option of choices) {
      option.addEventListener('click', () => {
        if (round.hidden || !explain.hidden) return;
        if (option.dataset.match !== 'yes') {
          option.dataset.state = 'miss';
          wrong.hidden = false;
          return;
        }
        option.dataset.state = 'fit';
        for (const other of choices) other.disabled = true;
        wrong.hidden = true;
        explain.hidden = false;
        focus(explain.querySelector('h2'));
      });
    }
    round.querySelector('.next').addEventListener('click', () => {
      if (!round.hidden && !explain.hidden) show(i + 1);
    });
  }
  document.querySelector('#restart').addEventListener('click', () => {
    document.querySelector('#messages').open = false;
    status.textContent = '';
    fallback.hidden = true;
    show(0);
  });
  copy.addEventListener('click', async () => {
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(share.value);
      status.textContent = copy.dataset.copied;
      fallback.hidden = true;
    } catch {
      fallback.hidden = false;
      share.focus();
      share.select();
    }
  });
  show(0, true);
  document.querySelector('#plain').hidden = true;
  copy.hidden = false;
  document.querySelector('.tools').hidden = false;
})();
