import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {readings,meter} from '../spin/polarizers.mjs';
import {editions} from '../spin/light-copy.mjs';

const get = path => readFileSync(new URL('../' + path,import.meta.url),'utf8');
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-13, a + ' vs ' + b);
test('Project a vertical field onto an intermediate axis, then onto a horizontal axis',()=>{
  for(let angle=0;angle<=90;angle++) {
    const phase = angle*Math.PI/180;
    const length = Math.cos(phase);
    const x = length*Math.sin(phase), y = length*Math.cos(phase);
    const {middle,end} = readings(angle,true);
    near(middle,x*x+y*y);
    near(end,x*x);
    near(end,readings(90-angle,true).end);
    assert.ok(middle<=1 && middle>=end && end>=0 && end<=0.25);
    assert.deepEqual(readings(angle,false),{middle:1,end:0});
  }
});
test('Only the two marked angles give 18.75%, and only 45° gives 25%',()=>{
  const list = Array.from({length:91},(_,i)=>i);
  const find = text => list.filter(d=>meter(readings(d,true).end)===text);
  assert.deepEqual(find('0%'),[0,90]);
  assert.deepEqual(find('18.75%'),[30,60]);
  assert.deepEqual(find('25%'),[45]);
  near(readings(30,true).middle,.75);
  near(readings(60,true).middle,.25);
  near(.5*readings(45,true).end,.125);
  for (const bad of [NaN,Infinity,-1,90.01,null,false,'45',undefined]) assert.throws(()=>readings(bad,true), RangeError);
  for (const bad of [null,1,undefined,'false']) assert.throws(()=>readings(45,bad), TypeError);
});
test('All translations stay in sync with the generator and diagram',()=>{
  execFileSync(process.execPath,['tools/build-light.mjs','--check'],{cwd:new URL('../',import.meta.url)});
  assert.deepEqual(editions.map(e=>e.locale),['en','zh-Hant','zh-Hans']);
});
for(const e of editions) test(e.locale+' offers the free experiment, lecture and notes first',()=>{
  const page = get('spin/'+e.file);
  assert.ok(page.includes('lang="'+e.locale+'"'));
  const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for (const [,id] of page.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) assert.ok(ids.includes(id));
  assert.ok(page.includes('id="panel" hidden'));
  assert.ok(page.includes('id="final">0%</span>'));
  assert.ok(page.includes('18.75%'));
  assert.ok(page.includes('From Electromagnetic Waves to a Polarizer'));
  for (const url of ['https://www.youtube.com/watch?v=LBFBQr_xKEM&amp;t=3861s','https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/84.36.html','https://lachlan.lazying.art/Bunko/?book=physics-quantum-mechanics-stanford']) {
    assert.ok(page.indexOf(url)>0 && page.indexOf(url)<page.indexOf('class="stores"'));
  }
  assert.ok(page.includes('https://apps.apple.com/app/id6815137919'));
  assert.ok(page.includes('https://play.google.com/store/apps/details?id=art.lazying.bunko'));
  assert.ok(page.includes(e.app) && page.includes(e.play));
  assert.match(page,/AI-assisted|AI 協助|AI 协助/);
  assert.match(page,/do not endorse|未獲講者|未获讲者/);
  assert.doesNotMatch(page,/<iframe|<form|<script[^>]+https:|undefined/);
  assert.ok(get('discovery-sitemap.xml').includes('/spin/'+e.file+'</loc>'));
  assert.ok(get('try/'+e.file.replace('light-','').replace('light','index')).includes('/spin/'+e.file));
});
