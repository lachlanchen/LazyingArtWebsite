import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {versions} from '../listen/kana-copy.mjs';
import {mark,total} from '../listen/postcard.mjs';
import {copy,scenes,slips} from '../listen/postcard-copy.mjs';

const file = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('each of 16 routes uses the same two slips with only the consonant hold changed', () => {
  assert.deepEqual(slips,['きてください','きってください']);
  const key=[1,0,0,1];
  assert.deepEqual(scenes.map(s=>s.kanji),['切手ください。','来てください。','着てください。','切ってください。']);
  assert.deepEqual(scenes.map(s=>s.answer),key);
  const counts=[0,0,0,0,0];
  for(let n=0;n<16;n++) {
    let steps=[], correct=0;
    for(let i=0;i<4;i++) {
      for(const bad of [-1,2,undefined,0.1,'0',true,NaN,null])
        assert.equal(mark(steps,bad),steps);
      const choice=(n>>i)&1;
      if(choice===key[i]) correct++;
      steps=mark(Object.freeze(steps),choice);
      assert.equal(total(steps),correct);
    }
    counts[total(steps)]++;
    assert.equal(mark(steps,1),steps);
  }
  assert.deepEqual(counts,[1,4,6,4,1]);
});

test('regeneration, static fallback and paper edition keep answer order in all three languages', () => {
  execFileSync(process.execPath,['tools/build-postcard.mjs','--check'],{cwd:new URL('../',import.meta.url)});
  for(const v of versions) {
    const name=v.file.replace('kana','postcard');
    const c=copy[v.lang];
    const page=file('listen/'+name);
    const offline=page.split('<section id="paper">')[1].split('</section>')[0];
    const key=page.split('<details id="key">')[1].split('</details>')[0];
    assert.ok(page.includes(c.start) && page.includes(c.tip));
    assert.equal((page.match(/id="pic-\w+"/g)||[]).length,4);
    assert.equal((page.match(/type="button" lang="ja"/g)||[]).length,2);
    assert.doesNotMatch(page,/undefined|utm_|javascript:|<form|fbclid/);
    let pos=0;
    for(const s of scenes) {
      const line=slips[s.answer]+' → '+s.kanji;
      const cue=offline.indexOf(c[s.key][1]);
      assert.ok(cue>pos && cue<offline.indexOf('answer-strip'));
      pos=cue;
      for(const block of [offline,key]) assert.ok(block.includes(line) && block.includes(c[s.key][2]));
    }
    assert.match(key,/<b>き<\/b><b class="small">っ<\/b><b>て<\/b>/);
    assert.ok(file('discovery-sitemap.xml').includes('https://lazying.art/listen/'+name+'</loc>'));
    for(const route of ['listen/'+v.file, 'try/'+(v.lang==='en'?'index.html':v.home)])
      assert.ok(file(route).includes(name));
    assert.ok(page.includes('href="'+v.file+'"'));
    assert.ok(page.includes('apps.apple.com/app/id6819458905'));
    assert.ok(page.includes('details?id=art.lazying.clearpair.japanese'));
    for(const word of [v.apple,v.play,...v.prices,v.terms,c.offer]) assert.ok(page.includes(word));
    assert.match(c.offer,/ClearPair.*来て.*切手.*坂.*作家/);
  }
  assert.doesNotMatch(file('listen/postcard.mjs'),/localStorage|speechSynthesis|fetch\(|\.cookie|innerHTML|getUserMedia/);
});
