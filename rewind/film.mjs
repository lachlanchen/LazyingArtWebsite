import {editions} from './copy.mjs';
import {frame,coil} from './model.mjs';

const $ = id=>document.getElementById(id);
const text = editions.find(ed=>ed.lang===document.documentElement.lang);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wheels = [...document.querySelectorAll('#wheels use')];
const clues = [...$('clues').querySelectorAll('button')];
const start = -0.10, end = 1;
let direction = 1, seconds = 0, request = null;
const display = v => (Math.abs(v)<.005?'0.00':v.toFixed(2)).replace('-','−');
function move(t) {
  seconds = t;
  const {x,pixels,rotation} = frame(t,direction);
  $('cart').setAttribute('transform','translate('+pixels.toFixed(3)+' 0)');
  $('spring').setAttribute('d',coil(pixels));
  $('spring').setAttribute('stroke-width',Math.min(4, (236+pixels)/12*.56));
  for (const wheel of wheels) wheel.setAttribute('transform','rotate('+rotation.toFixed(3)+')');
  $('time').textContent = display(t)+' s';
  $('pos').textContent = display(x)+' m';
  $('timebar').value = Math.round(t*100);
  $('timebar').setAttribute('aria-valuetext',text.time+' '+$('time').textContent+', '+text.pos+' '+$('pos').textContent);
  $('state').textContent = request!==null ? text.moving : t<0 ? text.before : t===0 ? text.now : text.after;
  $('play').textContent = request!==null ? text.pause : t>=end ? text.replay : text.play;
}
function stop() {
  if (request!==null) cancelAnimationFrame(request);
  request = null;
  move(seconds);
}
function play() {
  if (request!==null) return stop();
  const begin = seconds>=end ? start : seconds;
  const stamp = performance.now();
  // Four wall seconds for every second on the cart's clock.
  const tick = clock => {
    const t = Math.min(end,begin+Math.max(0,clock-stamp)/4000);
    request = t<end ? requestAnimationFrame(tick) : null;
    move(t);
  };
  request = requestAnimationFrame(tick);
  move(begin);
}
function choose(id) {
  stop();
  for (const button of clues) button.setAttribute('aria-pressed',String(button.id===id));
  $('question').hidden = id!=='old';
  $('transport').hidden = true;
  move(id==='old'?start:0);
  if (id==='old') {
    $('reply').textContent = direction===1?text.earlierLeft:text.earlierRight;
  } else if (id) {
    $('reply').textContent = text[id+'Answer']+' '+text.more;
  } else {
    $('reply').textContent = text.hint;
    $('state').textContent = text.paused;
  }
}
for (const button of clues) button.addEventListener('click',()=>choose(button.id));
function answer(side) {
  $('question').hidden = true;
  $('transport').hidden = false;
  $('reply').textContent = (direction===side?text.correct:text.missed)+' '+
    (direction===1?text.answerRight:text.answerLeft);
  $('play').focus({preventScroll:true});
  if (reduced.matches) move(end);
  else play();
}
$('left').onclick=()=>answer(-1);
$('right').onclick=()=>answer(1);
$('timebar').oninput=event=>{
  const t = Number(event.target.value)/100;
  stop();
  move(t);
};
$('play').onclick=play;
$('origin').onclick=()=>{stop(); move(0);};
$('reverse').onclick=()=>{
  direction*=-1;
  choose('old');
  $('reply').textContent=text.flipped+' '+$('reply').textContent;
  $('old').focus({preventScroll:true});
};
$('again').onclick=()=>{
  direction=1;
  choose(null);
  $('force').focus({preventScroll:true});
  $('copy-result').textContent='';
  $('plain-url').hidden=true;
};
$('copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText($('plain-url').href);
    $('copy-result').textContent=text.copied;
    $('plain-url').hidden=true;
  } catch {
    $('copy-result').textContent=text.problem;
    $('plain-url').hidden=false;
  }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && request!==null)stop();});
reduced.addEventListener('change',()=>{if(reduced.matches && request!==null)stop();});
$('lab').hidden=false;
$('fallback').hidden=true;
