// With scripts off, every example and store link is still available.
const preview = document.querySelector('#get .peek');
if (preview) {
  const choices = preview.querySelector('.peek-tabs');
  const cards = [...preview.querySelectorAll('.peek-views article')];
  const switches = [...choices.querySelectorAll('button')];
  const select = active => {
    for (const button of switches) {
      button.setAttribute('aria-pressed', String(button === active));
    }
    for (const card of cards) card.hidden = card.id !== active.getAttribute('aria-controls');
  };
  if (switches.length && switches.length === cards.length &&
      switches.every((button, i) => button.getAttribute('aria-controls') === cards[i].id)) {
    for (const button of switches) button.addEventListener('click', () => select(button));
    // Match the word on the practice screen. Following #get or replaying a
    // round in the same language should keep the reader’s own tab choice.
    let lastPair;
    const syncPair = () => {
      const pair = document.querySelector('#pairs [aria-pressed="true"]')?.dataset.pair;
      if (lastPair && pair === lastPair) return;
      lastPair = pair;
      const voice = switches.find(button => button.getAttribute('aria-controls') === 'peek-voice');
      select(pair === 'yue' && voice ? voice : switches[0]);
    };
    syncPair();
    document.querySelector('#pairs')?.addEventListener('click', syncPair);
    window.addEventListener('hashchange', syncPair);
    choices.hidden = false;
  }

  const zoom = preview.querySelector('dialog');
  if (zoom && typeof zoom.showModal === 'function') {
    zoom.querySelector('button').addEventListener('click', () => zoom.close());
    zoom.addEventListener('click', e => {
      if (e.target === zoom) zoom.close();
    });
    for (const link of preview.querySelectorAll('.peek-image')) {
      link.addEventListener('click', e => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const image = link.querySelector('img').cloneNode(false);
        image.loading = 'eager';
        zoom.querySelector('img')?.remove();
        zoom.append(image);
        zoom.showModal();
        e.preventDefault();
      });
    }
  }
}
