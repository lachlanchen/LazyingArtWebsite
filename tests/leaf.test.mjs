import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {curves,render,inputs,rows} from '../tools/leaf-colour.mjs';
import {colours} from '../try/leaf-colours.mjs';
const path=n=>new URL('../'+n,import.meta.url);
const read=n=>readFileSync(path(n),'utf8');
const data=JSON.parse(read('tools/leaf-copy.json'));

test('the illustrated pages regenerate offline',()=>{
  assert.equal(data.length,3);
  execFileSync(process.execPath,[fileURLToPath(path('tools/build-leaf.mjs')),'--check']);
});
test('all 471 reflectances are bounded and the graph and swatches agree',()=>{
  const spectra=curves();
  assert.deepEqual([510,560,650].map(n=>spectra[n-360].slice(1).map(p=>(p*100).toFixed(1))),[['7.8','73.1'],['61.7','8.7'],['2.1','82.7']]);
  const text=read('try/leaf-reflectance.csv');
  assert.equal(createHash('sha256').update(text).digest('hex'),'f1139baad5845cf73b025ad9a621d06a91fd6a674ebf64984f9a7abcc3ad05e3');
  assert.throws(()=>rows(text.replace('402,','401,'),3));
  assert.throws(()=>rows(text.replace(/410,[^\n]+/,'410,,0.2'),3));
  assert.throws(()=>rows(text.replace(/412,[^\n]+/,'412,2,-1'),3));
});
test('lamp endpoints and intermediate colours are reproducible',()=>{
  assert.equal(colours.length,101);
  for(const pair of colours) {
    assert.equal(pair.length,2);
    pair.forEach(hex=>assert.match(hex,/^#[a-f\d]{6}$/));
  }
  assert.deepEqual(colours.filter((_,n)=>!(n%20)),[
    ['#72a45d','#72a45d'],['#67a65c','#7da15f'],['#5aa75a','#879d61'],
    ['#4da958','#8f9965'],['#3caa53','#979469'],['#26ac4a','#9f8f72']
  ]);
  assert.equal(createHash('sha256').update(JSON.stringify(colours)).digest('hex'),'25ded5d42a1ded825bace51e3cdee6a72a52a3150bc2706decc17ec3d17b7256');
});
test('adaptation recovers neutral whites and refuses out-of-gamut values',()=>{
  for(const white of [[.95047,1,1.08883],[1.0985,1,.35585]]) {
    assert.equal(render(white,white),'#ffffff');
    assert.equal(render([0,0,0],white),'#000000');
    assert.equal(render(white.map(n=>n*.18),white),'#767676');
    assert.throws(()=>render([1,0,1],white));
  }
});
for(const d of data) {
  const name='leaf'+d.suffix;
  const page=read('try/'+name+'.html');
  test(d.lang+' public puzzle with a no-script reveal, methods and licence',()=>{
    assert.ok(page.includes('<html lang="'+d.lang+'">'));
    assert.ok(page.includes('<noscript')||page.includes(d.fallback));
    assert.ok(page.includes('<details id="paper">'));
    assert.match(page,/#26ac4a · #9f8f72/);
    assert.ok(page.includes(d.clarify));
    assert.ok(page.includes('leaf-reflectance.csv" download'));
    for(const [,,doi] of inputs) assert.ok(page.includes('https://doi.org/'+doi));
    assert.match(page,/https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\//);
    assert.match(page,/https:\/\/github\.com\/lachlanchen\/OpenHI/);
    assert.doesNotMatch(read('try/leaf.mjs'),/fetch\(|localStorage|XMLHttpRequest|\.sendBeacon|document\.cookie/);
  });
  test(d.lang+' one Ward book, exact source, disclosed AI translations and local paid downloads',()=>{
    assert.match(page,/Bunko\/\?book=colour-decoration-of-architecture-pg58840/);
    assert.match(page,/58840-h\.htm#ill_13/);
    assert.match(page,/16[^<]*Coloured surfaces under artificial light/);
    assert.ok(page.includes(d.bookmeta)&&d.bookmeta.includes('AI'));
    assert.ok(page.includes(d.disclaimer));
    assert.ok(page.includes('https://apps.apple.com/app/id6815137919'));
    assert.ok(page.includes('https://play.google.com/store/apps/details?id=art.lazying.bunko'));
    for(const v of d.prices) assert.ok(page.includes(v));
    assert.ok(page.indexOf(d.chapter)<page.indexOf(d.prices[0]));
  });
  test(d.lang+' language links, preview and navigation',()=>{
    for(const x of data) assert.ok(page.includes('hreflang="'+x.lang+'" href="https://lazying.art/try/leaf'+x.suffix+'.html"'));
    assert.ok(read('try/'+(d.club==='./'?'index.html':d.club)).includes('href="'+name+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>https://lazying.art/try/'+name+'.html</loc>'));
    const png=readFileSync(path('try/'+name+'.png'));
    assert.equal(png.readUInt32BE(16),1200);
    assert.equal(png.readUInt32BE(20),630);
    assert.ok(read('spin/light'+d.suffix+'.html').includes('<html lang="'+d.lang+'">'));
  });
}
