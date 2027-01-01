import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sets,practice,selectSet,swap,decode,review} from '../listen/swap-engine.mjs';

const file=s=>new URL('../'+s,import.meta.url);
const read=s=>readFileSync(file(s),'utf8');
const raw=JSON.parse(read('tools/word-swap.json'));
test('three listening pages build from one source and fourteen app recordings',()=>{
  execFileSync(process.execPath,[fileURLToPath(file('tools/build-swap.mjs')),'--check']);
  assert.deepEqual(raw.sets,sets);
  assert.deepEqual(raw.practice,practice);
  assert.equal(Object.keys(raw.clips).length,14);
  assert.deepEqual(Object.keys(raw.clips).sort(),[...sets.flat(2),...practice].sort());
  for (const [name,digest] of Object.entries(raw.clips)) {
    const buf=readFileSync(file('listen/words/en-'+name+'.mp3'));
    assert.equal(createHash('sha256').update(buf).digest('hex'),digest);
  }
});
for (const d of raw.editions) {
  test(d.lang+' exact destinations, captions, word choices and accessible fallback',()=>{
    const name='swap'+d.suffix+'.html';
    const page=read('listen/'+name);
    for (const phrase of [d.both,d.ok,d.fail,d.buy,d.price,d.unsure]) assert.ok(page.includes(phrase));
    assert.equal((page.match(/href="words\/en-([a-z]+)\.mp3"/g)||[]).length,14);
    assert.equal((page.match(/data-word=/g)||[]).length,2);
    assert.equal((page.match(/<audio\b/g)||[]).length,1);
    assert.ok(page.includes('https://apps.apple.com/app/id6808872450'));
    assert.ok(page.includes('https://play.google.com/store/apps/details?id=art.lazying.landn.pro"'));
    assert.ok(page.includes('https://play.google.com/store/apps/details?id=art.lazying.landn"'));
    assert.ok(page.includes('https://l-and-n.lazying.art/'));
    assert.ok(page.includes('aria-current="page"'));
    assert.ok(read('listen/'+(d.home==='./'?'index.html':d.home)).includes('href="'+name+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art/listen/'+name+'</loc>'));
    assert.doesNotMatch(page,/<(?:form|textarea|iframe|input)\b|<script.*https?:|autoplay|loop\s*=/i);
    const p=readFileSync(file('listen/swap'+d.suffix+'.png'));
    assert.deepEqual([p.readUInt32BE(16),p.readUInt32BE(20)],[1200,630]);
  });
}
test('the audio and chooser do not read a microphone or store or upload answers',()=>{
  const js=read('listen/swap.mjs');
  assert.doesNotMatch(js,/getUserMedia|MediaRecorder|\.cookie|sendBeacon|XMLHttpRequest|\bfetch\(|Storage|https?:|innerHTML|clipboard\.read/);
  assert.match(js,/navigator.clipboard.writeText\(url\)/);
  assert.match(js,/canonical.*\.href\+link\(code\)/);
  assert.match(js,/if \(changed!==null && changed!==code\)/);
});
test('all 128 link codes make distinct decks, with disjoint practice and both orders',()=>{
  const decks=new Set();
  for (let code=0;code<128;code++) {
    assert.equal(decode('#set-'+code),code);
    const deck=selectSet(code);
    assert.equal(deck.length,6);
    assert.equal(new Set([...deck.flatMap(row=>row.pair),...practice]).size,14);
    decks.add(deck.map(({pair,key})=>pair[key]).join('/'));
    const words=rows=>rows.map(({pair})=>pair);
    for (const r of [0,.119,.4,.75,1-Number.EPSILON]) {
      const reverse=selectSet(swap(code,r));
      assert.deepEqual(words(reverse.slice(0,3)),words(deck.slice(3)));
      assert.deepEqual(words(reverse.slice(3)),words(deck.slice(0,3)));
    }
  }
  assert.equal(decks.size,128);
});
test('reject unknown codes, fragments and incomplete or invalid answers',()=>{
  for (const h of ['','#set-01','#set-128','#set-4a','#set--1','#set-1.3','#set-2\n','#set-','1','#app','#SET-99']) {
    assert.equal(decode(h),null);
  }
  for (const n of [NaN,'2',128,-1,1.1,Infinity,null]) assert.throws(()=>selectSet(n));
  for (const ans of [[0],[1,0,0,0,0],[2,0,0,1,0,0,1],[2,0,3,1,0,0],new Array(6),[0,0,'0',0,0,0]]) {
    assert.throws(()=>review(1,ans));
  }
});
test('all 93,312 decisions separate the two halves and keep unsure distinct',()=>{
  let count=0;
  for (let code=0;code<128;code++) {
    const deck=selectSet(code);
    for (let n=0;n<729;n++) {
      const guesses=Array.from({length:6},(_,i)=>Math.floor(n/(3**i))%3);
      const actual=review(code,guesses);
      for (const i of [0,1]) {
        const group=guesses.slice(3*i,3*i+3);
        const matches=group.filter((g,k)=>deck[3*i+k].key===g).length;
        assert.equal(actual.scores[i].matches,matches);
        assert.equal(actual.scores[i].unsure,group.filter(g=>g===2).length);
      }
      const j=guesses.findIndex((g,i)=>g!==deck[i].key);
      assert.equal(actual.focus,deck[j<0?3:j].pair);
      count++;
    }
  }
  assert.equal(count,93312);
});
