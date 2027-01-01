import {rounds, tally, tickets, place} from './eight.mjs';
const get = id => document.getElementById(id);
const table = get('table');
const turns = [...table.querySelectorAll('.question')];
const order = document.querySelector('.order');
const dishes = [...order.querySelectorAll('button')];
const legend = [...document.querySelectorAll('.matrix li b')];
const squares = document.querySelector('.squares');
const cells = tickets.map(()=>squares.appendChild(document.createElement('i')));
let ticket;

function show(id) {
  ticket = id;
  const {bits, yours} = tickets[id];
  const {mine, named, either} = tally(yours);
  const names = order.dataset;
  dishes.forEach((dish,i) => {
    const toYou = bits[i] === '1';
    const who = toYou ? names.yours : names.mine;
    dish.dataset.side = toYou ? 'you' : 'me';
    dish.querySelector('span').textContent = who;
    dish.setAttribute('aria-label', [names.who, i + 1, who, toYou ? names.me : names.you].join(' '));
  });
  get('given').textContent = get('given').dataset.format.replace('{you}', yours).replace('{me}', mine);
  get('named').textContent = named;
  get('either').textContent = either;
  const bit = get('bit');
  bit.textContent = yours === mine ? bit.dataset.equal :
    yours === 5 || mine === 5 ? bit.dataset.five : bit.dataset.other;
  tickets.forEach((candidate,i) => {
    const kind = candidate.yours === yours ? 0 : candidate.yours === mine ? 1 : 2;
    cells[i].className = 'mark' + kind;
  });
  [named, either - named, tickets.length - either].forEach((n,i) => legend[i].textContent = n);
}

function focus(node){
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'nearest'});
}

function choose(turn, i, pick){
  if (turn.hidden || !turn.querySelector('.result').hidden) return;
  const success = pick === rounds[i].winner;
  turn.querySelectorAll('.pick').forEach((el,k)=>{
    el.disabled = true;
    if (k === rounds[i].winner) el.classList.add('winner');
    el.querySelector('.score').hidden = false;
  });
  turn.querySelector('[data-verdict]').textContent = success ? table.dataset.right : table.dataset.miss;
  turn.querySelector('.result').hidden = false;
  if (i===1) {
    show(0b11100101);
    get('count').hidden = false;
  }
  focus(turn.querySelector('h3'));
  turn.querySelector('.result').scrollIntoView({block:'nearest'});
}
turns.forEach((turn,i) => {
  turn.querySelectorAll('.pick').forEach((p,k)=>p.addEventListener('click',()=>choose(turn,i,k)));
});
table.querySelector('[data-next]').addEventListener('click', () => {
  if (turns[0].hidden || turns[0].querySelector('.result').hidden) return;
  turns[0].hidden = true;
  turns[1].hidden = false;
  focus(turns[1].querySelector('h2'));
  table.scrollIntoView({block:'nearest'});
});
dishes.forEach((dish,i) => dish.addEventListener('click',()=>show(place(ticket,i))));

function setup() {
  get('count').hidden = true;
  document.querySelectorAll('details').forEach(e=>e.open = false);
  turns.forEach((turn,i)=>{
    turn.hidden = i!==0;
    turn.querySelector('.result').hidden = true;
    turn.querySelectorAll('.pick').forEach(el=>{
      el.disabled = false;
      el.classList.remove('winner');
      el.querySelector('.score').hidden = true;
    });
  });
}
get('again').addEventListener('click',()=>{
  setup();
  focus(turns[0].querySelector('h2'));
  table.scrollIntoView({block:'nearest'});
});
setup();
get('paper').hidden = true;
table.hidden = false;
