import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const file = path => new URL('../'+path,import.meta.url);
const read = path => readFileSync(file(path),'utf8');
const d = JSON.parse(read('tools/darling.json'));
const copy = JSON.parse(read('tools/darling-copy.json'));

test('Generate the multilingual worksheet from the six checked passages without a live book',()=>{
  execFileSync(process.execPath,[fileURLToPath(file('tools/build-darling.mjs')),'--check']);
  assert.deepEqual([d.chapters,d.paragraphs],[120,3310]);
  assert.equal(d.repository,'https://github.com/lachlanchen/bunko-books');
  assert.equal(d.commit,'f635c70311c8b18cf9a998c1c9952fa079250ec2');
  assert.deepEqual(d.hits.map(a=>[a.ch,a.part,a.exact]),[[9,4,0],[52,24,1],[73,4,2],[94,20,2],[94,23,1],[95,5,3]]);
  assert.equal(new Set(d.hits.map(a=>a.key)).size,6);
  assert.ok(d.hits.every(a=>a.excerpt.includes('小祖宗')&&a.key.startsWith('dream-red-chamber-s'+String(a.ch).padStart(3,'0'))));
  assert.deepEqual(d.terms,['Little ancestor','Dear little master','My precious young master','You troublesome little darling']);
  assert.deepEqual(copy.map(c=>c.lang),['en','zh-Hant','zh-Hans']);
});

test('All practice runs in-page with a drawn jade ornament',()=>{
  assert.doesNotMatch(read('try/darling.mjs'),/fetch|import |storage|cookie|XMLHttpRequest|innerHTML|prompt\(|setInterval/i);
  assert.doesNotMatch(read('try/darling.css'),/@import|url\(/i);
  assert.doesNotMatch(read('try/jade.svg'),/<(image|script|foreignObject)|href="(?!#)/i);
});

for (const ui of copy) {
  const name='darling'+ui.suffix;
  const doc=read('try/'+name+'.html');
  test(ui.lang+' keeps the printed answers and all 24 choices aligned',()=>{
    assert.ok(doc.includes('<html lang="'+ui.lang+'">'));
    const scenes = [...doc.matchAll(/<section class="scene"[^>]*data-answer="(\d)">([\s\S]*?)<\/section>/g)];
    assert.equal(scenes.length,6);
    for (const [j,i] of [1,0,2,3,4,5].entries()) {
      const row=d.hits[i], [_,id,html]=scenes[j];
      assert.equal(+id,row.exact);
      assert.deepEqual([...html.matchAll(/data-phrase="\d">([^<]+)<\/button>/g)].map(r=>r[1]),d.terms);
      assert.ok(html.includes(ui.list[i][0]));
      assert.ok(html.includes('<div class="question" hidden>'));
      assert.ok(html.includes('<div class="reveal">'));
      assert.ok(html.includes('<p class="term" lang="en">'+d.terms[row.exact]+'</p>'));
      assert.ok(html.includes('<p class="jp" lang="ja">'+row.japanese+'</p>'));
      assert.ok(html.replace(/<\/?mark>/g,'').includes(row.excerpt));
    }
    assert.equal((doc.match(/<li>/g)||[]).length,6);
    assert.ok(doc.includes(d.commit)&&doc.includes('AI')&&doc.includes('120'));
  });
  test(ui.lang+' gives the free novel first, both prices and an edition-specific link card',()=>{
    assert.equal((doc.match(/Bunko\/\?book=dream-red-chamber/g)||[]).length,2);
    assert.ok(doc.indexOf('Bunko/?book=') < doc.indexOf('apps.apple.com'));
    assert.ok(doc.includes('href="https://apps.apple.com/app/id6815137919"'));
    assert.ok(doc.includes('href="https://play.google.com/store/apps/details?id=art.lazying.bunko"'));
    assert.ok(doc.includes(ui.prices[0]) && doc.includes(ui.prices[1]));
    const u='https://lazying.art/try/'+name;
    assert.ok(doc.includes('rel="canonical" href="'+u+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+u+'.html</loc>'));
    assert.ok(read('try/'+(ui.suffix?ui.club:'index.html')).includes('href="'+name+'.html"'));
    assert.ok(doc.includes('property="og:image" content="'+u+'.png"'));
    const png=readFileSync(file('try/'+name+'.png'));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  });
}
