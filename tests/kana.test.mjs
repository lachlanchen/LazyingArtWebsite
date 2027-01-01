import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { versions } from '../listen/kana-copy.mjs';
import { glyphs, start, turn, score } from '../listen/kana-round.mjs';

const root = new URL('../', import.meta.url);
const read = filename => readFileSync(new URL(filename, root), 'utf8');

test('all 256 combinations of button order and answers have a single score', () => {
  for (let buttons = 0; buttons < 16; buttons++) {
    for (let wrong = 0; wrong < 16; wrong++) {
      let i = 0;
      let state = start(() => (buttons >> i++ & 1) * 0.75);
      assert.equal(i, 4);
      let expected = 0;
      for (let pos = 0; pos < 4; pos++) {
        assert.equal(state.phase, 'choose');
        const low = pos & 2;
        const swap = buttons >> pos & 1;
        assert.deepEqual(state.order[pos], [low + swap, low + 1 - swap]);
        for (const bad of ['next', String(pos), 3 - pos, -1, undefined]) {
          assert.equal(turn(state, bad), state);
        }
        const miss = wrong >> pos & 1;
        const picked = pos ^ miss;
        const checked = turn(state, picked);
        assert.equal(state.given.length, pos);
        assert.equal(checked.given.at(-1), picked);
        assert.equal(checked.phase, 'check');
        for (const answer of checked.order[pos]) assert.equal(turn(checked, answer), checked);
        expected += 1 - miss;
        assert.equal(score(checked), expected);
        state = turn(checked, 'next');
      }
      assert.equal(state.phase, 'finish');
      assert.equal(turn(state, 'next'), state);
      assert.equal(turn(state, 3), state);
      assert.equal(score(state), expected);
    }
  }
});

test('long stroke starts match the direction and number of short strokes', () => {
  assert.deepEqual(glyphs.map(g => [g.sign, g.sound, g.move, g.dots.length]), [
    ['ソ','so','↙',1], ['ン','n','↗',1], ['シ','shi','↗',2], ['ツ','tsu','↙',2]
  ]);
  for (const g of glyphs) {
    const [x,y,,,endX,endY] = g.sweep.match(/\d+/g).map(Number);
    assert.deepEqual([x < endX, y > endY], [g.move === '↗', g.move === '↗']);
  }
});

test('all three versions are current, readable without scripts and linked in both directions', () => {
  execFileSync(process.execPath, ['tools/build-kana.mjs', '--check'], {cwd:root});
  assert.deepEqual(versions.map(v => v.lang), ['en','zh-Hant','zh-Hans']);
  for (const c of versions) {
    const html = read('listen/' + c.file);
    const local = c.home === './' ? 'index.html' : c.home;
    assert.ok(read('listen/' + local).includes('href="' + c.file + '"'));
    assert.ok(read('try/' + local).includes('href="/listen/' + c.file + '"'));
    assert.ok(read('discovery-sitemap.xml').includes('/listen/' + c.file + '</loc>'));
    for (const alt of versions) {
      assert.ok(html.includes('hreflang="' + alt.lang + '" href="https://lazying.art/listen/' + alt.file + '"'));
      if (c !== alt) assert.ok(html.includes('href="' + alt.file + '"'));
    }
    assert.equal((html.match(/<template id="sweep-/g) || []).length, 4);
    assert.equal((html.match(/class="slot"/g) || []).length, 4);
    assert.ok(html.includes('<details>'));
    assert.ok(html.includes('ローソンでTシャツを買う。'));
    assert.ok(html.includes(c.a11y) && html.includes(c.explanation));
    assert.ok(html.includes('href="https://apps.apple.com/app/id6819458905"'));
    assert.ok(html.includes('href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.japanese"'));
    for (const label of [c.apple, c.play, ...c.prices, c.terms]) assert.ok(html.includes(label));
    assert.ok(html.includes('role="status"'));
  }
  assert.match(read('listen/kana.css'), /prefers-reduced-motion/);
  for (const name of ['kana-ui', 'kana-round']) {
    assert.doesNotMatch(read('listen/' + name + '.mjs'), /\b(fetch|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|WebSocket)\b/);
  }
});
