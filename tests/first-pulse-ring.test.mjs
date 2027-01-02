import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bindRing, drills, pluck, landing, duration} from '../first-pulse/ring.mjs';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('open C keeps the third and first strings open, with D2 and B1 fretted', () => {
  assert.deepEqual(drills, {G:{midi:55, next:'D', fret:2, finger:2}, e:{midi:64, next:'B', fret:1, finger:1}});
  for (const [key, {next, fret}] of Object.entries(drills)) {
    const strings = 'EADGBe';
    assert.equal(strings.indexOf(key) - strings.indexOf(next), 1);
    assert.equal('x32010'[strings.indexOf(key)], '0');
    assert.equal(Number('x32010'[strings.indexOf(next)]), fret);
  }
});

for (const [key, hz] of [['G',196], ['e',329.63]]) {
  test(key + ' is identical up to contact then either stops cleanly or rings on', () => {
    for (const rate of [32000,44100,48000,96000]) {
      const cut=pluck(key,true,rate), keep=pluck(key,false,rate);
      assert.equal(keep.length,Math.round(rate*duration));
      const same=Math.round(landing*rate);
      assert.deepEqual(cut.subarray(0,same+1), keep.subarray(0,same+1));
      for (const sample of [cut,keep]) {
        assert.ok(sample[0]===0 && sample.at(-1)===0);
        const peak=sample.reduce((n,v)=>Math.max(n,Math.abs(v)),0);
        assert.ok(peak>.24 && peak<.83);
      }
      const tail = Math.floor(rate*.75);
      assert.ok(cut.subarray(tail).every(v=>v===0));
      const held=keep.subarray(tail,tail+rate);
      assert.ok(held.some(v=>Math.abs(v)>.065));
      const cycles = held.reduce((n,v,i)=> n + (i>0 && v>=0 && held[i-1]<0?1:0),0);
      assert.ok(Math.abs(cycles-hz)<=1,cycles);
    }
  });
}

function setup() {
  const el = dataset => ({
    dataset, textContent:'idle',style:{},
    addEventListener(n,fn){ this[n]=fn; },
    setAttribute(n,v){ this[n]=v; },
    removeAttribute(n){ delete this[n]; }
  });
  const [panel,doc,win]=[el({}),el(),el()];
  panel.ownerDocument=doc; doc.defaultView=win;
  panel.classList = {add(){}};
  const tip=el(),num=el(),cursor=el();
  tip.querySelector=()=>num;
  const status = el({g:'G sound', e:'E sound', cut:'short', long:'clear', blocked:'muted'});
  const buttons = ['cut','long'].map(result=>el({result}));
  const selections = ['G','e'].map(string=>el({string}));
  const lessons = ['G','e'].map(lesson=>el({lesson}));
  const mapping = {'[data-string]':selections,'[data-result]':buttons,'[data-lesson]':lessons,'[role=status]':status,'#elapsed':cursor,'#tip':tip};
  panel.querySelector = panel.querySelectorAll = key=>mapping[key];
  const waits=[], active=new Set(), frames=new Set();
  win.requestAnimationFrame=fn=>{frames.add(fn);return fn;};
  win.cancelAnimationFrame=fn=>frames.delete(fn);
  let now=0;
  const tick=t=>{now=t; for (const f of [...frames]){frames.delete(f);f();}};
  class Context {
    state='running';
    sampleRate=44100;
    get currentTime(){return now;}
    resume(){return new Promise((resolve,reject)=>waits.push({resolve,reject}));}
    createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)};}
    createBufferSource(){
      return {
        connect(){},disconnect(){this.gone=true;},
        start(){assert.equal(active.size,0);active.add(this);},
        stop(){active.delete(this);}
      };
    }
  }
  return {panel,doc,win,tip,num,status,selections,lessons,buttons,tick,Context,active,frames,waits};
}

test('one sounding string at a time, including delayed audio and stale callbacks', async()=>{
  const {panel,doc,win,tip,num,status,selections:[g,e],lessons,buttons:[cut,long],tick,Context,active,frames,waits}=setup();
  bindRing(panel, Context);
  assert.equal(waits.length,0);
  assert.equal(tip.transform,'translate(143 132)');
  const a=long.click(),b=cut.click();
  waits[1].resolve();await b;waits[0].resolve();await a;
  assert.equal(active.size,1);
  assert.equal(status.textContent,'G sound');
  tick(.69);assert.equal(panel.dataset.phase,'open');
  tick(.7);assert.equal(status.textContent,'short');
  const old=[...active][0],ended=old.onended;
  e.click();
  assert.equal(num.textContent,1);
  assert.equal(tip.transform,'translate(235 80)');
  assert.ok(lessons[0].hidden && !lessons[1].hidden && old.gone);
  assert.equal(frames.size,0);
  const c=long.click();waits[2].resolve();await c;ended();
  assert.equal(status.textContent,'E sound');
  assert.equal(active.size,1);
  tick(1.47); assert.equal(status.textContent,'clear');
  [...active][0].onended();
  assert.equal(active.size+frames.size,0);
  assert.equal(status.textContent,'clear');
  g.click();
  const h=cut.click();win.pagehide();waits[3].resolve();await h;
  assert.equal(active.size+frames.size,0);
  const i=long.click();waits[4].resolve();await i;
  doc.hidden=true;doc.visibilitychange();
  assert.equal(active.size+frames.size,0);
  assert.equal(status.textContent,'idle');
});

test('the written exercise survives missing or denied audio',async()=>{
  const silent=setup();bindRing(silent.panel,null);
  silent.selections[1].click();
  assert.equal(silent.status.textContent,'muted');
  assert.equal(silent.buttons[0].click,undefined);
  const {panel,Context,buttons,waits,status,active}=setup();
  bindRing(panel,Context);
  const p=buttons[0].click();waits[0].reject(new Error());await p;
  assert.equal(status.textContent,'muted');
  assert.equal(active.size,0);
});

for (const [suffix,base] of [['','index'],['-zh','zh'],['-hans','hans']]) {
  test(base+' lets the reader choose a guitar drill or jump straight to both stores',()=>{
    const home=base==='index'?'./':base+'.html';
    const next='ring'+suffix+'.html';
    for (const detail of [false,true]) {
      const page=read('first-pulse/'+(detail?next:base+'.html'));
      const before=page.split('<main>')[0];
      const bar=before.match(/<nav class="practice-menu" aria-label="[^"]+">([\s\S]+?)<\/nav>/)[1];
      assert.equal((bar.match(/aria-current="page"/g)||[]).length,1);
      const links=[...bar.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
      const duet='duet'+suffix+'.html';
      const ear='one'+suffix+'.html';
      assert.deepEqual(links,detail?[home,ear,home+'#bass',duet,'#apps']:[ear,'#bass',next,duet,'#apps']);
      assert.ok(bar.includes('href="'+ear+'" target="_blank" rel="noopener noreferrer">Em vs E</a>'));
      const lesson=read('first-pulse/'+ear);
      assert.ok(lesson.includes('id="quiz"'));
      assert.equal(lesson.match(/<html lang="([^"]+)"/)[1],page.match(/<html lang="([^"]+)"/)[1]);
      assert.equal((page.match(/id="apps"/g)||[]).length,1);
      if(!detail)assert.equal((page.match(/id="bass"/g)||[]).length,1);
      const buy=page.split('id="apps"')[1].split('</section>')[0];
      assert.match(buy,/apps\.apple\.com\/app\/id6816265930\?mt=12/);
      assert.match(buy,/play\.google\.com\/store\/apps\/details\?id=art\.lazying\.musia/);
    }
  });
  test(base+' has correct practice, language, product and sitemap links',()=>{
    const path='first-pulse/ring'+suffix+'.html';
    const page=read(path);
    assert.ok(read('discovery-sitemap.xml').includes('/'+path+'</loc>'));
    assert.ok(read('first-pulse/'+base+'.html').includes('href="ring'+suffix+'.html"'));
    assert.ok(page.includes('rel="canonical" href="https://lazying.art/'+path+'"'));
    for (const ext of ['','-zh','-hans']) assert.ok(page.includes('href="ring'+ext+'.html"'));
    assert.match(page,/x32010/);
    assert.match(page,/Set A.*0:06.*Set B.*0:10|0:06.*Set A.*0:10.*Set B/);
    assert.match(page,/apps.apple.com\/app\/id6816265930\?mt=12/);
    assert.match(page,/play.google.com\/store\/apps\/details\?id=art.lazying.musia/);
    assert.ok(page.includes('src="musia-mac.png"'));
    assert.doesNotMatch(page+read('first-pulse/ring.mjs'),/getUserMedia|location\.|fetch\(|localStorage|setInterval/);
    for (const [tag] of page.matchAll(/<a [^>]+>/g)) {
      if (tag.includes('href="#apps"')) assert.doesNotMatch(tag, /target=/);
      else assert.ok(tag.includes('target="_blank" rel="noopener noreferrer"'));
    }
  });
}
