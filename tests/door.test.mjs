import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const url=name=>new URL('../'+name,import.meta.url);
const read=name=>readFileSync(url(name),'utf8');
const docs=JSON.parse(read('tools/door-copy.json'));
const map=read('discovery-sitemap.xml');
test('the three editions rebuild without drift',()=>{
  execFileSync(process.execPath,[fileURLToPath(url('tools/build-door.mjs')),'--check']);
  assert.deepEqual(docs.map(d=>d.lang),['en','zh-Hant','zh-Hans']);
});
for(const d of docs) {
  const name='listen/door'+d.suffix;
  const page=read(name+'.html');
  test(d.lang+' has three distinct questions, one correct reply each and an accessible ending',()=>{
    const rounds=page.split('<article ').slice(1).map(p=>p.split('</article>')[0]);
    const key=rounds.map(question=>{
      assert.equal((question.match(/class="pick"/g)??[]).length,2);
      const ans=[...question.matchAll(/data-match="yes">([^<]+)<\/button>/g)];
      assert.equal(ans.length,1);
      assert.ok(question.includes('<legend>')&&question.includes('aria-live="polite"'));
      return ans[0][1];
    });
    assert.deepEqual(key,['係　喺','你喺邊度呀？','係']);
    assert.ok(page.includes('<div id="plain">'));
    assert.ok(page.includes('<details id="messages">'));
    assert.equal((page.split('<ol>')[1].split('</ol>')[0].match(/<li /g)||[]).length,6);
    assert.ok(page.includes('我都喺樓下喎。')&&page.includes('你屋企樓下。'));
    assert.ok(page.includes('係咪</b><i>hai6 mai6')&&page.includes('喺</b><i>hai2'));
    assert.ok(page.includes('屋企</b><i>uk1 kei2'));
  });
  test(d.lang+' distinguishes the original text puzzle from the actual paid Cantonese lesson',()=>{
    for(const e of [d.product,d.details,d.apple,d.android,'si2','si6','fu2','fu6','hai2','hai6'])
      assert.ok(page.includes(e));
    assert.ok(page.includes('href="https://apps.apple.com/app/id6819458905"'));
    assert.ok(page.includes('href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.cantonese"'));
    for(const e of ['喺','係','係咪','仲','屋企'])
      assert.ok(page.includes('https://words.hk/zidin/'+encodeURIComponent(e)));
    assert.equal((page.match(/class="stores"/g)||[]).length,1);
    assert.ok(page.indexOf('id="messages"')<page.indexOf('class="stores"'));
    assert.doesNotMatch(page,/<(iframe|audio|video|form)\b|utm_/);
    assert.doesNotMatch(read('listen/door.js'),/fetch\(|localStorage|sessionStorage|sendBeacon|\.cookie|innerHTML|\.readText/);
  });
  test(d.lang+' has a small social preview, locale links, practice return and discovery route',()=>{
    const canonical='https://lazying.art/'+name+'.html';
    const image=readFileSync(url(name+'.png'));
    assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1200,630]);
    assert.ok(image.length<160000);
    assert.ok(page.includes('property="og:image" content="https://lazying.art/'+name+'.png"'));
    assert.ok(page.includes('readonly value="'+canonical+'"'));
    assert.ok(page.includes('property="og:image:alt" content="'+d.alt+'"'));
    assert.equal(map.split('<loc>'+canonical+'</loc>').length,2);
    for(const a of docs) {
      const link=page.match(new RegExp('<a lang="'+a.lang+'"[^>]+>','g'));
      assert.equal(link.length,1);
      assert.ok(link[0].includes('hreflang="'+a.lang+'"'));
      assert.ok(link[0].includes('href="door'+a.suffix+'.html"'));
      assert.equal(link[0].includes('aria-current="page"'),a===d);
      assert.ok(page.includes('rel="alternate" hreflang="'+a.lang+'" href="https://lazying.art/listen/door'+a.suffix+'.html"'));
    }
    assert.ok(read('listen/'+(d.suffix.slice(1)||'index')+'.html').includes('href="door'+d.suffix+'.html"'));
    assert.ok(page.includes('#yue-1"'));
  });
}
