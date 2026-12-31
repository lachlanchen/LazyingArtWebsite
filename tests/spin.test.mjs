import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {probabilities} from '../spin/paths.mjs';

function close(a,b) {
  assert.ok(Math.abs(a-b) < 1e-13, 'expected ' + a + ' to match ' + b);
}

test('Each displayed angle agrees with a spinor projection on the minus branch', () => {
  for(let degrees = 0; degrees <= 180; degrees++) {
    const {first,onToSecond,conditional,second,neither,pass} = probabilities(degrees);
    // Apply P- = (I − n · σ)/2 to the column (1, 0), keeping the
    // unnormalised result so its squared entries are joint probabilities.
    const rad = Math.PI * degrees / 180;
    const up = (1 - Math.cos(rad)) / 2;
    const down = -Math.sin(rad) / 2;
    close(up * up, second);
    close(down * down, neither);
    close(up * up + down * down, onToSecond);
    close((1+Math.cos(rad))/2, first);
    close(first+second, pass);
    close(first+second+neither,1);
    close(pass, probabilities(180-degrees).pass);
    assert.ok(pass >= .75 && pass <= 1);
    if(degrees===0) assert.equal(conditional,null);
    else close(conditional*onToSecond, second);
  }
});

test('No second test for 0°, no first-test successes for 180°, equal branches at 90°',()=>{
  assert.deepEqual(probabilities(0), {first:1,onToSecond:0,conditional:null,second:0,neither:0,pass:1});
  assert.deepEqual(probabilities(180), {first:0,onToSecond:1,conditional:1,second:1,neither:0,pass:1});
  assert.deepEqual(probabilities(90), {first:.5,onToSecond:.5,conditional:.5,second:.25,neither:.25,pass:.75});
  close(probabilities(60).first,.75);
  close(probabilities(120).first,.25);
  close(probabilities(60).pass,.8125);
  close(probabilities(120).pass,.8125);
});
test('Reject invalid or missing angles',()=>{
  for (const angle of [-1,180.001,NaN,Infinity,null,undefined,'90']) assert.throws(()=>probabilities(angle), RangeError);
});
for(const file of ['index.html','zh.html']){
  test(file+' has independent free readers, exact store links and a working 90° example without JS',()=>{
    const doc=readFileSync(new URL('../spin/'+file,import.meta.url),'utf8');
    const ids=[...doc.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [id,number] of Object.entries({pass:75,first:50,second:25,neither:25})) assert.ok(doc.includes('id="'+id+'">'+number+'%'));
    assert.match(doc,/id="controls" disabled/);
    assert.match(doc,/type="range" min="0" max="180" step="1" value="90"/);
    assert.ok(doc.includes('book=quantum-mechanics-theoretical-minimum&amp;lang='+(file==='zh.html'?'zh':'en')));
    assert.ok(doc.includes('https://lachlan.lazying.art/Bunko/?book=physics-quantum-mechanics'));
    assert.ok(doc.includes('https://apps.apple.com/app/id6815137919'));
    assert.ok(doc.includes('https://play.google.com/store/apps/details?id=art.lazying.bunko'));
    assert.match(doc,/paid download|购买/);
    assert.match(doc,/No endorsement|未经讲者/);
    assert.doesNotMatch(doc,/<iframe|<form|<script[^>]+https:/);
  });
}
