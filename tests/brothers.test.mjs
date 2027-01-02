import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';

const file = name => new URL('../' + name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');

test('the two anecdotes rebuild offline and use the original App Store images', () => {
  execFileSync(process.execPath, [fileURLToPath(file('tools/build-brothers.mjs')), '--check']);
  for (const [id,sha] of [
    [2,'d51cf4fa3d9d2c1502a631acea861fbf017e37fdcb3449953f82943e0a761495'],
    [0,'1e708a1c069c62aabc183be228552a965daca9180aa665f820a2669a865b57e6']
  ]) {
    const shot = readFileSync(file('try/bunko-iphone-'+id+'.webp'));
    assert.equal(createHash('sha256').update(shot).digest('hex'), sha);
  }
});

for (const [lang, suffix, home] of [['en','','index'],['zh-Hant','-zh','zh'],['zh-Hans','-hans','hans']]) {
  const name = 'brothers'+suffix;
  const html = read('try/'+name+'.html');
  const url = 'https://lazying.art/try/'+name;
  test(lang+' pairs both questions with the correct answer and keeps the preview spoiler free', () => {
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('<link rel="canonical" href="'+url+'.html">'));
    assert.equal((html.match(/hreflang=/g)||[]).length, 4);
    assert.ok(read('try/'+home+'.html').includes('href="'+name+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'.html</loc>'));
    const thumb = readFileSync(file('try/'+name+'.png'));
    assert.deepEqual([thumb.readUInt32BE(16),thumb.readUInt32BE(20)],[1200,630]);
    assert.doesNotMatch(html.split('</head>')[0],/汗不敢出|偷本非禮|sweat was too/i);
    const answers = [...html.matchAll(/<details class="answer">[\s\S]*?<\/details>/g)].map(m=>m[0]);
    assert.equal(answers.length,2);
    assert.match(answers[0],/□□□□[\s\S]*?<\/summary>[\s\S]*?戰戰慄慄，汗不敢出。/);
    assert.match(answers[1],/<\/summary>[\s\S]*?偷本非禮，所以不拜。/);
    assert.match(html,/戰戰惶惶，汗出如漿。/);
    assert.match(html,/酒以成禮，不敢不拜。/);
  });
  test(lang+' offers the exact free book, both paid storefronts and offline instructions', () => {
    assert.doesNotMatch(html,/<(?:script|form|iframe|video|audio)\b|on(?:click|load)=/i);
    assert.doesNotMatch(read('try/brothers.css'),/@import|url\(/);
    assert.match(html,/href="#offline"/);
    assert.match(html,/id="offline"/);
    const links = [...html.matchAll(/<a href="(https:[^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(links,[
      'https://lachlan.lazying.art/Bunko/?book=shishuo-xinyu',
      'https://apps.apple.com/app/id6815137919',
      'https://play.google.com/store/apps/details?id=art.lazying.bunko'
    ]);
    assert.deepEqual([...html.matchAll(/ ↗<span>([^<]+)<\/span>/g)].map(m=>m[1]),
      lang === 'zh-Hant' ? ['NT$30 · HK$8','NT$33 · HK$8'] : ['US$0.99','US$0.99']);
    assert.equal((html.match(/src="bunko-iphone-\d.webp"/g)||[]).length,2);
    assert.match(html,/AI/);
    assert.match(html,/subscription|訂閱|订阅/);
  });
}
