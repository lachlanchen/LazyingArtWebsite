import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paint, printStroke} from '../night-market/counter.mjs';

const read = f => readFileSync(new URL('../night-market/'+f,import.meta.url),'utf8');

function recording() {
  const ops=[];
  const draw=kind=>function(...v){ops.push([kind,this.globalCompositeOperation,this.fillStyle,this.lineWidth,...v])};
  return {ops,save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},arc(){},
    measureText: t=>({width:91*t.length}), fill:draw('fill'), stroke:draw('stroke'),
    clearRect:draw('clear'),fillText:draw('text')};
}

test('Garlic removes a narrow stripe of ink even when the finger only taps',()=>{
  for(const points of [[[2,4]],[[19,3],[19,91]]]) {
    const c=recording();
    printStroke(c,'garlic',points);
    assert.equal(c.ops.length,1);
    assert.equal(c.ops[0][1],'destination-out');
    assert.equal(c.ops[0][3],90);
    const pens=['stick','chilli'].map(tool=>{
      printStroke(c,tool,points);
      const op=c.ops.at(-1);
      assert.equal(op[1],'source-over');
      return op[2];
    });
    assert.notEqual(...pens);
  }
});

test('All six lines fit on the writing layer. Clearing cannot erase printed decorations',()=>{
  const c=recording();
  for(let row=0; row<6; row++){
    const text='大蒜'.repeat(20);
    paint(c,{tool:'words',text,row});
    assert.deepEqual(c.ops.at(-1).slice(-4),[text,136,85+168*row,875]);
    assert.ok(parseInt(c.font.split(' ')[1])>=20);
  }
  paint(c,{tool:'clear'});
  assert.deepEqual(c.ops.at(-1).slice(-4),[0,0,1080,1008]);
});

test('Credits the public prompt and uses local export without sending or storing drawings',()=>{
  const h=read('index.html'),js=read('service.mjs')+read('counter.mjs');
  assert.match(h,/threads\.com\/@latticelan\/post\/DhkCaxQk9NY/);
  assert.match(h,/default-src 'none'/);
  assert.match(h,/form-action 'none'/);
  assert.equal([...h.matchAll(/<option>/g)].length,6);
  assert.ok(h.includes('download="night-market.png"'));
  assert.ok(h.includes('aria-label="寫在單子上的文字"'));
  assert.ok(js.includes("ticket.toDataURL('image/png')"));
  assert.doesNotMatch(js,/localStorage|sessionStorage|indexedDB|sendBeacon|fetch\(|XMLHttpRequest|innerHTML/);
});

test('Both club editions lead to the sketchpad and keep the drawing open on outward navigation',()=>{
  for(const page of ['index.html','zh.html']) {
    const club=read('../try/'+page);
    assert.ok(club.includes('href="/night-market/"'));
    assert.ok(club.includes('id="aimemo"'));
  }
  assert.ok(read('../discovery-sitemap.xml').includes('<loc>https://lazying.art/night-market/</loc>'));
  assert.ok(read('index.html').includes('href="/try/zh.html#aimemo" target="_blank" rel="noreferrer"'));
});
