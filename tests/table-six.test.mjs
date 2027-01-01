import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync as read} from 'node:fs';
import {tableSix} from '../tools/table-six.mjs';
const text=p=>read(new URL('../'+p,import.meta.url),'utf8');
const {lines,editions,ending}=JSON.parse(text('tools/table-six.json'));
const pages=JSON.parse(text('tools/order-data.json'));
const slips={en:['Lemon tea','Both cups','Milk tea','Milk tea'],ja:['レモンティー','両方','ミルクティー','ミルクティー'],
  'zh-Hant':['凍檸茶','兩杯','茶走','茶走'],'zh-Hans':['冻柠茶','两杯','茶走','茶走']};
test('Table six changes the bag twice and the ice once',()=>{
  assert.deepEqual(lines.map(x=>x[2]),[1,0,1]);
  assert.ok(lines[0][0].includes('都要拎走'));
  assert.ok(lines[1][0].includes('凍檸茶留低'));
  assert.ok(lines[2][0].includes('加返少少冰'));
  assert.ok(ending.at(-1).includes('收工'));
});
for(const {lang,file} of pages) {
  test(lang+' · changes only after the original receipt, with a choice of two next exercises',()=>{
    const page=text('yum-cha/'+file);
    const slug=file.slice(5,-5);
    const markup=tableSix(lang,slug);
    assert.ok(page.indexOf(markup)>page.indexOf('<details id="result"'));
    assert.ok(page.includes('<div class="late" hidden'));
    assert.ok(page.includes('href="last-call.css"'));
    assert.ok(page.includes('src="last-call.js"'));
    assert.equal(markup.match(/class="choice"/g).length,6);
    assert.equal(markup.match(/class="translation"/g).length,3);
    assert.ok(markup.includes('href="thanks'+slug+'.html"'));
    assert.ok(text('yum-cha/thanks'+slug+'.html').includes('LazyingArt'));
    assert.ok(markup.includes('href="#contrast"'));
    assert.equal(ending.filter(e=>markup.includes(e)).length,3);
    assert.ok(markup.includes(editions[lang].score));
    assert.doesNotMatch(markup,/undefined|NaN|<form|autoplay|onload|<script/);
  });
  test(lang+' · label, hint and the correct outcome stay together',()=>{
    const markup=tableSix(lang,file.slice(5,-5));
    const frames=markup.split('class="amendment"').slice(1);
    assert.equal(frames.length,3);
    const {turn,cubes}=editions[lang];
    for(const [i,frame] of frames.entries()) {
      assert.ok(frame.includes('data-solution="'+lines[i][2]+'"'));
      assert.ok(frame.includes(lines[i][0])&&frame.includes(lines[i][1]));
      assert.ok(turn[i].every(line=>frame.includes(line)));
      assert.ok(!frame.match(/data-solution="[2-9]/));
      assert.notEqual(turn[i][1],turn[i][2]);
    }
    const values=[...markup.matchAll(/<span>[^<>]*<b>([^<>]+)<\/b><\/span>/g)].map(m=>m[1]);
    assert.deepEqual(values.filter((_,i)=>i%2===0),slips[lang]);
    assert.deepEqual(values.filter((_,i)=>i%2===1),[cubes[0],cubes[0],cubes[0],cubes[1]]);
    assert.notEqual(cubes[0],cubes[1]);
  });
}
test('local picks with no timer, profile or remote data path',()=>{
  const script=text('yum-cha/last-call.js');
  assert.doesNotMatch(script,/fetch\(|new Date|innerHTML|XMLHttpRequest|\.cookie|[sS]torage|setInterval|getUserMedia|setTimeout|window\.open|sendBeacon|location/);
  assert.ok(script.includes('at!==i || answered'));
  assert.ok(script.includes('at===i && answered'));
});
