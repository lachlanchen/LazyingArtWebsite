(() => {
  const all = [...document.querySelectorAll('.cards article')];
  const cards = all.map(item => ({
    item, options: [...item.querySelectorAll('[data-choice]')],
    target: item.querySelector('.result'), help: item.querySelector('details'),
    heading: item.querySelector('h2'), advance: item.querySelector('.next')
  }));
  if (cards.length !== 4 || cards.some(c => c.options.length !== 2 || !c.target ||
    !c.help || !c.heading || !c.advance || c.help.querySelectorAll('[data-case]').length !== 2)) return;

  const summary = document.querySelector('.summary');
  function show(index) {
    if (index === 0) summary.hidden = true;
    cards.forEach(({item, target, options, advance}, i) => {
      item.hidden = i !== index;
      item.querySelector('.pick').hidden = false;
      if (i === index) {
        advance.hidden = true;
        target.replaceChildren();
        for (const option of options) option.setAttribute('aria-pressed', 'false');
      }
    });
  }
  for (const [ix, card] of cards.entries()) {
    const {item, options, target, help, advance} = card;
    for (const button of options) {
      button.addEventListener('click', () => {
        for (const option of options) option.setAttribute('aria-pressed', String(option === button));
        const normal = item.dataset.best === button.dataset.choice;
        const reply = help.querySelector(normal ? '[data-case="normal"]' : '[data-case="other"]');
        target.replaceChildren(reply.cloneNode(true));
        if (ix === cards.length - 1) summary.hidden = false;
        advance.hidden = false;
      });
    }
    advance.addEventListener('click', () => {
      const next = (ix + 1) % cards.length;
      show(next);
      cards[next].heading.focus({preventScroll:true});
      const edge = cards[next].item.getBoundingClientRect().top;
      if (edge < 0 || edge > window.innerHeight / 3) {
        cards[next].item.scrollIntoView({block:'start'});
      }
    });
  }
  show(0);
  document.documentElement.classList.add('enhanced');
})();
