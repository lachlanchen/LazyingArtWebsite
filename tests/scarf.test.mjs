import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {crc32} from 'node:zlib';

const local=path=>new URL('../'+path, import.meta.url);
const read=path=>readFileSync(local(path),'utf8');
const pages=JSON.parse(read('tools/scarf.json'));
const path='check-the-draft/';
test('revision notes and pages reproduce from the three translations',()=>{
  execFileSync(process.execPath,[fileURLToPath(local('tools/build-scarf.mjs')),'--check']);
  assert.deepEqual(pages.map(x=>x.lang),['en','zh-Hant','zh-Hans']);
});
test('the exercise does not receive, transmit or store writing or answers',()=>{
  assert.doesNotMatch(read(path+'scarf.js'),/XMLHttpRequest|sendBeacon|fetch\(|cookie|Storage|postMessage|mailto:|https?:|innerHTML|clipboard\.read/);
  assert.doesNotMatch(read(path+'clock-face.svg'),/<script|href=|<image\b/);
});
for (const d of pages) {
  const name=path+'clock'+d.slug;
  test(d.lang+' three decisions, reading copies and local illustration',()=>{
    const html=read(name+'.html');
    assert.equal((html.match(/<article /g)||[]).length,3);
    assert.equal((html.match(/data-choice=/g)||[]).length,9);
    assert.equal((html.match(/<details id="note-/g)||[]).length,3);
    assert.equal((html.match(/ download href=/g)||[]).length,2);
    assert.equal(d.cards.filter(c=>c[3]).length,1);
    assert.ok(html.includes(d.prompt) && html.includes(d.scene));
    assert.ok(html.includes('https://apps.apple.com/app/id6757573920'));
    assert.ok(html.includes('https://play.google.com/store/apps/details?id=art.lazying.aimemo'));
    assert.ok(read(path+d.companion).includes('href="clock'+d.slug+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art/'+name+'.html</loc>'));
    assert.doesNotMatch(html,/<(?:form|textarea|iframe|input)\b|<script.*https?:/);
    const pic=readFileSync(local(name+'.png'));
    assert.deepEqual([pic.readUInt32BE(16),pic.readUInt32BE(20)],[1200,630]);
  });
  test(d.lang+' example ZIP contains just the three notes in order',()=>{
    const zip=readFileSync(local(name+'.zip'));
    const txt=read(name+'.txt');
    let offset=0;
    for (const [i,values] of d.cards.entries()) {
      const start=offset+30;
      assert.equal(zip.readUInt32LE(offset),0x04034b50);
      assert.equal(zip.readUInt16LE(offset+8),0);
      assert.equal(zip.readUInt16LE(offset+28),0);
      const body=start+zip.readUInt16LE(offset+26);
      assert.equal(zip.subarray(start,body).toString(),'2027-01-01-000'+(i+1)+'.md');
      const size=zip.readUInt32LE(offset+18);
      const payload=zip.subarray(body,body+size);
      assert.equal(crc32(payload),zip.readUInt32LE(offset+14));
      for (const v of [...values,d.outcome[i],'S0'+(i+1)]) {
        assert.ok(payload.toString().includes(v)&&txt.includes(v),v);
      }
      offset=body+size;
    }
    assert.equal(zip.readUInt32LE(offset),0x02014b50);
    assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
    assert.equal(zip.readUInt16LE(zip.length-12),3);
  });
}
