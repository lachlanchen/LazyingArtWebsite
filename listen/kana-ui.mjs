import { glyphs, start, turn, score } from './kana-round.mjs';

const byId=id=>document.getElementById(id);
const box=byId('till');
const copy=box.dataset;
const slots=[...box.querySelectorAll('.slot')];
const choices=[...byId('choice').querySelectorAll('button')];
const explanation=byId('explanation');
const advance=byId('advance');
const result=byId('status');
const gloss=byId('guide');
const example=byId('model');
const marked=byId('marked');
let ticket=start();

function show(shiftFocus) {
  const n=ticket.given.length;
  const finished=ticket.phase==='finish';
  const checking=ticket.phase==='check';
  const active=checking?n-1:n;
  byId('count').textContent=String(Math.min(4,active+1))+' / 4';
  slots.forEach((el,i)=>{
    el.classList.toggle('filled',i<n);
    el.classList.toggle('active',!finished && active===i);
    el.textContent=i<n?glyphs[i].sign:'';
  });
  byId('choice').hidden=finished;
  advance.hidden=!checking && !finished;
  explanation.hidden=!checking;
  byId('again').hidden=!checking;
  example.hidden=!finished;
  marked.hidden=finished;
  if (finished) {
    example.textContent='ローソンでTシャツを買う。';
    gloss.textContent=copy.recap;
    result.textContent=copy.total+' '+score(ticket)+' / 4';
    advance.textContent=copy.replay;
  } else {
    const g=glyphs[active];
    gloss.textContent=copy.question.replace('{}',g.sound);
    choices.forEach((el,side)=>{
      const index=ticket.order[active][side];
      el.disabled=checking;
      const mark=glyphs[index];
      el.querySelector('.kana').textContent=mark.sign;
      el.querySelector('.sound').textContent=checking?mark.sound:'';
      el.classList.toggle('right',checking && active===index);
      el.classList.toggle('wrong',checking && ticket.given[active]===index && index!==active);
    });
    if (checking) {
      const ok=ticket.given[active]===active;
      const reason=g.move==='↗'?copy.up:copy.down;
      result.textContent=[ok?copy.yes:copy.show,g.sign,g.sound,g.move,reason].join(' ');
      const drawing=byId('sweep-'+active).content.cloneNode(true);
      byId('demo').replaceChildren(drawing);
      advance.textContent=n===glyphs.length?copy.full:copy.next;
    } else {
      result.textContent=copy.try;
    }
  }
  if (shiftFocus) (advance.hidden?choices[0]:advance).focus({preventScroll:true});
}

choices.forEach((button,i)=>button.addEventListener('click',()=>{
  if(ticket.phase!=='choose') return;
  ticket=turn(ticket,ticket.order[ticket.given.length][i]);
  show(true);
}));
advance.addEventListener('click',()=>{
  if(ticket.phase==='choose')return;
  ticket=ticket.phase==='finish'?start():turn(ticket,'next');
  show(true);
});
byId('again').addEventListener('click',()=>{
  if (ticket.phase==='check') byId('demo').replaceChildren(byId('sweep-'+(ticket.given.length-1)).content.cloneNode(true));
});
show(false);
box.hidden=false;
byId('plain').hidden=true;
