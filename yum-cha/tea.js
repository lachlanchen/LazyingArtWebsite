/* The questions, explanations and clock faces work as plain HTML as well. */
(() => {
  const board = document.querySelector('article');
  const tickets = Array.from(board.querySelectorAll('.ticket'));
  const end = board.querySelector('.end');
  const score = end.querySelector('strong');
  const copy = end.querySelector('.copy');
  const status = end.querySelector('.note[role="status"]');
  let correct = 0;

  function show(index, moveFocus = true) {
    tickets.forEach((ticket, number) => { ticket.hidden = number !== index; });
    if (moveFocus) {
      const heading = tickets[index].querySelector('h2');
      heading.focus({ preventScroll: true });
      board.scrollIntoView({ block: 'start' });
    }
  }
  function play() {
    correct = 0;
    status.textContent = '';
    end.hidden = true;
    end.querySelector('details').open = false;
    tickets.forEach(ticket => {
      ticket.querySelector('summary').hidden = true;
      ticket.querySelector('details').open = false;
      ticket.querySelector('.answers').hidden = false;
      ticket.querySelector('.verdict').textContent = '';
      ticket.querySelectorAll('.answers button').forEach(button => {
        button.disabled = false;
        button.removeAttribute('aria-pressed');
        button.classList.remove('right');
      });
    });
  }
  tickets.forEach((ticket, number) => {
    const buttons = Array.from(ticket.querySelectorAll('.answers button'));
    const right = buttons[Number(ticket.dataset.key)];
    const answer = ticket.querySelector('details');
    const verdict = ticket.querySelector('.verdict');
    const next = ticket.querySelector('.next');
    if (next) {
      next.hidden = false;
      next.addEventListener('click', () => show(number + 1));
    }
    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (answer.open || ticket.hidden || button.disabled) return;
        correct += Number(button === right);
        answer.open = true;
        verdict.textContent = button === right ? board.dataset.yes : board.dataset.no;
        right.classList.add('right');
        button.setAttribute('aria-pressed','true');
        buttons.forEach(control => { control.disabled = true; });
        if (!next) {
          score.textContent = end.dataset.summary.replace('{n}', String(correct));
          end.hidden = false;
        }
        const explanation = ticket.querySelector('.result');
        explanation.focus({ preventScroll: true });
        const destination = (next || score).getBoundingClientRect();
        if (destination.bottom > window.innerHeight || destination.top < 0) {
          explanation.scrollIntoView({ block: 'center' });
        }
      });
    }
  });
  end.querySelector('.again').addEventListener('click', () => { play(); show(0); });
  if (navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const message = end.querySelector('.bonus').textContent + '\n' + document.querySelector('link[rel="canonical"]').href;
      try {
        await navigator.clipboard.writeText(message);
        status.textContent = copy.dataset.done;
      } catch {
        status.textContent = copy.dataset.error;
      }
    });
  }
  play();
  show(0, false);
})();
