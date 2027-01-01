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
  test(lang + ' reading log travels with the reader in notes or a spreadsheet', () => {
    const name = page.replace('pairs', 'reading-log');
    for (const ext of ['csv', 'txt']) {
      assert.ok(html.includes('href="' + name + '.' + ext + '" download'));
    }
    const csv = read('try/' + name + '.csv');
    assert.ok(csv.startsWith('\uFEFF'));
    const [labels, ...rows] = csv.slice(1).trimEnd().split('\n').map(line => line.split(','));
    assert.equal(labels.length, 4);
    assert.equal(rows.length, 12);
    const titles = [...html.matchAll(/<h2><a.*?>([^<]+)<\/a>.*?<a [^>]+>([^<]+)<\/a><\/h2>/g)]
      .flatMap(m => m.slice(1, 3));
    assert.deepEqual(rows.map(row => row[0]), titles);
    const blank = html.match(/<textarea id="entry" readonly[^>]*>([^<]*)<\/textarea>/)[1];
    const [first, source, date, thought] = blank.split('\n');
    const cards = read('try/' + name + '.txt').trimEnd().split('\n\n');
    assert.equal(cards.length, 13);
    assert.equal(cards.pop(), blank);
    rows.forEach((row, i) => {
      assert.equal(row.length, 4);
      for (const cell of row) assert.doesNotMatch(cell, /^\s*[=+\-@]|["\t\r]/);
      const [title, from, ...empty] = row;
      assert.deepEqual(empty, ['', '']);
      if (i % 2) {
        assert.ok(from.includes(titles[i - 1]));
        assert.ok(from.includes(['3', '23', '4', '3', '31', lang === 'en' ? 'Reading' : '閱讀'][(i - 1) / 2]));
      } else assert.equal(from, '');
      assert.equal(cards[i], [first.replace('___', title), source.replace('___', from || '___'), date, thought].join('\n'));
    });
    assert.ok(html.includes('href="#log"'));
    assert.ok(html.includes('href="https://aimemo.lazying.art/"'));
    assert.match(html, /Sign in to write a note for free|登入.*免費寫筆記/);
  });
}
