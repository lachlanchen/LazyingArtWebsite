import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const read=(path,encoding='utf8')=>readFileSync(new URL('../'+path,import.meta.url),encoding);
const languages=[['en','index','marks'],['zh-Hant','zh','marks-zh'],['zh-Hans','hans','marks-hans']];
const site='https://lazying.art/try/';
for(const [locale,home,name] of languages){
  const page=read('try/'+name+'.html');
  const url=site+name+'.html';
  test(locale+' no-login book club and chapter challenge',()=>{
    assert.ok(read('try/'+home+'.html').includes('href="'+name+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.ok(page.includes('<link rel="canonical" href="'+url+'">'));
    assert.ok(page.includes('<html lang="'+locale+'">'));
    for(const [lang,,slug] of languages){
      assert.ok(page.includes('hreflang="'+lang+'" href="'+site+slug+'.html"'));
      if(slug!==name)assert.ok(page.includes('href="'+slug+'.html"'));
    }
    assert.doesNotMatch(page,/<(?:form|input|iframe|script|object)\b|on(click|load)=/i);
    assert.match(page,/八戒道：「哥哥，可用刀瘡藥麼？」/);
    assert.match(page,/<details>[^]*(?:56|第五十六回)[^]*31[^]*(?:57|第五十七回)[^]*2[^]*<\/details>/);
    assert.ok(page.includes('https://lachlan.lazying.art/Bunko/?book=journey-to-the-west'));
    assert.match(page,/AI(-generated| 生成)/);
  });
  test(locale+' free print route and paid store labels',()=>{
    assert.ok(page.includes('href="'+name+'.pdf" download'));
    assert.equal((page.match(/<article>/g)||[]).length,3);
    assert.equal((page.match(/<li>/g)||[]).length,9);
    const pdf=read('try/'+name+'.pdf','latin1');
    assert.match(pdf,/^%PDF-/);
    assert.equal((pdf.match(/\/Type\s*\/Page\b/g)||[]).length,1);
    assert.ok(pdf.includes(url));
    assert.doesNotMatch(pdf,/127\.0\.0\.1|localhost|\/home\/|apps\.apple\.com|play\.google\.com/);
    const code=read('try/'+name+'.svg');
    assert.match(code,/<path fill=/);
    assert.doesNotMatch(code,/href=|script|<image/);
    assert.match(page,/id6815137919">App Store · (Paid|付費|付费)/);
    assert.match(page,/id=art\.lazying\.bunko">Google Play · (Paid|付費|付费)/);
  });
}
test('the print cut lines and three writing spaces stay independent from the sales page',()=>{
  const css=read('try/marks.css');
  assert.match(css,/@media print[\s\S]*\.puzzle,\.shelf a,aside\{display:none/);
  assert.match(css,/1px dashed/);
  assert.match(css,/height:182mm/);
  assert.match(css,/li span,li span::before,li span::after/);
});
