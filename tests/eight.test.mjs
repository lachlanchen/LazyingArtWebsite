import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {counts, tickets, tally, place, rounds, size, total} from '../yum-cha/eight.mjs';
import {editions} from '../tools/eight-copy.mjs';

const file = path => readFileSync(new URL('../' + path, import.meta.url),'utf8');

test('each toss history belongs to exactly one named plate count',()=>{
  assert.equal(size,8);
  assert.equal(total,256);
  assert.equal(tickets.length,256);
  assert.equal(new Set(tickets.map(t=>t.bits)).size,256);
  assert.deepEqual(counts,[1,8,28,56,70,56,28,8,1]);
  assert.deepEqual(rounds,[{ways:[70,56],winner:0},{ways:[70,112],winner:1}]);
  for (const t of tickets){
    assert.match(t.bits,/^[01]{8}$/);
    assert.equal(t.yours,[...t.bits].reduce((s,b)=>s+Number(b),0));
    const given=tally(t.yours);
    assert.equal(given.mine + given.yours,8);
    const matching=tickets.filter(x=>x.yours===t.yours);
    const swapped=tickets.filter(x=>x.yours===8-t.yours);
    assert.equal(given.named,matching.length);
    assert.equal(given.either,new Set([...matching,...swapped]).size);
    assert.equal(Math.log2(given.either/given.named),t.yours===4?0:1);
  }
  assert.deepEqual(tally(6),{yours:6,mine:2,named:28,either:56});
});

test('all 2,048 one-dumpling moves change just that place and reverse exactly',()=>{
  for(let id=0;id<total;id++) for(let n=0;n<size;n++){
    const dest=place(id,n);
    assert.equal(place(dest,n),id);
    [...tickets[id].bits].forEach((v,j)=>assert.equal(v===tickets[dest].bits[j],n!==j));
  }
  for (const value of [null,-1,1.5,'1',undefined,256]) {
    assert.throws(()=>tally(value),RangeError);
    assert.throws(()=>place(value,0),RangeError);
    assert.throws(()=>place(0,value),RangeError);
  }
  assert.throws(()=>place(0,8),RangeError);
  assert.throws(()=>tally(9),RangeError);
});

test('the puzzle is local, unmetered, and readable without script',()=>{
  execFileSync(process.execPath, ['tools/build-eight.mjs','--check'],{cwd:new URL('..',import.meta.url)});
  const ui=file('yum-cha/eight-ui.mjs') + file('yum-cha/eight.mjs');
  assert.doesNotMatch(ui,/localStorage|sendBeacon|cookie|location|fetch\(|Math\.random|http|setInterval/i);
  for(const c of editions) {
    const name='eight'+c.suffix+'.html';
    const html=file('yum-cha/'+name);
    assert.ok(file('discovery-sitemap.xml').includes('<loc>https://lazying.art/yum-cha/'+name+'</loc>'));
    assert.equal((html.match(/class="har"/g)||[]).length,8);
    assert.equal((html.match(/class="basket"/g)||[]).length,2);
    assert.equal((html.match(/class="pick"/g)||[]).length,4);
    const paper=html.split('id="paper"')[1].split('</details>')[0];
    assert.ok(paper.includes(c.reveal) && paper.includes(c.why[0]) && paper.includes(c.why[1]));
    assert.ok(html.includes('https://lachlan.lazying.art/Bunko/?book=physics-statistical-mechanics'));
    assert.ok(html.includes('https://apps.apple.com/app/id6815137919'));
    assert.ok(html.includes('https://play.google.com/store/apps/details?id=art.lazying.bunko'));
    assert.ok(html.includes(c.prices[0]) && html.includes(c.prices[1]));
    assert.match(html,/Susskind/);
    assert.match(html,/AI/);
    assert.doesNotMatch(html,/<form|<audio|<video|<iframe|<script[^>]+https:|undefined/);
  }
});
