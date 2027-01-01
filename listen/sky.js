(() => {
  const node = id => document.getElementById(id);
  const audio = node('word');
  const area = node('play');
  const speak = node('hear');
  const next = node('next');
  const cards = [...area.querySelectorAll('.choice')];
  const languages = [...area.querySelectorAll('[data-lang]')];
  const cues = {zh: {l:'zh-lan', n:'zh-nan'}, yue:{l:'yue-laam', n:'yue-naam'}};
  const prompt = [node('line').textContent,node('hint').textContent];
  let lang = languages.find(b=>b.getAttribute('aria-pressed')==='true').dataset.lang;
  let cue = 'l', ticket = 0, phase;
  function message(id) {
    const lines = id ? [...node(id).content.children].map(el=>el.textContent) : prompt;
    node('line').textContent = lines[0];
    node('hint').textContent = lines[1];
  }
  function controls() {
    speak.disabled = phase==='playing';
    next.disabled = phase!=='solved' && (phase!=='answer' || !cards.some(card=>card.getAttribute('aria-pressed')==='true'));
    cards.forEach(card => {card.disabled = phase!=='answer';});
  }
  function reset() {
    ticket++;
    audio.onended = audio.onerror = null;
    audio.pause();
    audio.removeAttribute('src');
    phase = 'new';
    languages.forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.lang===lang)));
    area.classList.remove('solved');
    for (const card of cards) {
      card.setAttribute('aria-pressed','false');
      card.classList.remove('match');
      card.querySelector('.name').hidden = true;
      const reading = card.querySelector('.name small');
      reading.textContent = reading.dataset[lang];
    }
    next.textContent = next.dataset.check;
    message();
    controls();
  }
  function listen() {
    const current = ++ticket;
    const done = phase==='solved';
    phase = 'playing';
    controls();
    const finish = failure => {
      if(current!==ticket) return;
      ticket++;
      phase = done ? 'solved' : failure ? 'new' : 'answer';
      message(failure ? 'fail' : done ? (cue==='l'?'double':'single') : null);
      controls();
    };
    audio.onerror = () => finish(true);
    audio.onended = () => finish(false);
    audio.src = 'words/'+cues[lang][cue]+'.mp3';
    try { audio.play().catch(()=>finish(true)); } catch { finish(true); }
  }
  languages.forEach(b=>b.addEventListener('click',()=>{
    if (lang!==b.dataset.lang) {lang=b.dataset.lang;reset();}
  }));
  speak.addEventListener('click',listen);
  for (const card of cards) card.addEventListener('click',()=>{
    if (phase!=='answer') return;
    card.setAttribute('aria-pressed',String(card.getAttribute('aria-pressed')!=='true'));
    message();
    controls();
  });
  next.addEventListener('click',()=>{
    if (phase==='solved') {
      cue = cue==='l'?'n':'l';
      reset();
      listen();
      return;
    }
    if (phase!=='answer') return;
    const matches = card=>card.dataset.cue===cue;
    const all = cards.every(card=>(card.getAttribute('aria-pressed')==='true')===matches(card));
    if (!all) {
      const partial = cards.filter(card=>card.getAttribute('aria-pressed')==='true').every(matches);
      message(partial ? 'more' : 'nope');
      return;
    }
    phase='solved';
    area.classList.add('solved');
    for (const card of cards) {
      card.querySelector('.name').hidden = false;
      card.classList.toggle('match',matches(card));
    }
    next.textContent = next.dataset.next;
    message(cue==='l'?'double':'single');
    controls();
  });
  reset();
  area.hidden=false;
})();
