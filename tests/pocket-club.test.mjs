import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const storePairs = [
  ['Bunko','6815137919','bunko'],
  ['ClearPair','6819458905','clearpair.cantonese'],
  ['AiMemo','6757573920','aimemo']
];

for (const [lang,file] of [['en',''],['zh-Hant','zh.html']]) {
  const page=read('try/'+(file||'index.html'));
  const url='https://lazying.art/try/'+file;
  test(lang+' book club is usable without scripts or data entry', () => {
    assert.ok(page.includes('<html lang="'+lang+'">'));
    assert.ok(page.includes('<link rel="canonical" href="'+url+'">'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.doesNotMatch(page,/<(script|iframe|input|form|object)\b|on(click|load|submit)=/i);
    assert.ok(page.includes('class="switch" href="'+(file?'./':'zh.html')+'"'));
    assert.equal((page.match(/<details\b/g)||[]).length,4);
    assert.equal((page.match(/<summary>/g)||[]).length,4);
    const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,id] of page.matchAll(/(?:href="#|aria-labelledby=")([^"]+)"/g))assert.ok(ids.includes(id));
    for(const [,src] of page.matchAll(/<img src="\/([^"]+)"/g))assert.ok(read(src).length);
  });
  test(lang+' Monkey King question leads to both exact passages and the existing offline app', () => {
    const note=page.match(/<details id="wukong">([\s\S]*?)<\/details>/)?.[1] || '';
    assert.ok(note.includes('href="https://lachlan.lazying.art/Bunko/?book=journey-to-the-west"'));
    assert.match(note,/58 回看第 6 段|chapter 58, paragraph 6/);
    assert.match(note,/34 回第 26 段|chapter 34, paragraph 26/);
    assert.match(note,/者行孫|Zhe Xingsun/);
    assert.match(note,/AI 生成|AI translations/);
    assert.match(note,/href="#bunko-download">[^<]*(付費|paid)/);
    assert.match(page,/id="bunko-download">\s*<h3>.*Bunko<\/h3>/);
  });
  test(lang+' answers, regional stores, prices and original discussion stay linked', () => {
    const sections=page.match(/<section [\s\S]+?<\/section>/g);
    assert.equal(sections.length,storePairs.length);
    storePairs.forEach(([name,apple,play],i)=>{
      const section=sections[i];
      assert.ok(section.includes('aria-label="'+name+'"'));
      assert.ok(section.includes('href="https://apps.apple.com/app/id'+apple+'"'));
      assert.ok(section.includes('href="https://play.google.com/store/apps/details?id=art.lazying.'+play+'"'));
      assert.equal((section.match(/apps.apple.com|play.google.com/g)||[]).length,2);
      assert.match(section,/paid|付費/i);
    });
    assert.ok(sections[0].includes('/one-star-books/'+file+'"'));
    assert.ok(sections[0].includes('https://lachlan.lazying.art/Bunko/?book=oliver-twist'));
    assert.ok(sections[1].includes('https://language-agent.lazying.art/cantonese/'));
    assert.ok(sections[1].includes('<span>si1</span><span>si3</span><span>si1</span>'));
    assert.ok(sections[2].includes('/aimemo-plans/'+file+'"'));
    assert.ok(sections[2].includes('https://aimemo.lazying.art/'));
    assert.match(page,/Invitation required|邀請碼/);
    assert.match(page,/No endorsement|未獲講者/);
    assert.ok(page.includes('https://www.threads.com/@lazying.art/post/Dhmb7MmI5yX'));
  });
}
