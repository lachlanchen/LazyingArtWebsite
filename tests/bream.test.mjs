import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const web = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, web), 'utf8');
const editions = JSON.parse(read('tools/bream-data.json'));
const base = 'https://lazying.art/yum-cha/';
const publicPaths = read('discovery-sitemap.xml');

test('market round trips and discovery are reproducible', () => {
  for (const name of ['thanks','bream']) {
    execFileSync(process.execPath, ['tools/build-' + name + '.mjs', '--check'], { cwd:web });
  }
  assert.deepEqual(editions.map(d => [d.slug,d.lang]), [['','zh-Hant'],['-en','en'],['-hans','zh-Hans'],['-ja','ja']]);
  for (const [name,w,h] of [['bream',1200,630],['bream-thanks',240,240],['bream-tasty',240,240]]) {
    const raw = readFileSync(new URL('yum-cha/'+name+'.png',web));
    assert.deepEqual([raw.readUInt32BE(16),raw.readUInt32BE(20)],[w,h]);
  }
  assert.doesNotMatch(read('yum-cha/bream.js'), /fetch\(|storage|document\.cookie|sendBeacon|localStorage/i);
  assert.match(read('yum-cha/bream.js'), /clipboard\.writeText\(href\)/);
  assert.match(read('yum-cha/bream.js'), /message\.textContent = href;/);
});

for (const e of editions) test('fish stall in ' + e.lang, () => {
  const path = 'bream' + e.slug + '.html';
  const html = read('yum-cha/' + path);
  assert.ok(html.includes('<html lang="'+e.lang+'">'));
  assert.ok(html.includes('rel="canonical" href="' + base + path + '"'));
  assert.equal(publicPaths.split('<loc>'+base+path+'</loc>').length, 2);
  assert.ok(read('yum-cha/thanks'+e.slug+'.html').includes('href="'+path+'"'));
  assert.ok(html.includes('href="thanks'+e.slug+'.html"'));
  for (const {lang,slug} of editions) {
    assert.ok(html.includes('rel="alternate" hreflang="'+lang+'" href="'+base+'bream'+slug+'.html"'));
  }
  const cards = [...html.matchAll(/data-key="(\d)">([\s\S]+?)<\/article>/g)];
  assert.equal(cards.length,2);
  const price = (100 - 20)/2;
  const count = (1000 - 8*100)/price;
  cards.forEach(([,key,question],i) => {
    const options = [...question.matchAll(/data-feedback="([^"]+)"><b aria-hidden="true">([ABC])<\/b>([^<]+)<\/button>/g)];
    assert.equal(options.length,3);
    assert.equal(options.filter(o => o[1] === e.yes).length,1);
    assert.equal(options[key][1], e.yes);
    assert.equal(+options[key][3].normalize('NFKC').match(/\d+/u)[0], i ? count : price);
    assert.match(question, /role="group" aria-labelledby="q-\d" hidden/);
    assert.ok(question.includes('<details class="key">'));
    assert.ok(question.includes(e.solve[i]));
    assert.ok(question.includes(i ? '金牛 · gam1 ngau4' : '紅衫魚 · hung4 saam1 jyu2'));
  });
  assert.deepEqual([...html.matchAll(/href="(https:\/\/aya\.lazying\.art\/[^"]+)"/g)].map(m=>m[1]), [
    'https://aya.lazying.art/media/cantonese/original/02-aya-please.gif',
    'https://aya.lazying.art/media/cantonese/original/06-lala-yummy.gif',
    'https://aya.lazying.art/pack/cantonese'
  ]);
  assert.match(e.pack,/US\$1(?!\d)/);
  assert.ok(html.includes(e.buy));
  assert.ok(html.includes(e.tag));
  assert.equal((html.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,3);
  assert.ok(html.includes('<button type="button" id="copy" data-ok="'+e.copied+'" hidden>'));
});
