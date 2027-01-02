import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const dir = new URL('../',import.meta.url);
const buf = name => readFileSync(new URL(name,dir));
const txt = name => buf(name).toString('utf8');
const copy = JSON.parse(txt('tools/fish-copy.json'));
const book = JSON.parse(txt('tools/fish.json'));
const py = code => execFileSync('python3',['-I','-B','-c',code],{cwd:dir,encoding:'utf8'});
const enc = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sha = name => createHash('sha256').update(buf(name)).digest('hex');

test('chapter and range are precise and the same four lines have stable paragraph boundaries',()=>{
  assert.deepEqual(book.data.map(p=>p.id),Array.from({length:6},(_,i)=>'zhuangzi-chunk-0'+(237+i)+'-p001'));
  assert.equal(book.sha256,'10d3b254f297d577a8ddfd5ca235b1108316edb2e70d1ec456904f3f59b3ff3c');
  assert.equal(book.data[2].src,'惠子曰：「子非魚，安知魚之樂？」');
  assert.ok(book.data.at(-1).src.endsWith('我知之濠上也。」'));
  assert.deepEqual(copy.map(d=>d.lang),['en','zh-Hant','zh-Hans']);
  const out=py("import runpy,hashlib,json; x=runpy.run_path('tools/build-fish.py');print(json.dumps([hashlib.sha256(x['page'](d).encode()).hexdigest() for d in x['COPY']]))");
  assert.deepEqual(JSON.parse(out),copy.map(d=>sha('try/fish'+d.suffix+'.html')));
});

test('the 8 KB EPUB is reflowable, every chapter and internal link opens, and every translation agrees',()=>{
  py(String.raw`
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as XML
import runpy
m=runpy.run_path('tools/build-fish-epub.py')
data=Path("try/fish.epub").read_bytes()
assert round(len(data)/1000)==8
out=BytesIO()
m['build'](out)
with ZipFile(out) as expected, ZipFile(BytesIO(data)) as book:
    assert book.namelist()==expected.namelist()
    assert book.infolist()[0].compress_type==0
    assert book.read('mimetype')==b'application/epub+zip'
    for k in book.namelist():
        contents=book.read(k)
        assert contents==expected.read(k)
        if k.endswith(('.xml','.opf','.xhtml')): XML.fromstring(contents)
    names={k.split('/')[-1] for k in book.namelist() if k.endswith('.xhtml')}
    assert names=={'nav.xhtml','original.xhtml','en.xhtml','ja.xhtml','zh.xhtml','turn.xhtml'}
    for name in names:
        root=XML.fromstring(book.read('OPS/'+name))
        assert not root.findall('.//{*}script')
        for a in root.findall('.//{*}a'):
            href=a.get('href')
            if href.startswith('https://'):continue
            f,sep,t=href.partition('#')
            assert f in names
            if sep: assert XML.fromstring(book.read('OPS/'+f)).find(".//*[@id='"+t+"']") is not None
        if name in {'nav.xhtml','turn.xhtml'}:continue
        rows=[n.text for n in root.findall('.//{*}p')]
        for row in m['BOOK']['data']:
            assert row['src'] in rows
            if name!='original.xhtml':assert row[name.split('.')[0]] in rows
`);
});

test('there are only two PDF editions and they are pinned to the checked public versions',()=>{
  assert.deepEqual(book.ink.map(r=>r.len),[11444111,9544382]);
  assert.deepEqual(book.ink.map(r=>r.sha),[
    '889f4e7b6234315e3f96ee98e33932c2fb8940b0f66d81996387850f5d7ff2db',
    '33b38af31a37b1ed198889d7a5a5ec4f763cabe0efd6d3af4add1014f86a3a2d'
  ]);
  for(const r of book.ink)assert.ok(r.url.startsWith('https://raw.githubusercontent.com/lachlanchen/LinguaLeaf/c9c8bd43ba1625a60511a35f8468ebdf8f5897ac/'));
  assert.doesNotMatch(txt('try/fish.css'),/@import|url\(/i);
  assert.doesNotMatch(txt('try/river.svg'),/<(image|script|foreignObject)|href="(?!#)/i);
});
for(const d of copy){
  const name='fish'+d.suffix;
  const h=txt('try/'+name+'.html');
  test(d.lang+' both readings and all six passages are present with no JS, cookies or trackers',()=>{
    assert.equal((h.match(/name="answer"/g)||[]).length,2);
    assert.equal((h.match(/name="version"/g)||[]).length,3);
    assert.equal((h.match(/<li id="line-/g)||[]).length,6);
    assert.doesNotMatch(h,/<script|<iframe|<form|mailto:|utm_/);
    for(const k of [...d.labels,...d.answers])assert.ok(h.includes(k));
    for(const row of book.data)for(const k of ['src','zh','ja','en'])assert.ok(h.includes(enc(row[k])));
    assert.ok(h.includes('JoyOfFish.html')&&h.includes(book.root+book.chapter));
  });
  test(d.lang+' store links, edition sizes and the free links are clearly separated',()=>{
    for(const k of [d.prices[0],d.prices[1],d.date,d.sales,d.download,'?book=zhuangzi','https://apps.apple.com/app/id6815137919','https://play.google.com/store/apps/details?id=art.lazying.bunko','https://www.amazon.com/sendtokindle','id="app"'])assert.ok(h.includes(k));
    for(const pdf of book.ink)assert.ok(h.includes(pdf.url+'#page=731'));
    assert.equal((h.match(/href="fish.epub" download/g)||[]).length,2);
    assert.ok(txt('try/'+(d.suffix?d.club:'index.html')).includes('href="'+name+'.html"'));
    assert.ok(txt('discovery-sitemap.xml').includes('try/'+name+'.html'));
    assert.ok(h.includes('rel="canonical" href="https://lazying.art/try/'+name+'.html"'));
    const png=buf('try/'+name+'.png');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  });
}
