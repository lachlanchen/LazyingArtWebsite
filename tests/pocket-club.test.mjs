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
  test(lang+' store buttons carry the correct dated price for each platform', () => {
    const apple=file?'NT$30 · HK$8':'US$0.99';
    const play=file?['NT$33 · HK$8','NT$34 · HK$8','免費下載']:['US$0.99','US$0.99','Free download'];
    const sections=[...page.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(m=>m[0]);
    assert.equal(sections.length,3);
    sections.forEach((section,i)=>{
      const labels=[...section.matchAll(/<a href="https:\/\/(apps\.apple|play\.google)\.com\/[^"]+">.*?<small>([^<]+)<\/small><\/a>/g)].map(m=>m.slice(1));
      assert.deepEqual(labels,[['apps.apple',apple],['play.google',play[i]]]);
      assert.match(section,/<time datetime="2026-12-31">/);
      assert.match(section,/以商店為準|Check your store/);
    });
    assert.match(sections[1],/連讀詞對|Hear the pair/);
    assert.match(sections[1],/第 2 組|pair 2/);
    assert.match(sections[1],/粵語語音支援|Cantonese voice support/);
    assert.match(sections[2],/訂閱可自行選擇|AI plans are optional/);
  });
}

const languages = [['en',''],['zh-Hant','zh.html'],['zh-Hans','hans.html']];
for (const [lang,file] of languages) {
  test(lang+' app shortcuts lead directly to complete local prices with no tracking or script', () => {
    const html=read('try/'+(file||'index.html'));
    const base='https://lazying.art/try/';
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('rel="canonical" href="'+base+file+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+base+file+'</loc>'));
    assert.doesNotMatch(html,/<(script|iframe|input|form|object)\b|on(click|load|submit)=/i);
    assert.equal((html.match(/<details\b/g)||[]).length,4);
    for (const [code,rel] of languages) {
      assert.ok(html.includes('hreflang="'+code+'" href="'+base+rel+'"'));
      if (lang!==code) assert.ok(html.includes('class="switch" href="'+(rel||'./')+'" lang="'+code+'"'));
    }
    const front=html.split('<div class="shelf" role="navigation" aria-labelledby="shelf-label">')[1].split('</div>')[0];
    const items=Array.from(front.matchAll(/<a href="#([^"]+)"><img src="\/([^"]+)"[^>]*><strong>([^<]+)<\/strong>/g));
    assert.equal(items.length,3);
    for (const [i,[,id,image,name]] of items.entries()) {
      const [expected,apple,play]=storePairs[i];
      assert.ok(read(image).length>0);
      assert.equal(name,expected);
      const parts=html.split('<div class="app" id="'+id+'">');
      assert.equal(parts.length,2);
      const block=parts[1].split('</section>')[0];
      assert.ok(block.includes('aria-label="'+name+'"'));
      assert.ok(block.includes('https://apps.apple.com/app/id'+apple+'"'));
      assert.ok(block.includes('https://play.google.com/store/apps/details?id=art.lazying.'+play+'"'));
      assert.ok(block.includes('<time datetime='));
      assert.match(block,/paid|付费|付費/i);
    }
    assert.match(html,/Speech processing needs internet|語音處理需要網路|语音处理需要联网/);
  });
}
test('Simplified Chinese distinguishes the Singapore downloads, mainland lookup, invitations and translations',()=>{
  const html=read('try/hans.html');
  const sections=html.split('<section ').slice(1);
  assert.equal(sections.length,3);
  sections.forEach((block,i)=>{
    const buttons=[...block.matchAll(/<a href="https:\/\/(?:apps\.apple|play\.google)\.com\/[^"]+">.*?<small>([^<]+)<\/small><\/a>/g)];
    assert.deepEqual(buttons.map(m=>m[1]),['S$0.98',i===2?'免费下载':'S$1.48']);
    assert.match(block,/新加坡商店下载价，<time datetime="2027-01-01">/);
    if (i===1) assert.match(block,/中国大陆 App Store 当天的下载价为 ¥8/);
    else assert.match(block,/当天在中国大陆 App Store 未查到这款应用/);
  });
  assert.match(html,/注册需要邀请码/);
  assert.match(html,/AI 生成的/);
  assert.match(html,/未经讲者或校方认可/);
  assert.match(html,/AI 订阅可自行选择/);
  assert.doesNotMatch(html,/NT\$|HK\$/);
});

test('the club opens both Hong Kong time puzzles in the advertised language and keeps the listening challenge', () => {
  for (const [edition, dimSum, cab] of [
    ['index.html','en.html','odd.html'], ['zh.html','','odd-zh.html'], ['hans.html','','odd-hans.html']
  ]) {
    const page=read('try/'+edition);
    const twins='/years/'+(edition==='index.html'?'':edition)+'#yang';
    const pair=page.match(/<div class="time-pair"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(pair);
    assert.deepEqual([...pair.matchAll(/<a href="([^"]+)"/g)].map(s=>s[1]), ['/yum-cha/'+dimSum,twins]);
    assert.ok(read('years/'+edition).includes('id="yang"'));
    assert.ok(read('yum-cha/'+(dimSum||'index.html')).includes('九點四'));
    assert.ok(page.includes('href="/listen/'+cab+'"'));
    if(edition==='hans.html') assert.match(pair,/繁体/);
  }
});
