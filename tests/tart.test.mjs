import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {boxes, truths, solve} from '../yum-cha/tart.mjs';

const file = key => readFileSync(new URL('../' + key, import.meta.url));
const src = key => file(key).toString('utf8');

test('A and C disagree. B must be false for exactly one true clue.', () => {
  assert.deepEqual(truths('red'), [true, true, false]);
  assert.deepEqual(truths('blue'), [false, false, true]);
  assert.deepEqual(truths('white'), [false, true, true]);
  assert.deepEqual(boxes.filter(solve), ['blue']);
  assert.deepEqual(boxes.filter(box => truths(box).filter(Boolean).length === 2), ['red','white']);
  for (const box of [null, '', 'pink', 'Blue', 1]) assert.throws(() => solve(box), RangeError);
});

const versions = [
  ['en', '-en', 'Choose what to show', 'Show selection', 'Present this memo', 'US$0.99',
   '32f28ee626047034d483b2f3f27118c489f406840ab8112eaa1837ebf6e3a53b',
   'c6df7cdc3a68e470b6c02cdd49d54b8592d02a4cc640b6daec4e0409d21cfa31'],
  ['zh-Hant', '', '選擇要顯示的內容', '顯示所選內容', '展示這則備忘錄', 'HK$8 / NT$30',
   'adb49aecf9d0f15e8acf2f398d78b49cb72c658c8da75192dad66f2ee253a1fb',
   '37dabf536aed4d5a151d3f26f283fd74d7bf2cbd0ab264d8c03945ee8e10afe1'],
  ['zh-Hans', '-hans', '选择要展示的内容', '展示所选内容', '展示这条备忘录', 'US$0.99',
   '363f2324468214174115f45acdb90c9d2d29753a427f05a5c9b330005ba26ee7',
   '7d0b97231e2d9ab22130ffe4c4386052169a4bd01e4e249f31a318fa5bfbdf22']
];

for (const [locale, suffix, choose, show, present, price, choices, question] of versions) {
  const slug = 'tart' + suffix;
  const dir = 'yum-cha/';
  const page = src(dir + slug + '.html');
  const url = 'https://lazying.art/' + dir + slug;

  test(locale + ' copy has only the puzzle and its three matching clues', () => {
    const lines = page.match(/<pre id="plain"[^>]*>([^<]+)<\/pre>/)[1].split('\n');
    assert.equal(lines.length, 5);
    assert.ok(page.includes('<h1 id="title">' + lines[0] + '</h1>'));
    assert.doesNotMatch(lines.join('\n'), /hint|answer|提示|答案|https?:/i);
    const clues = [...page.matchAll(/<div><b>([ABC])<\/b> <span>([^<]+)<\/span><\/div>/g)];
    assert.deepEqual(clues.map(([,a,b]) => a + ' · ' + b), lines.slice(2));
    assert.deepEqual([...page.matchAll(/data-box="([^"]+)"/g)].map(m=>m[1]),boxes);
    for (const id of ['answer','hint','bonus']) assert.ok(page.includes('<details id="' + id + '"'));
    assert.doesNotMatch(page, /<details (id="(answer|bonus|hint)"|class="screens")[^>]* open/);
    assert.doesNotMatch(src(dir + 'tart.mjs'), /localStorage|fetch\(|sendBeacon/);
  });

  test(locale + ' distinguishes web selection and the phone presentation', () => {
    const [web, store] = page.split('<div class="store">');
    for (const word of [choose, show, 'href="https://aimemo.lazying.art/"']) assert.ok(web.includes(word), word);
    for (const word of [present, '1.3.3', price, 'href="https://apps.apple.com/app/id6757573920"']) assert.ok(store.includes(word), word);
    assert.ok(!store.includes(choose));
    assert.ok(page.includes('<html lang="' + locale + '">'));
    assert.ok(page.includes('rel="canonical" href="' + url + '.html"'));
    assert.ok(src('discovery-sitemap.xml').includes('<loc>' + url + '.html</loc>'));
    for (const [lang, ending] of versions) {
      assert.ok(page.includes('hreflang="' + lang + '" href="https://lazying.art/yum-cha/tart' + ending + '.html"'));
    }
    assert.ok(src(dir + 'late' + suffix + '.html').includes('href="' + slug + '.html"'));
    const menu = {'-en':'index', '':'zh', '-hans':'hans'}[suffix];
    const shelf = src('try/' + menu + '.html').split('<div class="paper">')[1].trim();
    assert.ok(shelf.startsWith('<a href="/yum-cha/' + slug + '.html">'));
  });

  test(locale + ' free single and optional paid collection only after opening the solution', () => {
    const en = locale === 'en';
    const [opener,reveal] = page.split('<details id="answer">');
    const [tip,bonus] = reveal.split('<details id="bonus"');
    assert.doesNotMatch(opener + bonus, /aya\.lazying\.art|09-duo-share/);
    const item = tip.split('<aside class="halves"')[1].split('</aside>')[0];
    const folder = en ? 'en' : 'original';
    const preview = en ? 'half-en.png' : 'half-zh.png';
    assert.match(item, en ? /free GIF/ : /免費|免费/);
    assert.match(item, /16 [^<]*US\$1 /);
    assert.deepEqual([...item.matchAll(/href="([^"]+)"/g)].map(m=>m[1]), [
      'https://aya.lazying.art/media/vol-03/' + folder + '/09-duo-share.gif',
      'https://aya.lazying.art/pack/vol-03'
    ]);
    assert.equal(item.match(/rel="noopener noreferrer"/g).length, 2);
    assert.ok(item.includes('src="' + preview + '"'));
    const poster = file(dir + preview);
    assert.deepEqual([poster.readUInt32BE(16),poster.readUInt32BE(20)],[240,240]);
    const digest = en ? 'f8b75fd2158d77ffef010fe942f239947ae40223d2ec772e562356b53f4c56a7'
                      : 'fbf9460125444bdbd1c4e4c460139092b102dd373293585c25254515ef9d373e';
    assert.equal(createHash('sha256').update(poster).digest('hex'), digest);
  });

  test(locale + ' original note screenshots and distinct share card', () => {
    assert.ok(page.includes('property="og:image" content="' + url + '.png"'));
    for (const [name, sha] of [['-choices',choices],['-question',question],['',null]]) {
      const filename = slug + name + '.png';
      const data = file(dir + filename);
      assert.equal(data.readUInt32BE(0), 0x89504e47);
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], sha ? [780,1600] : [1200,720]);
      if (sha) {
        assert.ok(page.includes('src="' + filename + '"'));
        assert.equal(createHash('sha256').update(data).digest('hex'), sha);
      }
    }
  });
}
