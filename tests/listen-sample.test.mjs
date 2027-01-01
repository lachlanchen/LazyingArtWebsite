import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file = p => readFileSync(new URL('../listen/' + p, import.meta.url));
const names = ['replay','voice','air'];
const hashes = [
  '97d5194e4ab488cff6f928dd2291979408b8aab665aefc8a455fd0593b6bd20c',
  '79dad216abc918b5afa7e214089e61459afa6705fc8091006986f5217dc5f150',
  '791138764a45a2383a4762b79b763877c998b0af9896467356f94e2107918094'
];
test('three unedited App Store examples for L & N, screenshots 3, 5 and 6', () => {
  for (const [i,n] of names.entries()) {
    const buf = file('sample-'+n+'.jpg');
    assert.equal(createHash('sha256').update(buf).digest('hex'),hashes[i]);
    assert.ok(buf.length < 40000);
  }
});
test('the preview adds no network calls, forms, score tracking or redirects', () => {
  assert.doesNotMatch(file('sample.mjs').toString(),/http:|https:|innerHTML|navigator|cookie|fetch\(|XMLHttp|location|Storage|\.submit\(|\.click\(/);
});
test('Cantonese points to 你 while navigation within a round keeps a reader’s tab', () => {
  const target = () => ({addEventListener(event, fn) { this[event] = fn; }});
  const cards = names.map(name => ({id:'peek-'+name}));
  const buttons = cards.map(({id}) => ({
    ...target(), getAttribute:k=>k==='aria-controls'?id:null,
    setAttribute(k,v){this[k]=v;}
  }));
  const tabs={hidden:true,querySelectorAll:()=>buttons};
  const preview={querySelector:k=>k==='.peek-tabs'?tabs:null,querySelectorAll:()=>cards};
  const group=target(), window=target(), selected={dataset:{pair:'yue'}};
  const document={querySelector:k=>k==='#get .peek'?preview:k==='#pairs'?group:selected};
  runInNewContext(file('sample.mjs').toString(),{document,window});
  function check(name){
    assert.equal(tabs.hidden,false);
    assert.deepEqual(cards.filter(c=>!c.hidden).map(c=>c.id),['peek-'+name]);
    assert.deepEqual(buttons.map(b=>b['aria-pressed']),names.map(n=>String(n===name)));
  }
  check('voice');
  buttons[2].click();
  window.hashchange();
  group.click();
  check('air');
  selected.dataset.pair='zh';
  group.click();
  check('replay');
  selected.dataset.pair='yue';
  window.hashchange();
  check('voice');
  selected.dataset.pair='en';
  group.click();
  check('replay');
});
for (const locale of ['index','zh','hans']) {
  test(locale+' previews stay readable without JS, and paid and starter links stay separate', () => {
    const page=file(locale+'.html').toString();
    assert.match(page,/id="recap" hidden[\s\S]+?id="stretch"><\/p>\s*<a class="peek-cta" href="#get">/);
    const section=page.split('id="get"')[1].split('id="other"')[0];
    assert.match(section,/<div class="peek-tabs" hidden>/);
    const ids = pattern => Array.from(section.matchAll(pattern), a => a[1]);
    assert.deepEqual(ids(/aria-controls="peek-(\w+)"/g),names);
    assert.deepEqual(ids(/<article id="peek-(\w+)">/g),names);
    assert.deepEqual(ids(/href="sample-(\w+)\.jpg"/g),names);
    assert.deepEqual(ids(/src="sample-(\w+)\.jpg" alt="[^"]+"/g),names);
    assert.match(section,/App Store [^<]+AI/);
    assert.deepEqual(ids(/class="buy" href="([^"]+)"/g),['https://apps.apple.com/app/id6808872450','https://play.google.com/store/apps/details?id=art.lazying.landn.pro']);
    assert.ok(section.includes('class="trial" href="https://play.google.com/store/apps/details?id=art.lazying.landn"'));
  });
}
