import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../aimemo-plans/' + file, import.meta.url),'utf8');
const script = read('plans.js');

function calculator(page) {
  const html = read(page);
  const rows = Array.from(html.matchAll(/<tr><th>([^<]*)<\/th><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g),
    match => ({cells: match.slice(1).map(textContent => ({textContent})), classList: {toggle(_,value){this.selected=value;}}}));
  assert.equal(rows.length,4);
  const controls = {'#result':{textContent:''}};
  for (const id of ['days','replies','months']) {
    const input = html.match(new RegExp('<input [^>]*id="'+id+'"[^>]*>'))[0];
    assert.match(input,/type="number"/);
    assert.match(input,/required/);
    const value = attr => Number(input.match(new RegExp(attr+'="([0-9]+)"'))[1]);
    controls['#'+id] = {valueAsNumber:value('value'), get validity(){
      return {valid:this.valueAsNumber>=value('min') && this.valueAsNumber<=value('max') && Number.isInteger(this.valueAsNumber)};
    }};
  }
  assert.ok(html.includes('for="days replies months"'));
  let update;
  const doc = {
    documentElement:{lang:html.match(/<html lang="([^"]+)"/)[1]},
    querySelector: key => controls[key],
    querySelectorAll: key => key==='tbody tr' ? rows : [],
    addEventListener: (e, fn) => { assert.equal(e,'input'); update=fn; },
  };
  runInNewContext(script,{document:doc});
  const get = () => [controls['#result'].textContent,rows.findIndex(r => r.classList.selected)];
  return { initial:get(), set(days,replies,months) {
    controls['#days'].valueAsNumber = days;
    controls['#replies'].valueAsNumber = replies;
    controls['#months'].valueAsNumber = months;
    update();
    return get();
  }};
}

for (const file of ['index.html','zh.html']) {
  const zh = file === 'zh.html';
  test(file+' billing period does not change a monthly quota', () => {
    const {initial,set} = calculator(file);
    assert.equal(initial[1],1);
    assert.ok(initial[0].includes('$7.18'));
    for (const months of [1,9,10,12]) {
      for (const [replies,expected] of [[0,0],[1,0],[30,0],[31,1],[300,1],[301,2],[1200,2],[1201,3],[10000,3]]) {
        const [copy,index] = set(1,replies,months);
        assert.equal(index,expected);
        if (!index) assert.ok(!copy.includes('$'));
      }
    }
  });
  test(file+' annual discount only beats ten or more payments', () => {
    const {set}=calculator(file);
    const cash = cents => '$'+(cents/100).toFixed(2);
    for (const [replies,month,year] of [[31,299,2870],[301,999,9590],[1201,1299,12470]]) {
      for (let n=1;n<=12;n++) {
        const text = set(1,replies,n)[0];
        for (const price of [month,year,month*n,Math.abs(month*n-year)]) assert.ok(text.includes(cash(price)), text);
        const method = zh ? (n>=10?'年繳省下':'月繳省下') : (n>=10?'annually saves':'monthly saves');
        assert.ok(text.includes(method),text);
      }
    }
  });
  test(file+' refuses incomplete, fractional or out of range values', () => {
    const {set} = calculator(file);
    for (const data of [[-1,1,1],[32,1,1],[0,10001,1],[1,-1,1],[20,2,NaN],[20,2,0],[1,1,1.1],[20,2,13],[1,NaN,1],[1,0.1,1],[NaN,1,1]]) {
      const [text,index]=set(...data);
      assert.equal(index,-1);
      assert.match(text,zh?/請輸入整數/:/Enter whole numbers/);
      assert.doesNotMatch(text,/\$/);
    }
  });
}
