import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {lanes,rounds,warmup,speeds,max,timeline,practice,frame,knock} from '../first-pulse/duet.mjs';

const root = new URL('../',import.meta.url);
const read = name => readFileSync(new URL(name,root),'utf8');

test('The next joint downbeat is six divisions away',()=>{
  assert.deepEqual(lanes,{bun:[0,3],tea:[0,2,4]});
  assert.equal(rounds,4);
  assert.equal(warmup,2);
  assert.equal(max,20);
  assert.deepEqual(speeds,[2400,2000,1600]);
  for (const ms of [NaN,-1,0,1,1000,Infinity,'2000']) assert.throws(()=>practice(ms),RangeError);
});
for(const ms of speeds) {
  const cues=timeline(ms);
  test('The two actual tap rates, visual steps and audio marks agree at '+ms+' ms',()=>{
    assert.equal(cues.length,30);
    assert.equal(frame(-2*ms-.01,ms).phase,'ready');
    for(const hand of ['bun','tea']){
      const points=cues.filter(y=>y.key===hand);
      const interval=ms/(hand==='bun'?2:3);
      points.forEach((v,i)=>assert.ok(Math.abs(v.time+2*ms-i*interval)<1e-8));
    }
    for(let i=-2;i<4;i++){
      for(let j=0;j<6;j++){
        const at=(i+j/6)*ms;
        for(const delta of [0,.1,ms/6-.01]){
          const cur=frame(at+delta,ms);
          assert.equal(cur.step,j);
          assert.equal(cur.phase,i<0?'watch':'go');
          assert.equal(cur.r,i);
        }
      }
    }
    assert.equal(frame(4*ms,ms).phase,'done');
  });
  test('Exact and staggered hands can score 20 at '+ms+' ms',()=>{
    for(const offset of [0,-80,70,Math.round(ms/15),-Math.round(ms/15)]) {
      const p=practice(ms);
      for(const {key,time,r} of cues) {
        assert.equal(p.tap(key,time+(key==='bun'?offset:-offset)),r<0?'outside':'hit');
      }
      assert.deepEqual(p.result(),{bun:8,tea:12,extra:0,score:20});
    }
  });
  test('One hand, drumming, early joins, edges and invalid input at '+ms+' ms',()=>{
    const p=practice(ms);
    for(const t of [-Infinity,NaN,Infinity,undefined,ms*4,-p.tolerance-1])assert.equal(p.tap('bun',t),'outside');
    for(const k of ['all','__proto__','constructor','left'])assert.equal(p.tap(k,0),'outside');
    assert.equal(p.tap('tea',0),'hit');
    assert.equal(p.tap('tea',1),'extra');
    assert.equal(p.tap('tea',p.tolerance+1),'extra');
    assert.deepEqual(p.result(),{bun:0,tea:1,extra:2,score:0});
    assert.equal(p.tap('bun',0),'hit');
    assert.equal(p.tap('tea',ms/3),'hit');
    assert.deepEqual(p.result(),{bun:1,tea:2,extra:2,score:1});
    const sloppy=practice(ms), single=practice(ms);
    for(let i=0;i<ms*4;i+=10)for(const key of Object.keys(lanes))sloppy.tap(key,i);
    assert.equal(sloppy.result().score,0);
    cues.filter(x=>x.key==='tea').forEach(x=>single.tap('tea',x.time));
    assert.deepEqual(single.result(),{bun:0,tea:12,extra:0,score:12});
  });
}

test('The tap and the clink differ and the combined downbeat stays under full scale',()=>{
  for(const rate of [22050,32000,44100,48000,96000]){
    const a=knock('bun',rate),b=knock('tea',rate);
    assert.equal(a.length,b.length);
    assert.equal(a.length,Math.ceil(rate*.084));
    assert.notDeepEqual(a,b);
    for(const x of [a,b]){
      assert.ok(x[0]===0&&x.at(-1)===0);
      assert.ok(x.some(v=>v>.1));
    }
    assert.ok(a.every((v,i)=>Math.abs(v+b[i])<.91));
  }
});

test('Static pages match all three editions with working direct store options',()=>{
  execFileSync(process.execPath,['tools/build-duet.mjs','--check'],{cwd:root});
  const main=read('first-pulse/duet.mjs');
  assert.doesNotMatch(main,/fetch\(|sendBeacon|localStorage|sessionStorage|location\.|getUserMedia|setInterval/);
  const preview = readFileSync(new URL('first-pulse/duet-preview.png',root));
  assert.deepEqual([preview.readUInt32BE(16),preview.readUInt32BE(20)],[1200,630]);
  for(const tag of ['','-zh','-hans']) {
    const name='first-pulse/duet'+tag+'.html';
    const page=read(name);
    assert.match(page,/<noscript>/);
    assert.ok(page.includes('href="https://lazying.art/'+name+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('https://lazying.art/'+name+'</loc>'));
    for (const side of Object.keys(lanes)) {
      assert.equal(page.split('data-lane="'+side+'"').length,2);
      assert.equal(page.split('class="'+side+'"').length,lanes[side].length+1);
      assert.ok(read('first-pulse/duet-'+side+'.svg').includes('viewBox='));
    }
    assert.equal((page.match(/data-step=/g)||[]).length,6);
    assert.equal((page.match(/data-end=/g)||[]).length,1);
    assert.match(page,/apps.apple.com\/app\/id6816265930\?mt=12/);
    assert.match(page,/play.google.com\/store\/apps\/details\?id=art.lazying.musia/);
    assert.doesNotMatch(page,/undefined|\bNaN\b|<form/);
    for(const t of ['','-zh','-hans'])assert.ok(page.includes('href="duet'+t+'.html"'));
    for (const a of page.matchAll(/<a href="(?!#)[^"]+"[^>]*>/g)){
      assert.match(a[0],/target="_blank" rel="noopener noreferrer"/);
    }
  }
});
