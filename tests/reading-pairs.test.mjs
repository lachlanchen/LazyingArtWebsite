import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (file, encoding = 'utf8') => readFileSync(new URL('../' + file, import.meta.url), encoding);
const ids = [
  ['jane-eyre', 'gullivers-travels'],
  ['dream-red-chamber', 'xixiangji'],
  ['david-copperfield', 'robinson-crusoe'],
  ['huckleberry-finn', 'don-quixote'],
  ['great-expectations', 'hamlet'],
  ['walden', 'iliad-homer']
];
const site = 'https://lazying.art/try/';
const reader = 'https://lachlan.lazying.art/Bunko/?book=';
for (const [lang, home, page, other] of [
  ['en', 'index.html', 'pairs', 'pairs-zh'],
  ['zh-Hant', 'zh.html', 'pairs-zh', 'pairs']
]) {
  const html = read('try/' + page + '.html');
  test(lang + ' reading pairs have a direct, no-script route from the club', () => {
    assert.ok(read('try/' + home).includes('href="' + page + '.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>' + site + page + '.html</loc>'));
    assert.ok(html.includes('<html lang="' + lang + '">'));
    assert.ok(html.includes('<link rel="canonical" href="' + site + page + '.html">'));
    assert.ok(html.includes('href="' + other + '.html"'));
    assert.doesNotMatch(html, /<(script|iframe|form|input)\b|on(click|load|submit)=/i);
    assert.match(html, /Bunko (includes AI translations|部分譯文由 AI 生成)/);
  });
  test(lang + ' each first book leads to the right second book and one question', () => {
    const rows = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1]);
    assert.equal(rows.length, 6);
    rows.forEach((row, index) => {
      assert.deepEqual([...row.matchAll(/href="([^"]+)"/g)].map(m => m[1]), ids[index].map(i => reader + i));
      assert.match(row, /class="ask">[^<>]+[?？]<\/p>/);
      assert.ok(row.includes(String([10, 36, 476, 12, 6, 4][index])));
    });
    assert.match(rows[3], /Chapter 3 · Bunko entry 6|第 3 章 · Bunko 目錄第 6 項/);
  });
  test(lang + ' optional paid apps are separate from free chapters and PDF', () => {
    assert.ok(html.includes('href="' + page + '.pdf" download'));
    assert.match(html, /free in Bunko|免費讀/);
    assert.match(html, /paid app|付費版 App/);
    assert.match(html, /https:\/\/apps.apple.com\/app\/id6815137919/);
    assert.match(html, /https:\/\/play.google.com\/store\/apps\/details\?id=art.lazying.bunko/);
    const pdf = read('try/' + page + '.pdf', 'latin1');
    assert.ok(pdf.startsWith('%PDF-'));
    assert.doesNotMatch(pdf, /\/(?:Launch|JavaScript|OpenAction|EmbeddedFile)\b/);
    assert.equal((pdf.match(/\/Type\s*\/Page\b/g) || []).length, 1);
    for (const id of ids.flat()) assert.ok(pdf.includes(reader + id));
  });
}
