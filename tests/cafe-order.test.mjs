import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const url = p => new URL('../' + p, import.meta.url);
const read = p => readFileSync(url(p),'utf8');
const pages=JSON.parse(read('tools/order-data.json'));
const answers={
  'zh-Hant':['凍檸茶','不加冰','煉奶'],
  'zh-Hans':['冻柠茶','不加冰','炼乳'],
  'ja':['レモンティー','入れない','加糖練乳'],
  'en':['Lemon tea','No ice','Sweetened condensed milk'],
};
test('the four café editions match the accessible generated pages',()=>{
  execFileSync(process.execPath,[fileURLToPath(url('tools/build-order.mjs')),'--check']);
  assert.equal(pages.length,4);
  assert.equal(new Set(pages.map(p=>p.file)).size,4);
  assert.deepEqual(pages.map(p=>p.lang).sort(),Object.keys(answers).sort());
});
for(const p of pages) {
  const file='yum-cha/'+p.file;
  const page=read(file);
  test(p.lang+' · order, receipt and correct choices agree',()=>{
    assert.match(page,/茶走唔走，走冰嗰杯拎走。/);
    assert.match(page,/dung1 tin1 jam2 dung3 ning2 caa4/);
    assert.match(page,/jut|jyut/);
    const correct=[...page.matchAll(/<fieldset data-correct="(\d)">([\s\S]*?)<\/fieldset>/g)]
      .map(([,i,body],q)=>{
        const buttons=[...body.matchAll(/<input required type="radio" name="q(\d)" value="(\d)"><span>([^<]*)<\/span>/g)];
        assert.equal(buttons.length,2);
        assert.equal(new Set(buttons.map(x=>x[3])).size,2);
        assert.ok(buttons.every((x,k)=>x[2]===String(k)&&x[1]===String(q)));
        return buttons[Number(i)][3];
      });
    assert.deepEqual(correct,answers[p.lang]);
    assert.deepEqual([...page.matchAll(/<li><b>([^<]*)<\/b><span><\/span>/g)].map(x=>x[1]),correct);
    assert.ok(page.includes('<noscript><ol>'));
    assert.ok(page.includes('<summary>'+p.reveal+'</summary>'));
  });
  test(p.lang+' · discovery image, language navigation, official links and editions',()=>{
    assert.ok(read('discovery-sitemap.xml').includes('<loc>https://lazying.art/'+file+'</loc>'));
    assert.ok(page.includes('rel="canonical" href="https://lazying.art/'+file+'"'));
    assert.ok(page.includes('id6819458905'));
    assert.ok(page.includes('details?id=art.lazying.clearpair.cantonese'));
    assert.ok(page.includes('https://language-agent.lazying.art/cantonese/'));
    assert.ok(page.includes(p.apple)&&page.includes(p.google));
    assert.ok(page.indexOf(p.google)>page.indexOf('id="result"'));
    assert.equal((page.match(/<figure><a href="cantonese-/g)||[]).length,3);
    assert.ok(!page.includes('http://'));
    for (const d of pages) assert.ok(page.includes('hreflang="'+d.lang+'" href="https://lazying.art/yum-cha/'+d.file+'"'));
    const img=file.replace('.html','.png'),buf=readFileSync(url(img));
    assert.ok(page.includes('og:image" content="https://lazying.art/'+img+'"'));
    assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[1200,630]);
  });
}
test('three unmodified product screens match the ClearPair Cantonese examples',()=>{
  const hashes=[
    'ba81a794cf5ec55f94e683a2209a4d547c07d5942bc89f70b7dbdfcd661b33f2',
    '3dd093c9f330cb5a574a63a12f559a6a316a0dbab5f8a932f99176206a74db5d',
    '5aed1e39d72fd1ef0d105b487af571febbf371919b7286ad8b09e5972318b558'
  ];
  hashes.forEach((hash,i)=>assert.equal(createHash('sha256').update(readFileSync(url('yum-cha/cantonese-'+(i+1)+'.png'))).digest('hex'),hash));
});
test('pitch-only cues require a tap and stay on the device',()=>{
  const js=read('yum-cha/order.js');
  assert.doesNotMatch(js,/fetch\(|sendBeacon|speechSynthesis|localStorage|\.cookie|getUserMedia|XMLHttpRequest/);
  assert.match(js,/e\.preventDefault\(\)/);
  assert.ok(js.indexOf("button.addEventListener('click'")<js.indexOf('new Ctx()'));
  assert.match(js,/osc\.frequency\.value=idx===0\?212:162/);
  assert.match(js,/osc\.stop\(t\+\.48\)/);
  assert.ok(js.includes('visibilitychange') && js.includes('pagehide'));
});
