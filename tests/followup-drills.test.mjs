import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
const steamers = 'https://www.threads.com/@lazying.art/post/Dhphn15E2za';
const clock = 'https://www.instagram.com/p/Dho3rd8gQsq/';
const openG = 'https://www.instagram.com/reel/DhrbgquArQB/';

function destinations(page, className, expected) {
  const key='<aside class="'+className+'">';
  assert.equal(page.split(key).length,2);
  const box=page.split(key)[1].split('</aside>')[0];
  const links=[...box.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer">/g)];
  assert.equal(links.length,(box.match(/<a /g)||[]).length);
  assert.deepEqual(links.map(a=>a[1]),expected);
  assert.ok(box.includes('@lazying.art'));
  assert.doesNotMatch(box,/<(img|script|iframe|embed|video|audio|form)|\son\w+=/i);
}
for (const [lang, suffix] of [['index',''],['zh','-zh'],['hans','-hans']]) {
  test(lang+' listening challenge leaves replay, offers and keyboard order intact',()=>{
    const page=read('listen/'+lang+'.html');
    assert.ok(page.includes('id="recap" hidden'));
    assert.match(page,/id="recap"[\s\S]*id="round-apps"[\s\S]*class="starter"[\s\S]*href="#get"[\s\S]*class="after-round"/);
    destinations(page,'after-round',[steamers,clock]);
  });
  test(lang+' guitar practice keeps both store buttons and direct drill first',()=>{
    const page=read('first-pulse/one'+suffix+'.html');
    assert.match(page,/apps.apple.com[\s\S]*play.google.com[\s\S]*class="drill"[\s\S]*class="string-check"/);
    destinations(page,'string-check',[openG]);
  });
}
test('listening follow-up waits for a completed round',()=>{
  const styles=read('listen/round-apps.css');
  assert.match(styles,/\.after-round\s*\{\s*display:\s*none/);
  assert.match(styles,/#game:has\(#recap:not\(\[hidden\]\)\) \.after-round\s*\{\s*display:\s*grid/);
});
