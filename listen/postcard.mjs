import {scenes, slips, copy} from './postcard-copy.mjs';

export function mark(choices, choice) {
  if (choices.length >= scenes.length || !Number.isInteger(choice) || !slips[choice]) return choices;
  return [...choices, choice];
}
export function total(choices) {
  return choices.filter((choice,i) => choice === scenes[i]?.answer).length;
}

function mount() {
  const words = copy[document.documentElement.lang];
  const get = id => document.getElementById(id);
  const picks = [...get('slips').querySelectorAll('button')];
  const next = get('next');
  let choices = [];
  function draw(focus) {
    const scene = scenes[choices.length];
    get('counter').textContent = (choices.length+1)+' / '+scenes.length;
    get('scene-title').textContent = words[scene.key][0];
    get('question').textContent = words[scene.key][1];
    get('scene').setAttribute('href','#pic-'+scene.key);
    get('response').hidden = true;
    get('feedback').textContent = '';
    next.hidden = true;
    for (const button of picks) {
      button.disabled = false;
      button.classList.remove('correct','miss');
    }
    if (focus) picks[0].focus({preventScroll:true});
  }
  for (const [i,button] of picks.entries()) button.addEventListener('click', () => {
    if (button.disabled || !next.hidden) return;
    const scene = scenes[choices.length];
    choices = mark(choices,i);
    picks.forEach(b=>b.disabled=true);
    picks[scene.answer].classList.add('correct');
    if (scene.answer!==i) button.classList.add('miss');
    get('response').hidden = false;
    get('feedback').textContent = scene.answer===i ? words.ok : words.see;
    get('reading').textContent = slips[scene.answer];
    get('written').textContent = scene.kanji;
    get('explanation').textContent = words[scene.key][2];
    next.textContent = choices.length===scenes.length ? words.all : words.next;
    next.hidden=false;
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest'});
  });
  next.addEventListener('click',()=>{
    if (next.hidden) return;
    if (choices.length===scenes.length) {
      get('summary').textContent = words.score+' · '+total(choices)+' / '+scenes.length;
      get('game').hidden = true;
      get('key').open = true;
      get('done').hidden = false;
      get('summary').focus();
      get('done').scrollIntoView({block:'start'});
    } else draw(true);
  });
  get('again').addEventListener('click',()=>{
    choices=[];
    get('done').hidden=true;
    get('key').open=false;
    get('game').hidden=false;
    draw(true);
    get('game').scrollIntoView({block:'start'});
  });
  if (typeof window.print==='function') {
    get('print').addEventListener('click',()=>window.print());
    get('print').hidden=false;
  }
  draw(false);
  get('paper').classList.add('screen-hidden');
  get('game').hidden=false;
}
if (typeof document !== 'undefined') mount();
