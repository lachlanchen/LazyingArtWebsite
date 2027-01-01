import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {preview, puzzleLink} from '../tools/puzzle-preview.mjs';

const file = p => readFileSync(new URL('../' + p, import.meta.url));
for (const kind of ['light','kana','odd','postcard','eight']) {
  test(kind + ' can be sent as a question in each language', () => {
    const image = file('media/puzzles/' + kind + '.png');
    assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16),1200);
    assert.equal(image.readUInt32BE(20),630);
    const directory = kind === 'eight' ? 'yum-cha' : kind === 'light' ? 'spin' : 'listen';
    for (const [suffix,lang] of [['','en'],['-zh','zh-Hant'],['-hans','zh-Hans']]) {
      const path = directory + '/' + kind + suffix + '.html';
      const page = file(path).toString();
      assert.ok(page.includes(preview(kind,lang)));
      assert.ok(page.includes('rel="canonical" href="https://lazying.art/' + path + '"'));
      assert.equal(page.match(/property="og:image"/g).length,1);
      assert.match(page,/property="og:image:alt" content="[^"]{10,}"/);
      if (kind === 'odd') {
        assert.match(page,/id="mix-id"/);
        assert.doesNotMatch(page,/puzzle-link/);
      } else {
        assert.ok(page.replace(/\n +/g,' ').includes(puzzleLink(lang).replace(/\n +/g,' ')));
        assert.match(page,/src="\/media\/puzzles\/link\.mjs"/);
      }
    }
  });
}

test('Only copy the canonical URL when asked and show it if permissions fail', () => {
  const src = file('media/puzzles/link.mjs').toString();
  assert.match(src, /addEventListener\('click'[\s\S]+writeText\(canonical\)/);
  assert.match(src, /catch[\s\S]+field\.value = canonical[\s\S]+field\.select\(\)/);
  assert.doesNotMatch(src, /location|fetch|sendBeacon|localStorage|readText|document\.cookie/);
});
