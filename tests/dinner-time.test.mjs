import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const base = 'https://lazying.art/yum-cha/';
const languages = [
  ['zh-Hant', 'late', '冇講', 'index.html'],
  ['zh-Hans', 'late-hans', '没说', null],
  ['en', 'late-en', 'No ETA', 'en.html'],
  ['ja', 'late-ja', '時刻なし', 'ja.html'],
];
for (const [locale, name, unknown, previous] of languages) {
  const html = read('yum-cha/' + name + '.html');
  test(locale + ' gives the first text no ETA and puts the two later times on the right clocks', () => {
    const questions = html.split('<div class="ticket"').slice(1);
    assert.equal(questions.length, 3);
    const gateMinute = 8 * 5;
    const arrivalMinute = gateMinute + 2 * 5;
    for (const [i, item] of questions.entries()) {
      const key = Number(item.match(/data-key="(\d)"/)[1]);
      const choices = [...item.matchAll(/<span>[ABC]<\/span>([^<]+)<\/button>/g)].map(m => m[1]);
      const label = ['嚟緊', '六點八', '兩個字'][i];
      const reading = ['lai4 gan2', 'luk6 dim2 baat3', 'loeng5 go3 zi6'][i];
      const minute = [null, gateMinute, arrivalMinute][i];
      assert.ok(item.includes('lang="yue-Hant">' + label + '</h2>'));
      assert.ok(item.includes('lang="yue-Latn">' + reading + '</p>'));
      assert.equal(new Set(choices).size, 3);
      assert.equal(choices[key], minute === null ? unknown : '6:' + minute);
      assert.ok(item.includes('class="verdict"></span> ' + choices[key] + '</strong>'));
      assert.match(item, /<details class="solution">\s*<summary>[^<]+<\/summary>/);
      if (minute === null) {
        assert.match(item, /data-arrival="unknown"/);
        assert.doesNotMatch(item, /data-minute|<svg/);
      } else {
        assert.ok(item.includes('data-hour="6" data-minute="' + minute + '"'));
        const hands = [...item.matchAll(/<path [^>]+rotate\(([\d.]+) 50 50\)/g)].map(m => Number(m[1]));
        assert.deepEqual(hands, [180 + minute / 2, minute * 6]);
      }
    }
    const prompt = html.match(/class="bonus">([^<]+)<\/p>/)[1];
    assert.ok(prompt.includes('半個字'));
    assert.ok(prompt.includes('6:50') || prompt.includes('6時50分'));
    assert.ok(!prompt.includes('6:47:30'));
    assert.match(html, /<details><summary>[^<]+<\/summary>6:47:30/);
  });
  test(locale + ' carries the question into the preview and keeps optional practice separate', () => {
    if (previous) assert.ok(read('yum-cha/' + previous).includes('href="' + name + '.html"'));
    const path = base + name + '.html';
    assert.ok(html.includes('rel="canonical" href="' + path + '"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>' + path + '</loc>'));
    assert.ok(html.includes('property="og:image" content="' + base + name + '.png"'));
    for (const [lang, file] of languages)
      assert.ok(html.includes('hreflang="' + lang + '" href="' + base + file + '.html"'));
    const preview = readFileSync(new URL('../yum-cha/' + name + '.png', import.meta.url));
    assert.equal(preview.readUInt32BE(16), 1242);
    assert.ok(preview.readUInt32BE(20) >= 1000);
    assert.match(html, /時[^<]*si4[^<]*事[^<]*si6/);
    assert.ok(html.includes('https://language-agent.lazying.art/cantonese/'));
    assert.ok(html.includes('https://apps.apple.com/app/id6819458905'));
    assert.ok(html.includes('details?id=art.lazying.clearpair.cantonese'));
    assert.match(html, /<script defer src="tea\.js"><\/script>/);
    assert.doesNotMatch(html, /<form|<iframe|<script[^>]*src="http/);
  });
}
