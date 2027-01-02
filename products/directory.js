/* Progressive enhancement only: all products and links exist in the HTML. */
(() => {
  'use strict';
  const motionButton = document.querySelector('[data-motion-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'lazyingart-directory-motion';
  let preference = null;
  try { preference = localStorage.getItem(storageKey); } catch { /* Storage is optional. */ }
  const updateMotion = () => {
    const off = reducedMotion.matches || preference === 'off';
    document.documentElement.dataset.motion = off ? 'off' : 'on';
    motionButton.textContent = reducedMotion.matches ? 'Motion: reduced' : `Motion: ${off ? 'off' : 'on'}`;
    motionButton.setAttribute('aria-pressed', String(off));
    motionButton.setAttribute('aria-label', reducedMotion.matches ? 'Animations off: follows your system preference' : `${off ? 'Enable' : 'Pause'} animations`);
    motionButton.disabled = reducedMotion.matches;
  };
  motionButton.hidden = false;
  motionButton.addEventListener('click', () => {
    preference = document.documentElement.dataset.motion === 'on' ? 'off' : 'on';
    try { localStorage.setItem(storageKey, preference); } catch { /* Storage is optional. */ }
    updateMotion();
  });
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();

  const input = document.querySelector('#product-search');
  const cards = [...document.querySelectorAll('[data-product], [data-guide]')];
  const sections = [...document.querySelectorAll('[data-section]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const stores = new Map(cards.map(card => [card, card.querySelectorAll('a[data-store]')]));
  const highlights = document.querySelectorAll('[data-release-store]');
  const apps = document.querySelector('.apps-section');
  const publisher = apps.querySelector('.publisher-links');
  const hint = apps.querySelector('.work-heading > p');
  const defaultHint = hint.textContent;
  const intro = apps.querySelector('.work-heading > div');
  const devices = new Map(filters.filter(f => f.dataset.platform).map(f => [f.id, f]));
  const status = document.querySelector('.result-status');
  const empty = document.querySelector('.empty-state');
  const toolbar = document.querySelector('#directory');
  const normalize = value => value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[&·]/g, ' ').replace(/\s+/g, ' ').trim();
  const text = new Map(cards.map(card => [card, normalize(card.textContent)]));
  let category = 'all';
  input.closest('label').hidden = false;
  const deviceNav = document.querySelector('.device-nav');
  if (deviceNav) deviceNav.hidden = false;
  const apply = () => {
    const words = normalize(input.value).split(' ').filter(Boolean);
    const device = devices.get(category);
    // Device results start with the matching apps. Other platforms remain in the full directory.
    publisher.hidden = Boolean(device);
    hint.textContent = device ? 'Open the store for local prices. Choose Apps to see all downloads.' : defaultHint;
    intro.classList.toggle('sr-only', Boolean(device));
    apps.classList.toggle('device-results', Boolean(device));
    for (const note of highlights) {
      note.hidden = Boolean(device) && note.dataset.releaseStore !== device.dataset.platform;
    }
    let projects = 0;
    let guides = 0;
    for (const card of cards) {
      // A mention of a device in the description isn't proof of a live release.
      let found = false;
      for (const link of stores.get(card)) {
        const match = link.dataset.store === device?.dataset.platform;
        link.classList.toggle('store-match', match);
        if (match) found = true;
      }
      const inCategory = device ? found : category === 'all'
        || (category === 'apps' ? card.hasAttribute('data-app') : card.dataset.category === category);
      card.hidden = !inCategory || !words.every(word => text.get(card).includes(word));
      if (!card.hidden) card.hasAttribute('data-guide') ? guides++ : projects++;
    }
    for (const section of sections) section.hidden = !section.querySelector('[data-product]:not([hidden]), [data-guide]:not([hidden])');
    for (const filter of filters) {
      if (filter.dataset.filter === category) filter.setAttribute('aria-current', 'true');
      else filter.removeAttribute('aria-current');
    }
    empty.hidden = projects + guides > 0;
    if (device) {
      status.textContent = `${projects} ${projects === 1 ? 'app' : 'apps'} for ${device.textContent}${input.value.trim() ? ` matching “${input.value.trim()}”` : ''}`;
      return;
    }
    status.textContent = category === 'all' && !words.length ? 'Find your app, or wander a little.' : `${projects} ${projects === 1 ? 'project' : 'projects'}${guides ? ` · ${guides} ${guides === 1 ? 'guide' : 'guides'}` : ''}${input.value.trim() ? ` matching “${input.value.trim()}”` : ''}`;
  };
  const reset = () => { category = 'all'; input.value = ''; apply(); };
  const removeDeviceHash = () => {
    if (devices.has(location.hash.slice(1))) history.replaceState(history.state, '', '#directory');
  };
  input.addEventListener('input', apply);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); input.value = ''; apply(); }
  });
  for (const filter of filters) filter.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    category = filter.dataset.filter;
    if (devices.has(category)) history.replaceState(history.state, '', filter.hash);
    else removeDeviceHash();
    apply();
    toolbar.scrollIntoView({block: 'start'});
  });
  document.querySelector('[data-reset]').addEventListener('click', () => { removeDeviceHash(); reset(); input.focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.closest('input, textarea, select, [contenteditable]')) {
      event.preventDefault(); input.focus();
    }
  });
  const revealHash = () => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (devices.has(id)) {
      category = id;
      input.value = '';
      apply();
      requestAnimationFrame(() => toolbar.scrollIntoView({behavior: 'instant', block: 'start'}));
      return;
    }
    if (devices.has(category)) reset();
    const target = document.getElementById(id);
    if (target?.matches('[data-product], [data-section]')) {
      reset();
      requestAnimationFrame(() => target.scrollIntoView({behavior: 'instant', block: 'start'}));
    }
  };
  document.querySelectorAll('.directory-hero a[href^="#"]').forEach(link => link.addEventListener('click', reset));
  window.addEventListener('hashchange', revealHash);
  apply();
  revealHash();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        if (document.documentElement.dataset.motion !== 'off') entry.target.classList.add('revealing');
        observer.unobserve(entry.target);
      }
    }, {threshold: 0.08});
    cards.forEach(card => observer.observe(card));
  }
})();
