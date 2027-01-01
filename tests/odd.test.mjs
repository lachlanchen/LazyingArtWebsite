import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { count, first, setNumber, deck, another } from '../listen/odd.mjs';

const root = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const editions = [
  ['en','index','odd','US$0.99','US$0.99'],
  ['zh-Hant','zh','odd-zh','HK$8 · NT$30','HK$8 · NT$34'],
  ['zh-Hans','hans','odd-hans','中国大陆 ¥8 · US$0.99 · S$0.98','US$0.99 · S$1.48']
];

test('the travel puzzle has three letters even after three misses', () => {
  const rounds = deck(first);
  assert.equal(first,60);
  assert.equal(rounds.map(r => r.key).join(''),'CAB');
  assert.deepEqual(rounds.map(r => r.clips.map(w => w.audio)),[
    ['en-light','en-light','en-night'],
    ['zh-nan','zh-lan','zh-lan'],
    ['yue-nei','yue-lei','yue-nei']
  ]);
});
test('invalid and ambiguous mix numbers cannot supply arbitrary files', () => {
  for (const input of ['-2','0','0x01','1.0','002','1a',' 2','+9','217',null,'1/../2','2e2','1\n'])
    assert.equal(setNumber(input),first);
  for (const n of [0, 217, -1, 1.2, '9', NaN, Infinity]) assert.throws(() => deck(n),RangeError);
});
test('each shuffle can reach all 215 other mixes but cannot immediately repeat', () => {
  for (let i=1;i<=count;i++) {
    const alternatives = new Set();
    for (let j=0;j<count-1;j++) alternatives.add(another(i, (j+0.5)/(count-1)));
    assert.equal(alternatives.size,215);
    assert.ok(!alternatives.has(i) && Math.min(...alternatives)>0 && Math.max(...alternatives)<=216);
  }
});
test('generated pages and language selectors match the source', () => {
  execFileSync(process.execPath,['tools/build-odd.mjs','--check'],{cwd:root});
});
for (const [lang,home,slug,ios,android] of editions) {
  test(lang+' all 216 mixes have one audible singleton per round', () => {
    const variants = new Set();
    const seen = new Map();
    for (let j=1;j<=count;j++) {
      const id = setNumber(String(j));
      assert.equal(id,j);
      const rounds = deck(id, lang);
      variants.add(JSON.stringify(rounds));
      const three = rounds.map(r=>r.key).join('');
      seen.set(three,(seen.get(three)||0)+1);
      assert.equal(rounds.length,3);
      rounds.forEach(({odd,key,clips},i) => {
        assert.equal(clips.length,3);
        assert.equal(new Set(clips.map(a=>a.audio)).size,2);
        const k = clips.findIndex(a => clips.filter(b=>a.audio===b.audio).length===1);
        assert.equal(k,odd);
        assert.equal('ABC'[k],key);
        for (const {text,cue,audio} of clips) {
          assert.ok(audio.startsWith(['en-','zh-','yue-'][i]));
          assert.ok(read('listen/ear.js').includes("'"+audio+"'"));
          assert.ok(cue.length);
          if(audio==='zh-lan') assert.equal(text,lang==='zh-Hans'?'蓝':'藍');
        }
      });
    }
    assert.equal(variants.size,count);
    assert.equal(seen.size,27);
    assert.ok([...seen.values()].every(n=>n===8));
  });
  test(lang+' has working discovery and prices for the exact store editions', () => {
    const url='https://lazying.art/listen/'+slug+'.html';
    const body=read('listen/'+slug+'.html');
    const href='href="'+slug+'.html"';
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.ok(read('listen/'+home+'.html').includes(href));
    assert.ok(body.includes('<html lang="'+lang+'">'));
    assert.ok(body.includes('rel="canonical" href="'+url+'"'));
    for (const [l,,other] of editions) {
      assert.ok(body.includes('hreflang="'+l+'" href="https://lazying.art/listen/'+other+'.html"'));
      if (l!==lang) assert.ok(body.includes('href="'+other+'.html"'));
    }
    assert.ok(body.includes('href="https://apps.apple.com/app/id6808872450">L &amp; N · App Store <span>'+ios+'</span>'));
    assert.ok(body.includes('href="https://play.google.com/store/apps/details?id=art.lazying.landn.pro">L &amp; N Pro · Google Play <span>'+android+'</span>'));
    assert.ok(body.includes('href="https://play.google.com/store/apps/details?id=art.lazying.landn"'));
    assert.ok(body.includes('<noscript>'));
    assert.doesNotMatch(body,/autoplay|<iframe|\btracking|<form|[?&]utm_|login|250 USD/);
    assert.ok(body.includes('role="status"'));
  });
}
test('no microphone, analytics, permanent storage or external media', () => {
  const src=read('listen/odd-player.mjs');
  assert.doesNotMatch(src,/getUserMedia|localStorage|sessionStorage|sendBeacon|new WebSocket|https?:|innerHTML/);
  assert.equal(src.match(/fetch\(/g).length,1);
  assert.match(src,/fetch\('words\/' \+ name \+ '.mp3'\)/);
});
