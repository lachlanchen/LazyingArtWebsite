import {strict as assert} from 'node:assert';
import {readFileSync as readFile, existsSync} from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const home = read('index.html');
const directory = read('products/index.html');

test('a dedicated listening exercise offers only its own iOS app in Safari', () => {
  for (const [topics, id] of [
    [['odd', 'swap', 'sky'], '6808872450'],
    [['door', 'kana', 'postcard', 'printshop'], '6819458905']
  ]) {
    for (const topic of topics) {
      for (const suffix of topic === 'sky' ? ['', '-hans'] : ['', '-hans', '-zh']) {
        const path = 'listen/' + topic + suffix + '.html';
        const html = read(path);
        const head = html.split('</head>')[0];
        assert.equal((html.match(/apple-itunes-app/g) || []).length, 1, path);
        assert.ok(head.includes('<meta name="apple-itunes-app" content="app-id=' + id + '">'), path);
        const ids = [...html.matchAll(/href="https:\/\/apps\.apple\.com\/app\/id(\d+)"/g)].map(m => m[1]);
        assert.deepEqual([...new Set(ids)], [id], path);
      }
    }
  }
  // These pages also serve as ClearPair landing pages with the #other fragment.
  for (const page of ['index', 'zh', 'hans']) {
    const hub = read('listen/' + page + '.html');
    assert.ok(hub.includes('id="other"'));
    assert.ok(!hub.includes('apple-itunes-app'));
  }
});

test('listeners can go straight from the profile home page to a three-word trial', () => {
  const shortcut = home.match(/<a class="listen-shortcut"[\s\S]+?<\/a>/)[0];
  assert.match(shortcut, /href="listen\/"/);
  assert.match(shortcut, /data-i18n="listen_shortcut">L or N\? Try three words/);
  assert.ok(home.indexOf(shortcut) < home.indexOf('<nav class="app-shelf"'));
  assert.equal((home.match(/listen_shortcut: '[^']+'/g) || []).length, 13);
  assert.match(home, /'zh-Hant': 'zh.html', 'zh-Hans': 'hans.html'/);
  for (const [file, first] of [['index.html','en'], ['zh.html','yue'], ['hans.html','zh']]) {
    assert.ok(read('listen/' + file).includes('data-start="' + first + '"'));
  }
});

test('both speech apps have a preview or comparison alongside their existing store links', () => {
  for (const [id, target, ios] of [['landn','../listen/','6808872450'], ['clearpair','../listen/#other','6819458905']]) {
    const card = directory.split('<article id="' + id + '"')[1].split('</article>')[0];
    assert.ok(card.includes('href="' + target + '"'));
    assert.ok(card.includes('id' + ios));
  }
  assert.match(read('listen/index.html'), /<section [^>]*id="other"/);
  const catalog = JSON.parse(read('products/catalog.json'));
  for (const id of ['lkt', 'mcp']) {
    assert.equal(catalog.items.some(item => item.id === id), false);
    assert.ok(!directory.includes('id="' + id + '"'));
  }
});

test('each exercise in the discovery sitemap resolves to a unique local page', () => {
  const urls = [...read('discovery-sitemap.xml').matchAll(/<loc>https:\/\/lazying\.art\/(.*?)<\/loc>/g)].map(m => m[1]);
  const exercises = urls.filter(p => /^(try|night-market|yum-cha|reread|rewind|spin|listen)\//.test(p));
  assert.equal(exercises.length, new Set(exercises).size);
  for (const prefix of ['try/','listen/','night-market/','yum-cha/','reread/','rewind/','spin/']) {
    assert.ok(exercises.includes(prefix), prefix);
  }
  for (const suffix of ['zh.html','hans.html']) {
    assert.ok(exercises.includes('listen/' + suffix));
    assert.ok(exercises.includes('try/' + suffix));
  }
  for (const path of exercises) {
    assert.ok(existsSync(new URL(path.endsWith('/') ? path + 'index.html' : path, root)), path);
  }
});

test('visitors get public destinations for the apps and the renamed book', () => {
  const items = JSON.parse(read('products/catalog.json')).items;
  for (const id of ['landn', 'aimemo', 'lazyoracle', 'shigame']) {
    assert.equal(items.find(i => i.id === id).repository, null);
  }
  const book = items.find(i => i.id === 'howyougotrich');
  assert.equal(book.url, 'https://lachlan.lazying.art/HowDidYouGetRich/');
  assert.equal(book.repository, 'https://github.com/lachlanchen/HowDidYouGetRich');
  assert.ok(directory.includes(book.url));
});
