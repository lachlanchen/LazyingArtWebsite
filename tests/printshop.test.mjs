import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {subjects, backgrounds, orders, change} from '../listen/printshop.mjs';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root),'utf8');
const editions = JSON.parse(read('tools/printshop-copy.json'));
const words = ['공','궁','논','눈'];

test('the two minimal pairs have the same onset and coda, and differ by ㅗ and ㅜ', () => {
  assert.deepEqual([...subjects,...backgrounds], words);
  for (const pair of [subjects,backgrounds]) {
    const [[one,o,end],[two,u,last]] = pair.map(w=>[...w.normalize('NFD')]);
    assert.deepEqual([one,end],[two,last]);
    assert.deepEqual([o,u],['\u1169','\u116e']);
  }
});

test('either label toggles only its own illustration, in either order', () => {
  assert.deepEqual(orders, [3,1,2,0]);
  for (const from of orders) for (const to of orders) {
    const a = subjects[to>>1], b = backgrounds[to%2];
    assert.equal(change(change(from,a),b),to);
    assert.equal(change(change(from,b),a),to);
    assert.equal(change(from,a)%2,from%2);
    assert.equal(change(from,b)>>1,from>>1);
  }
  for (const bad of [null,-1,0.5,4,'0',Infinity]) assert.throws(()=>change(bad,'공'));
  for (const bad of ['', '오', '궁 ',0, null]) assert.throws(()=>change(0,bad));
});

test('three reproducible pages, one offline game, one local share card', () => {
  execFileSync(process.execPath,[fileURLToPath(new URL('tools/build-printshop.mjs',root)), '--check']);
  assert.equal(editions.length,3);
  assert.doesNotMatch(read('listen/printshop.mjs'), /getUserMedia|fetch\(|localStorage|document\.cookie|innerHTML/);
  const png = readFileSync(new URL('listen/printshop.png',root));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [1200,630]);
});

for (const d of editions) test(d.lang+' has every scene, no-script key and the intended course editions', () => {
  const file = 'printshop'+d.suffix+'.html';
  const html = read('listen/'+file);
  assert.deepEqual([...html.matchAll(/data-key="(.)"/gu)].map(x=>x[1]),words);
  assert.deepEqual([...html.matchAll(/<dt lang="ko">(.)<\/dt>/gu)].map(x=>x[1]),words);
  assert.equal(new Set(d.scenes).size,4);
  for (const i of orders) assert.ok(html.includes('data-order'+i+'="'+d.scenes[i]+'"'));
  for (const expected of [
    'https://apps.apple.com/app/id6819458905',
    'https://play.google.com/store/apps/details?id=art.lazying.clearpair.korean',
    'https://language-agent.lazying.art/korean/?web=1'
  ]) assert.equal(html.split('href="'+expected+'"').length,2);
  assert.ok(html.includes(d.cost) && html.includes(d.cost2));
  assert.ok(read('listen/'+(d.suffix.slice(1)||'index')+'.html').includes('href="'+file+'"'));
  assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art/listen/'+file+'</loc>'));
  assert.ok(html.includes('data-done="'+d.done+'"'));
});
