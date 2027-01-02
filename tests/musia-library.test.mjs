import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { macLibrary } from '../tools/musia-library.mjs';

for (const [lang, home, suffix, caveat] of [
  ['en', 'index', '', 'can’t import'],
  ['zh-Hant', 'zh', '-zh', '不支援匯入'],
  ['zh-Hans', 'hans', '-hans', '不支持导入']
]) {
  test('Mac Library scope is visible before buying from every guitar lesson in ' + lang, () => {
    assert.ok(macLibrary[lang].includes('First Pulse'));
    assert.ok(macLibrary[lang].includes(caveat));
    for (const file of [home, 'ring' + suffix, 'duet' + suffix, 'one' + suffix]) {
      const article = readFileSync(new URL('../first-pulse/' + file + '.html', import.meta.url), 'utf8');
      const notice = '<p class="mac-library">' + macLibrary[lang] + '</p>';
      assert.equal(article.split(notice).length, 2, file);
      for (const link of ['apps.apple.com/app/id6816265930', 'play.google.com/store/apps/details?id=art.lazying.musia']) {
        assert.ok(article.indexOf(notice) < article.indexOf(link), file);
      }
    }
  });
}
