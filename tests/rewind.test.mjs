import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {frame,scale,radius,coil} from '../rewind/model.mjs';
import {editions} from '../rewind/copy.mjs';

const read = suffix => readFileSync(new URL('../'+suffix,import.meta.url),'utf8');
const close = (a,b,eps=1e-9) => assert.ok(Math.abs(a-b)<=eps, a+' ≠ '+b);

test('same photo, force and energy, with opposite velocities',()=>{
  const a=frame(0,1), b=frame(0,-1);
  assert.equal(coil(a.pixels),coil(b.pixels));
  close(a.x,b.x);
  close(a.force,b.force);
  close(a.velocity,2);
  close(b.velocity,-2);
  close(frame(-.10,1).x,-.20,.002);
  close(frame(-.10,-1).x,.20,.002);
  close(frame(1,1).x,.91,.001);
  close(frame(1,1).velocity,-.83,.003);
  close(frame(.79,1).velocity,0,.02);
});

test('spring, ruler, wheels and conserved energy at every scrubber step',()=>{
  const h=.00001;
  for (const direction of [-1,1]) for(let i=-10;i<=100;i++) {
    const t=i/100;
    const f=frame(t,direction), after=frame(t+h,direction), before=frame(t-h,direction);
    close(.5*f.velocity**2 + 2*f.x**2,2);
    close((after.velocity-before.velocity)/(2*h),f.force);
    close((after.x-before.x)/(2*h),f.velocity);
    close(f.force,-4*f.x);
    close(f.rotation*Math.PI/180*radius,f.pixels);
    close(f.pixels,f.x*scale);
    assert.ok(296+f.pixels>48 && 424+f.pixels<720);
    const path=coil(f.pixels);
    assert.ok(path.startsWith('M34 120H48'));
    assert.equal(path.match(/C/g).length,12);
    assert.equal(path.match(/S/g).length,12);
    close(Number(path.split('H').at(-1)),296+f.pixels,.0051);
  }
});

test('non-physical input is rejected',()=>{
  for(const bad of [null,0,2,true,'1',Infinity,NaN])assert.throws(()=>frame(.25,bad),RangeError);
  for(const bad of [undefined,Infinity,NaN,false,'0',null])assert.throws(()=>frame(bad,1),RangeError);
});

for (const ed of editions) {
  test(ed.lang+' has a fallback lesson, the same book and optional store choices',()=>{
    const doc=read('rewind/'+ed.file);
    const slug=ed.file==='index.html'?'':ed.file;
    const lang=ed.lang==='en'?'en':'zh';
    assert.deepEqual(Object.keys(ed),Object.keys(editions[0]));
    const ids=[...doc.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const id of ['force','energy','old','left','right','transport','timebar','copy','play','again','reverse'])
      assert.ok(ids.includes(id));
    assert.ok(doc.includes('id="fallback">'+ed.noJS));
    assert.ok(doc.includes('class="lab" id="lab" hidden'));
    assert.match(doc,/x\(t\) = sin\(2t\)<br>x\(t\) = −sin\(2t\)/);
    assert.ok(doc.includes('book=classical-mechanics-theoretical-minimum&amp;lang='+lang));
    assert.ok(doc.includes('https://lachlan.lazying.art/Bunko/?book=physics-classical-mechanics'));
    assert.ok(doc.includes('https://apps.apple.com/app/id6815137919'));
    assert.ok(doc.includes('https://play.google.com/store/apps/details?id=art.lazying.bunko'));
    assert.ok(doc.includes(ed.disclosure));
    assert.ok(doc.includes('<html lang="'+ed.lang+'">'));
    assert.ok(doc.includes('rel="canonical" href="https://lazying.art/rewind/'+slug+'"'));
    assert.ok(read('try/'+ed.file).includes('href="/rewind/'+slug+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>https://lazying.art/rewind/'+slug+'</loc>'));
    assert.doesNotMatch(doc,/undefined|<form|<iframe|<script[^>]+https:|\?utm_/);
  });
}
test('manual share uses only the visible, canonical page URL',()=>{
  const source=read('rewind/film.mjs');
  assert.doesNotMatch(source,/fetch\(|localStorage|sendBeacon|XMLHttpRequest|document.cookie/);
  assert.match(source,/clipboard.writeText\(\$\('plain-url'\).href\)/);
  assert.match(source,/prefers-reduced-motion/);
});
