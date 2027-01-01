import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
const local = path => new URL('../'+path, import.meta.url);
const read = path=>readFileSync(local(path),'utf8');
const pages = JSON.parse(read('tools/draft-data.json'));
const root = 'check-the-draft/';
test('teacher cards are built from one source in three editions',()=>{
  execFileSync(process.execPath,[fileURLToPath(local('tools/build-draft-check.mjs')),'--check']);
  assert.deepEqual(pages.map(x=>x.lang),['en','zh-Hans','zh-Hant']);
});
for(const page of pages) {
  test(page.lang+' five decisions, two faithful rewrites and three revisions',()=>{
    const html=read(root+page.file);
    assert.equal((html.match(/class="case"/g)||[]).length,5);
    assert.deepEqual([...html.matchAll(/data-fix="(true|false)"/g)].map(x=>x[1]),['true','false','true','true','false']);
    for(const [,note,draft,diff,reason,edit] of page.questions) {
      if(diff) assert.ok(draft.includes(diff)&&edit);
      else assert.equal(edit,'');
      assert.ok(note&&draft&&reason);
      assert.equal(html.split(note).length-1,note===page.questions[0][1]?3:2);
    }
    const sheets=html.split('<div class="paper">')[1].split('<div class="web">')[0];
    assert.equal((sheets.match(/<li>/g)||[]).length,10);
    assert.doesNotMatch(sheets,/href=|<script|Google Play|App Store/);
    assert.ok(!sheets.split('</section>')[0].includes(page.questions[0][5]));
  });
  test(page.lang+' opt-in app links and local handout available without scripts',()=>{
    const html=read(root+page.file);
    assert.match(html,/href="https:\/\/apps.apple.com\/app\/id6757573920"/);
    assert.match(html,/href="https:\/\/play.google.com\/store\/apps\/details\?id=art.lazying.aimemo"/);
    assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art/'+root+(page.file==='index.html'?'':page.file)+'</loc>'));
    assert.doesNotMatch(html,/<(input|form|iframe|textarea|video)\b|<script.*https?:/);
    const pdf='exercise-'+page.lang.toLowerCase()+'.pdf';
    const buf=readFileSync(local(root+pdf));
    assert.equal(buf.subarray(0,4).toString(),'%PDF');
    assert.ok(buf.length<=1200000 && html.includes('href="'+pdf+'"'));
    const pic=readFileSync(local(root+'card-'+page.lang.toLowerCase()+'.png'));
    assert.deepEqual([pic.readUInt32BE(16),pic.readUInt32BE(20)],[1200,630]);
  });
}
test('quiz cannot send email, upload drafts, or keep answers in storage',()=>{
  const js=read(root+'check.mjs');
  assert.doesNotMatch(js,/XMLHttpRequest|sendBeacon|fetch\(|cookie|Storage|history\.|https?:|postMessage|mailto:|innerHTML/);
  assert.match(js,/navigator\.clipboard\.writeText\(\$\('blockquote'\)\.textContent\)/);
  assert.match(js,/if \(current!==i \|\| !feedback\.hidden \|\| choices\.hidden\) return/);
  assert.match(read(root+'proof.css'),/break-before:page/);
});
