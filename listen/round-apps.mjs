// Keep one source of truth for each edition, its price and its destination.
// Leave the original jump and price in place if any edition is missing.
const choices = document.getElementById('round-apps');
if (choices) {
  const stores = [...document.querySelectorAll('#get .row > a.buy[href]')];
  const trial = document.querySelector('#get > a.trial[href]');
  const row = choices.querySelector('.round-editions');
  const starter = choices.querySelector('.starter');
  const jump = document.querySelector('#recap > .peek-cta');
  const price = document.querySelector('#recap > .peek-price');
  if (row && starter && jump && price && stores.length === 2 &&
      new Set([...stores, trial].map(a => a?.href)).size === 3 &&
      [...stores, trial].every(a => a?.protocol === 'https:')) {
    for (const link of stores) row.append(link.cloneNode(true));
    starter.href = trial.href;
    jump.hidden = price.hidden = true;
    choices.hidden = false;
  }
}
