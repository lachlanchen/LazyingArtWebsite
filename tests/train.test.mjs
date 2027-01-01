import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {execFileSync} from 'node:child_process';

const root = new URL('../',import.meta.url);
const bytes = path => readFileSync(new URL(path,root));
const read = path => bytes(path).toString();
const hash = x => createHash('sha256').update(x).digest('hex');
// Each tuple covers the original, translation and [kanji, reading] list
// validated against Bunko's c0001.json, p[4].u.slice(0,5).
const editions = [
  ['en','','index','7928d78b38cac090aa754f76be0fe5414eb5ff12b0f364fbd373f253cdf2da4f'],
  ['zh-Hant','-zh','zh','befc78237be43f1bb60083ad06b039eea9f68964a6e969dc2684c97dc31fa53b'],
  ['zh-Hans','-hans','hans','2241872f6194e3a79918e1c3f964c4485739e130b112748840457153c10ced3a']
];

test('train and kana builds match public files and original publisher screens', () => {
  for(const step of ['train','kana']) execFileSync(process.execPath,['tools/build-'+step+'.mjs','--check'],{cwd:root});
  assert.equal(hash(bytes('try/sanshiro-bunko.png')),'d58b6a35668811995342b4b20ee5d69d05ef7c1141c11c3d9d10465bc43d8555');
  assert.equal(hash(bytes('listen/loops-jp.png')),'418ed79f8a4f6def43e6eb2d67034703d26dc7d2e1336fc5e55a63b90e1245ca');
  assert.match(read('try/train.css'),/#kana:not\(:checked\)~\.sentences rt\{display:none\}/);
});
for(const [lang,suffix,page,expected] of editions) {
  test(lang+' five independent reveals from the right edition, no scripting or telemetry', () => {
    const html=read('try/train'+suffix+'.html');
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.doesNotMatch(html,/<(?:script|form|iframe)\b|src="https?:|on(click|input|load|toggle)=/i);
    assert.match(html,/type="checkbox" id="kana" checked><label for="kana">/);
    const rows=Array.from(html.matchAll(/<summary lang="ja">.*?<span>(.+?)<\/span><\/summary>\s*<p>(.+?)<\/p>/g),
      ([,jp,sub])=>[jp.replaceAll(/<rt>.*?<\/rt>|<\/?ruby>/g,''),sub,
        Array.from(jp.matchAll(/<ruby>(.+?)<rt>(.+?)<\/rt><\/ruby>/g),([,c,r])=>[c,r])]);
    assert.equal(rows.length,5);
    assert.equal(hash(JSON.stringify(rows)),expected);
    assert.equal((html.match(/<details>/g)||[]).length,5);
    assert.match(html,/AI/);
    assert.match(html,/href="https:\/\/lachlan.lazying.art\/Bunko\/\?book=sanshiro"/);
    const club=read('try/'+page+'.html');
    const prices = s => [...s.matchAll(/(?:apps\.apple\.com\/app\/id6815137919|play\.google\.com\/store\/apps\/details\?id=art\.lazying\.bunko)">.*?<(?:strong|small)>([^<]+)/g)].map(a=>a[1]);
    assert.equal(prices(html).length,2);
    assert.deepEqual(prices(html),prices(club));
    for(const [,other] of editions) assert.ok(html.includes('href="https://lazying.art/try/train'+other+'.html"'));
    assert.ok(club.includes('href="train'+suffix+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('/try/train'+suffix+'.html</loc>'));
    const kana=read('listen/kana'+suffix+'.html');
    assert.ok(kana.includes('href="/try/train'+suffix+'.html"'));
    assert.ok(kana.includes('creativecommons.org/licenses/by-sa/3.0/') && kana.includes('KanjiVG'));
    assert.match(kana,/src="loops-jp.png" alt="[^"]+"/);
    assert.ok(html.includes('href="/listen/kana'+suffix+'.html"'));
  });
}
