import {decode,selectSet,swap,review,practice} from './swap-engine.mjs';

const $=id=>document.getElementById(id);
const d=$('booth').dataset;
const steps=[...$('path').children];
const buttons=[...$('picks').children];
const models=[...document.querySelectorAll('#lesson button[data-word]')];
let code, cards, answers, phase, played, heard, active, revision=0;
const sample=()=>Math.floor(128*Math.random());
const link=n=>'#set-'+n;
function place(el) {
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}
function status(key,text) {$(key).textContent=text;}
function stop() {
  const prior=active;
  if (!prior) return;
  active=null;
  prior.audio.onended=prior.audio.onerror=prior.audio.onpause=null;
  prior.audio.pause();
  prior.audio.removeAttribute('src');
  prior.audio.load();
  prior.button.removeAttribute('aria-busy');
}
function startAudio(word,button,success,failure) {
  if (active) return;
  // Use a fresh element so a queued event for an earlier word cannot open a choice.
  const audio=$('tape').cloneNode(false);
  $('tape').replaceWith(audio);
  active={audio,button};
  button.setAttribute('aria-busy','true');
  const finish=ok=>{
    if (active?.audio!==audio) return;
    stop();
    if (ok) success();
    else failure();
  };
  audio.onended=()=>finish(true);
  audio.onerror=()=>finish(false);
  audio.onpause=()=>{if (!audio.ended) finish(false);};
  audio.src='words/en-'+word+'.mp3';
  try {
    const started=audio.play();
    if (started) started.catch(()=>finish(false));
  } catch {finish(false);}
}
function progress(n) {
  steps.forEach((el,i)=>{
    if (n===i) el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
    el.classList.toggle('past',n>i);
  });
}
function enablePicks(yes) {
  for (const btn of buttons) btn.disabled=!yes;
}
function beginQuestion(move=true) {
  phase='turn';
  played=false;
  const i=answers.length;
  progress(i<3?0:2);
  $('listen').hidden=false;
  $('lesson').hidden=true;
  enablePicks(false);
  status('seq',(i%3+1)+' / 3');
  status('stage',(i<3?d.before:d.after)+' · '+$('seq').textContent);
  status('label',d.play);
  status('hint',d.wait);
  cards[i].pair.forEach((word,side)=>{buttons[side].textContent=word;});
  if (move) place($('play'));
}
$('play').addEventListener('click',()=>{
  if (active || phase!=='turn') return;
  const {pair,key}=cards[answers.length];
  enablePicks(false);
  status('label',d.busy);
  status('hint',d.busy);
  startAudio(pair[key],$('play'),()=>{
    played=true;
    enablePicks(true);
    status('label',d.again);
    status('hint',d.ask);
  },()=>{
    enablePicks(played);
    status('label',played?d.again:d.play);
    status('hint',d.fail);
  });
});
function beginPractice() {
  phase='practice';
  heard=new Set();
  progress(1);
  status('stage',d.mid);
  status('hint',d.both);
  $('listen').hidden=true;
  $('lesson').hidden=false;
  $('continue').disabled=true;
  for (const b of models) b.querySelector('small').textContent='';
  place($('stage'));
}
models.forEach((btn,i)=>btn.addEventListener('click',()=>{
  if (active || phase!=='practice') return;
  status('hint',d.busy);
  $('continue').disabled=true;
  startAudio(practice[i],btn,()=>{
    heard.add(i);
    btn.querySelector('small').textContent='✓ '+d.heard;
    $('continue').disabled=heard.size!==2;
    status('hint',heard.size===2?d.heard+' · 2 / 2':d.both);
  },()=>{
    $('continue').disabled=heard.size!==2;
    status('hint',d.fail);
  });
}));
$('continue').addEventListener('click',()=>{
  if (!active && phase==='practice' && heard.size===2) beginQuestion();
});
buttons.forEach((btn,choice)=>btn.addEventListener('click',()=>{
  if (phase!=='turn' || active || !played || btn.disabled) return;
  enablePicks(false);
  answers.push(choice);
  if (answers.length===6) report();
  else if (answers.length===3) beginPractice();
  else beginQuestion();
}));

function element(name,text) {
  const el=document.createElement(name);
  if (text!==undefined) el.textContent=text;
  return el;
}
function report() {
  phase='done';
  progress(3);
  const {blocks,scores,focus}=review(code,answers);
  $('rows').replaceChildren();
  $('totals').replaceChildren();
  for (const [i,{matches,unsure}] of scores.entries()) {
    const total=element('div');
    const name=i===0?d.before:d.after;
    total.append(element('strong',name), element('b',matches+' / 3'),
        element('small',d.tally+' · '+matches+'　'+d.unsure+' · '+unsure));
    $('totals').append(total);
    $('rows').append(element('h3',name));
    for (const {pair,guess,key,win} of blocks[i]) {
      const row=element('div');
      row.className='row';
      for (const [k,w] of pair.entries()) {
        const btn=element('button');
        btn.type='button';
        const text=element('span',w);
        text.lang='en';
        if (key===k) {
          btn.className='played';
          btn.setAttribute('aria-label',d.clip+' · '+w);
        }
        btn.append(text);
        btn.addEventListener('click',()=>{
          if (phase!=='done'||active) return;
          status('again-hint',d.busy);
          startAudio(w,btn,()=>status('again-hint',d.heard+' · '+w),()=>status('again-hint',d.fail));
        });
        row.append(btn);
      }
      const item=element('div');
      item.append(element('b',win?'✓ '+d.correct:guess===2?'– '+d.unsure:d.wrong));
      if (guess<2) item.append(element('small',d.picked+' · '+pair[guess]));
      row.append(item);
      $('rows').append(row);
    }
  }
  status('pair',focus.join(' / '));
  status('target',focus.join(' / '));
  $('try').hidden=false;
  $('console').hidden=true;
  $('report').hidden=false;
  $('done').scrollIntoView({block:'start'});
  place($('done'));
}
function restart(n,move=true) {
  revision++;
  stop();
  code=n;
  cards=selectSet(code);
  answers=[];
  for (const anchor of document.querySelectorAll('nav a')) anchor.hash=link(code);
  $('report').hidden=true;
  $('try').hidden=true;
  $('console').hidden=false;
  $('url').hidden=true;
  status('msg','');
  status('again-hint','');
  beginQuestion(move);
}
$('copy').addEventListener('click',async()=>{
  if (phase!=='done') return;
  const version=revision;
  const url=document.querySelector('link[rel=canonical]').href+link(code);
  try {
    await navigator.clipboard.writeText(url);
    if (version===revision) status('msg',d.ok);
  } catch {
    if (version!==revision) return;
    $('url').href=url;
    status('url',url);
    $('url').hidden=false;
    status('msg',d.manual);
  }
});
$('retry').addEventListener('click',()=>{
  if (phase!=='done') return;
  // A replay always flips the two sets. A shared round uses the explicit code.
  const next=swap(code);
  if (location.hash) history.replaceState(null,'',location.pathname+location.search);
  restart(next);
});
window.addEventListener('hashchange',()=>{
  const changed=decode(location.hash);
  if (changed!==null && changed!==code) restart(changed);
});
function interrupt() {
  if (!active) return;
  stop();
  if (phase==='turn') {
    status('label',played?d.again:d.play);
    enablePicks(played);
    status('hint',played?d.ask:d.wait);
  } else if (phase==='practice') {
    $('continue').disabled=heard.size!==2;
    status('hint',d.both);
  } else status('again-hint','');
}
window.addEventListener('pagehide',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden) interrupt();});
restart(decode(location.hash) ?? sample(),false);
$('alternate').hidden=true;
$('booth').hidden=false;
