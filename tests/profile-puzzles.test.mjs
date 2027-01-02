import vm from 'node:vm';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const load = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const home = load('index.html');

test('the listening trial and cart experiment work before JS, before the app shelf and in each menu language', () => {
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


test('kana, last train and the paper leaf are reachable in one tap and track language changes in either direction', () => {
  const block = home.split('<div class="quick-trials">')[1].split('</div>')[0];
  for (const [key, folder] of [['kana','listen'], ['odd','listen'], ['leaf','try']]) {
    assert.ok(block.includes('<a class="' + key + '-shortcut" href="' + folder + '/' + key + '.html" target="_blank" rel="noopener noreferrer">'));
    assert.ok(block.includes('data-i18n="' + key + '_shortcut"'));
    assert.equal((home.match(new RegExp(key + "_shortcut: '[^']+',", 'g')) || []).length, 13);
  }
  const setLinks = home.slice(home.indexOf("const locale = ", home.indexOf('function applyTranslations(lang)')),
                              home.indexOf("document.querySelectorAll('[data-i18n]')", home.indexOf('function applyTranslations(lang)')));
  const links = new Map();
  for (const [lang,suffix,available] of [['en','','en'],['zh-Hans','-hans','zh-Hans'],['zh-Hant','-zh','zh-Hant'],['ja','','en']]) {
    vm.runInNewContext(setLinks, {lang, document:{querySelector(selector) {
      return {setAttribute(key, value) {assert.equal(key, 'href'); links.set(selector, value);}};
    }}});
    for (const [key, folder] of [['kana','listen'], ['odd','listen'], ['leaf','try']]) {
      const file = links.get('.' + key + '-shortcut');
      assert.equal(file, folder + '/' + key + suffix + '.html');
      assert.ok(load(file).includes('lang="' + available + '"'));
    }
  }
});

test('dim sum and two against three have direct links in every menu language', () => {
  const row = home.split('<div class="quick-trials">')[1].split('</div>')[0];
  for (const [key, target] of [['duet','first-pulse/duet.html'],['dimsum','yum-cha/en.html']]) {
    assert.ok(row.includes('class="'+key+'-shortcut" href="'+target+'"'));
    assert.ok(row.includes('data-i18n="'+key+'_shortcut"'));
    assert.equal((home.match(new RegExp(key + "_shortcut: '[^']+',", 'g')) || []).length, 13);
  }
  const start = home.indexOf('function applyTranslations(lang)');
  const change = home.slice(home.indexOf('const locale = ', start),home.indexOf("document.querySelectorAll('[data-i18n]')", start));
  const links = new Map();
  for (const lang of ['en','zh-Hant','zh-Hans','ja','ko','ar','vi','fr','es','pt','de','ru','tr','zh-Hans','en']) {
    vm.runInNewContext(change, {lang, document:{querySelector(selector) {
      return {setAttribute(key, value) {assert.equal(key, 'href'); links.set(selector, value);}};
    }}});
    const rhythm = links.get('.duet-shortcut');
    const clock = links.get('.dimsum-shortcut');
    const zh = ['zh-Hant','zh-Hans'].includes(lang);
    assert.equal(rhythm, 'first-pulse/duet' + ({'zh-Hant':'-zh','zh-Hans':'-hans'}[lang] || '') + '.html');
    assert.equal(clock, zh ? 'yum-cha/' : lang==='ja' ? 'yum-cha/ja.html' : 'yum-cha/en.html');
    assert.ok(load(rhythm).includes('<html lang="'+(zh ? lang : 'en')+'">'));
    assert.ok(load(clock+(zh?'index.html':'')).includes('<html lang="'+(zh?'zh-Hant':lang==='ja'?'ja':'en')+'">'));
  }
});

function profile({cached = null, denied = false} = {}) {
  let resolveHint, hints = 0;
  const lang = {addEventListener(name, fn) {this[name] = fn;}};
  const lifecycle = {};
  const store = new Map();
  if (cached) store.set('lang', cached);
  const shown = [];
  const startup = home.slice(home.indexOf('function readPreference('), home.indexOf('function applyTheme('));
  assert.match(home, /document\.addEventListener\('DOMContentLoaded', initLanguage/);
  vm.runInNewContext(startup + '\ninitLanguage()', {
    supportedLangs: ['en', 'ja', 'zh-Hant', 'zh-Hans'],
    document: {getElementById: () => lang},
    window: {addEventListener(name, fn) {lifecycle[name] = fn;}},
    localStorage: {
      getItem(key) {
        if (denied) throw new Error('No storage');
        return store.get(key) ?? null;
      },
      setItem(key, value) {
        if (denied) throw new Error('No storage');
        store.set(key, value);
      }
    },
    chooseLangFromNavigator: () => 'en',
    supportsEmojiFlags: () => true,
    applyTranslations(code) {shown.push(code);},
    startTyping() {}, updateFooterCopy() {}, setLangFlagIcon() {},
    detectLangByIP() {
      hints++;
      return new Promise(resolve => {resolveHint = resolve;});
    }
  });
  return {
    shown, store, hintCount: () => hints,
    choose(code) {lang.value = code;lang.change();},
    load: () => lifecycle.load?.(), hint: code => resolveHint(code)
  };
}

test('a choice while images load works immediately and skips the hint', async () => {
  const p = profile();
  p.choose('zh-Hant');
  await p.load();
  assert.deepEqual(p.shown, ['en', 'zh-Hant']);
  assert.equal(p.hintCount(), 0);
  assert.equal(p.store.get('lang'), 'zh-Hant');
});

test('a choice survives a slow hint and inaccessible storage skips the lookup', async () => {
  for (const denied of [false, true]) {
    const p = profile({denied});
    const waiting = p.load();
    p.choose('zh-Hans');
    if (!denied) p.hint('ja');
    await waiting;
    assert.deepEqual(p.shown, ['en', 'zh-Hans']);
    assert.equal(p.hintCount(), denied ? 0 : 1);
    assert.equal(p.store.get('lang'), denied ? undefined : 'zh-Hans');
  }
});

test('saved languages outrank suggestions and an untouched default still accepts a hint', async () => {
  const p = profile({cached: 'zh-Hant'});
  await p.load();
  assert.equal(p.hintCount(), 0);
  assert.deepEqual(p.shown, ['zh-Hant']);
  const q = profile();
  const waiting = q.load();
  q.hint('ja');
  await waiting;
  assert.deepEqual(q.shown, ['en', 'ja']);
  assert.equal(q.store.has('lang'), false);
});
