import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';

const url=file=>new URL('../'+file,import.meta.url);
const text=file=>read(url(file),'utf8');
const editions=JSON.parse(text('tools/thanks-data.json'));
const sitemap=text('discovery-sitemap.xml');

test('four Cantonese conversations with a reproducible untracked way to save each reaction',()=>{
  assert.deepEqual(new Set(editions.map(e=>e.lang)),new Set(['zh-Hant','zh-Hans','en','ja']));
  for(const name of ['order','thanks'])execFileSync(process.execPath,[fileURLToPath(url('tools/build-'+name+'.mjs')),'--check']);
  assert.doesNotMatch(text('yum-cha/thanks.js'),/localStorage|sessionStorage|cookie|sendBeacon|fetch|XMLHttpRequest|URLSearchParams|navigator|payment/i);
  const og=read(url('yum-cha/thanks.png'));
  assert.deepEqual([og.readUInt32BE(16),og.readUInt32BE(20)],[1200,630]);
});

for (const edition of editions) {
  const {lang,slug}=edition;
  const path='yum-cha/thanks'+slug+'.html', page=text(path);
  test(lang+' links both ways, with an explicit single-pack price and the two public GIFs',()=>{
    const full='https://lazying.art/'+path;
    assert.ok(sitemap.includes('<loc>'+full+'</loc>'));
    assert.ok(page.includes('<link rel="canonical" href="'+full+'">'));
    assert.ok(text('yum-cha/order'+slug+'.html').includes('href="thanks'+slug+'.html"'));
    assert.ok(page.includes('href="order'+slug+'.html"'));
    assert.ok(edition.price.includes('US$1') && page.includes(edition.price));
    assert.ok(page.includes(edition.copy));
    assert.deepEqual([...page.matchAll(/href="(https:\/\/aya\.lazying\.art[^"]+)"/g)].map(x=>x[1]),[
      'https://aya.lazying.art/media/cantonese/original/02-aya-please.gif',
      'https://aya.lazying.art/media/cantonese/original/03-zhuangzi-thanks.gif',
      'https://aya.lazying.art/pack/cantonese'
    ]);
    for(const q of editions)assert.ok(page.includes('hreflang="'+q.lang+'" href="https://lazying.art/yum-cha/thanks'+q.slug+'.html"'));
    assert.doesNotMatch(page,/checkout|signup=|<form|buy\.stripe\.com|<input|navigator\.share|<iframe|\.gif" alt/);
  });
  test(lang+' uses the same four scenes, keys, full sample replies, and both cues with or without JS',()=>{
    const cases=page.split('<article ').slice(1).map(s=>s.split('</article>')[0]);
    assert.equal(cases.length,4);
    const labels=['唔該','多謝'];
    ['唔該晒！','多謝你仲記得呀！','多謝！','唔該，嗰間餅舖點去呀？'].forEach((s,i)=>{
      const a=cases[i];
      assert.ok(a.includes('data-best="'+[0,1,1,0][i]+'"'));
      assert.equal(a.split(s).length,3);
      assert.ok(a.includes('<summary>'+edition.reveal+'</summary>'));
      assert.ok(a.includes(edition.stories[i][2]) && a.includes(edition.stories[i][3]));
      assert.deepEqual([...a.matchAll(/data-choice="([01])"/g)].map(x=>x[1]),['0','1']);
      for(const l of labels) assert.ok(a.includes('<strong lang="yue-Hant">'+l+'</strong>'));
      assert.ok(a.includes('m4 goi1') && a.includes('do1 ze6'));
    });
  });
}
