// Six possible orders per pair. Never include the score, choices, or incoming query.
const button = document.getElementById('copy-round');
const link = document.getElementById('round-link');
const status = document.getElementById('copy-result');
const round = document.getElementById('recap');
const canonical = document.querySelector('link[rel="canonical"]')?.href;
if (button && link && round && status && canonical) {
  let pending = 0;
  button.addEventListener('click', async () => {
    if (round.hidden || !/^#(en|zh|yue)-[1-6]$/.test(link.hash)) return;
    const target = canonical + link.hash;
    if (link.href !== target) return;
    const attempt = ++pending;
    const stale = () => round.hidden || attempt !== pending || link.href !== target;
    let ok;
    try {
      await navigator.clipboard.writeText(target);
      ok = true;
    } catch {
      ok = false;
    }
    if (stale()) return;
    link.hidden = ok;
    status.textContent = ok ? button.dataset.done : button.dataset.manual;
    if (!ok) {
      link.focus({preventScroll:true});
      const range = document.createRange();
      range.selectNodeContents(link);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    (ok ? status : link).scrollIntoView({block:'nearest'});
  });
  button.hidden = false;
}
