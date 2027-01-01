import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const load = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const home = load('index.html');

test('both profile exercises work before JS, before the app shelf and in each menu language', () => {
  const block = home.split('<div class="quick-trials">')[1].split('</div>')[0];
  assert.ok(home.indexOf(block) < home.indexOf('<nav class="app-shelf"'));
  for (const [key, folder] of [['listen','listen'],['cart','rewind']]) {
    assert.ok(block.includes('<a class="' + key + '-shortcut" href="' + folder + '/" target="_blank" rel="noopener noreferrer">'));
    assert.ok(block.includes('data-i18n="' + key + '_shortcut"'));
    assert.equal((home.match(new RegExp(key + "_shortcut: '[^']+',", 'g')) || []).length, 13);
    assert.ok(home.includes("querySelector('." + key + "-shortcut')?.setAttribute('href', '" + folder + "/' + locale)"));
    for (const [file, lang] of [['index.html', 'en'], ['zh.html', 'zh-Hant'], ['hans.html', 'zh-Hans']]) {
      assert.ok(load(folder+'/'+file).includes('lang="'+lang+'"'));
    }
  }
  assert.doesNotMatch(block, /onclick|utm_|fbclid/);
});
