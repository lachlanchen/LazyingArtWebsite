import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('one-star-books/quiz.js');
const editions = [
  'metamorphosis-kafka', 'pride-and-prejudice', 'journey-to-the-west',
  'gullivers-travels', 'i-am-a-cat', 'don-quixote'
];
for (const [lang, path] of [['en', ''], ['zh-Hant', 'zh.html']]) {
  test(lang + ' clues, single correct choices, book links, score and replay', () => {
    const html = read('one-star-books/' + (path || 'index.html'));
    assert.ok(html.includes('lang="' + lang + '"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>https://lazying.art/one-star-books/' + path + '</loc>'));
    assert.ok(read('products/index.html').includes('href="../one-star-books/"'));
    assert.match(html, /apps\.apple\.com\/app\/id6815137919/);
    assert.match(html, /play\.google\.com\/store\/apps\/details\?id=art\.lazying\.bunko/);
    assert.match(html, /paid downloads|付費下載/);

    class Element {
      children = [];
      append(e) { this.children.push(e); }
      replaceChildren() { this.children = []; }
      addEventListener(type, fn) { this[type] = fn; }
      cloneNode() { return new Element(); }
      focus() {}
      removeAttribute() {}
    }
    const nodes = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], new Element()]));
    const list = new Element();
    const document = {
      documentElement: {lang},
      getElementById: id => nodes[id],
      createElement: () => new Element(),
      querySelector: s => s === 'textarea' ? new Element() : list
    };
    const books = runInNewContext(source + '\nbooks', {document, location: {hash: '#q3'}});
    assert.equal(books.length, 6);
    for (let round = 0; round < 6; round++) {
      const index = (round + 2) % books.length;
      const book = books[index];
      assert.equal(book.id, editions[index]);
      assert.equal(nodes.review.textContent, book.complaint);
      assert.ok(!book.complaint.includes(book.title));
      const options = nodes.choices.children;
      assert.equal(new Set(options.map(e => e.textContent)).size, 3);
      const answer = options.find(e => e.textContent === book.title);
      const choice = round % 2 ? answer : options.find(e => e !== answer);
      choice.click();
      choice.click();
      assert.equal(nodes.reader.href, 'https://lachlan.lazying.art/Bunko/?book=' + book.id);
      assert.ok(nodes.verdict.textContent.includes(book.title));
      nodes.next.click();
    }
    assert.ok(nodes.score.textContent.includes('3'));
    assert.equal(list.children.length, 6);
    nodes.again.click();
    assert.equal(nodes.finish.hidden, true);
    assert.equal(nodes.review.textContent, books[2].complaint);
  });
}

test('the walkthrough is optional and labels the clue reveal and translation source', () => {
  for (const page of ['index.html', 'zh.html']) {
    const contents = read('one-star-books/' + page);
    assert.match(contents, /<details id="walkthrough">\s+<summary>.*(?:reveals one answer|會揭曉一題答案).*AI/);
    assert.match(contents, /<video controls playsinline preload="none".*aria-describedby="guide".*src="reader.mp4"/);
    assert.doesNotMatch(contents, /autoplay/);
    assert.match(contents, /https:\/\/lachlan.lazying.art\/Bunko\/\?book=i-am-a-cat/);
  }
  const video = readFileSync(new URL('../one-star-books/reader.mp4', import.meta.url));
  assert.ok(video.length > 0 && video.length < 1024 * 1024);
  assert.equal(video.subarray(4, 8).toString(), 'ftyp');
});
