import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';

const path=n=>new URL('../'+n,import.meta.url);
const read=n=>readFileSync(path(n),'utf8');
const rows=JSON.parse(read('tools/two-endings.json'));
const file=row=>'threshold'+row.suffix+'.html';

test('the two endings can be generated offline, with a local board and no scripts',()=>{
  execFileSync(process.execPath,[fileURLToPath(path('tools/build-threshold.mjs')),'--check']);
  assert.deepEqual(rows.map(r=>r.lang),['en','zh-Hant','zh-Hans']);
  const board=read('try/threshold.svg');
  assert.doesNotMatch(board,/<(script|image|foreignObject)\b|href="(?!#)/i);
  assert.ok(board.includes('viewBox="0 0 800 240"'));
  assert.equal((board.match(/<use href="#[wb]"/g)||[]).length,14);
  assert.doesNotMatch(read('try/threshold.css'),/@import|url\(/i);
});

for (const row of rows) {
  const page=read('try/'+file(row));
  const url='https://lazying.art/try/'+file(row);
  test(row.lang+' leads to the right sections, without downloading a book on page load',()=>{
    assert.match(page,/<html lang=/);
    assert.ok(page.includes('<html lang="'+row.lang+'">'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.ok(read('try/'+(row.club==='./'?'index.html':row.club)).includes('href="'+file(row)+'"'));
    assert.ok(page.includes('rel="canonical" href="'+url+'"'));
    assert.equal((page.match(/aria-current="page"/g)||[]).length,1);
    assert.equal((page.match(/<details\b/g)||[]).length,2);
    for(const other of rows) assert.ok(page.includes('hreflang="'+other.lang+'" href="'+file(other)+'"'));
    assert.doesNotMatch(page,/<(script|form|audio|video|object|input|iframe|embed)\b|src="https?:|on(click|load|toggle)=/i);
    for (const [,num] of page.matchAll(/aria-labelledby="([^"]+)"/g))
      assert.ok(page.includes(' id="'+num+'"'));
    assert.deepEqual([...page.matchAll(/<a href="https:\/\/lachlan\.lazying\.art\/Bunko\/\?book=([^"]+)">[^<]+<span>(\d+)<\/span>/g)].map(a=>a.slice(1)),[['shishuo-xinyu','8'],['zizhi-tongjian','109']]);
    for (const term of ['雅量第六','資治通鑑卷第一百五','謝公與人圍棊','謝安得驛書','35','8.4 MB','576 MB'])
      assert.ok(page.includes(term),term);
  });
  test(row.lang+' keeps the door a surprise and shows the two different lines of dialogue',()=>{
    const plain=page.replace(/<[^>]*>/g,'');
    assert.ok(plain.includes('意色舉止，不異於常。'));
    assert.ok(plain.includes('旣罷，還內，過戶限，不覺屐齒之折。'));
    assert.ok(plain.includes('小兒輩大破賊。') && plain.includes('小兒輩遂已破賊。'));
    assert.doesNotMatch(page.split('<details class="reveal">')[0],/clog|戶限|屐齒|threshold,|門檻|门槛/);
    assert.ok(page.indexOf('不異於常')<page.indexOf('<details class="reveal">'));
    assert.ok(page.indexOf('屐齒')>page.indexOf('<details class="reveal">'));
    assert.doesNotMatch(page,/<details\b[^>]*\bopen/i);
    assert.ok(page.includes('href="https://apps.apple.com/app/id6815137919"'));
    assert.ok(page.includes('href="https://play.google.com/store/apps/details?id=art.lazying.bunko"'));
    const adjacent=read('try/train'+row.suffix+'.html');
    for (const cost of row.prices) assert.ok(page.includes(cost)&&adjacent.includes(cost));
    assert.ok(page.includes(row.disclaimer));
    const png=readFileSync(path('try/threshold'+row.suffix+'.png'));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  });
}
