import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { cueAt, bind, bars, seconds } from '../first-pulse/beat.mjs';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');

test('Em and Am alternate over four bars after one count-in', () => {
  assert.deepEqual(bars, ['Em','Am','Em','Am']);
  assert.equal(seconds,20);
  for (let i=0; i<20; i++) {
    for (const offset of [0,0.001,399,999.99]) {
      const state = cueAt(i*1000 + offset);
      const chord = i<8 || (i>=12 && i<16) ? 'Em' : 'Am';
      const early = [7,11,15].includes(i);
      assert.equal(state.beat,1+i%4);
      assert.equal(state.bar,Math.floor(i/4));
      assert.equal(state.chord,chord);
      assert.equal(state.shape,early ? (chord==='Em' ? 'Am':'Em') : chord);
      assert.equal(state.phase,i<4?'count':early?'move':'play');
    }
  }
  for (const i of [20000,20001,1e9]) {
    assert.deepEqual(cueAt(i),{phase:'done',chord:'Am',shape:'Am',bar:4,beat:0});
  }
  for (const value of [-1, NaN, Infinity, '1000',null]) assert.throws(()=>cueAt(value));
});

function fixture() {
  const stub = (dataset={}) => ({
    attrs:{}, dataset, handlers:{},
    addEventListener(name, fn) { this.handlers[name]=fn; },
    setAttribute(n,v) { this.attrs[n]=v; },
    removeAttribute(n) { delete this.attrs[n]; }
  });
  const view=stub(), dots=[0,1,2,3].map(()=>stub());
  view.defaultView=stub();
  const elements={
    '#current':stub(), '#label':stub({now:'Now',prepare:'Ready'}),
    '#start':stub({start:'start',again:'again',stop:'stop'}),
    '#change':stub({am:'Am',em:'Em'}),
    '#cue':stub({idle:'idle',count:'count',done:'done',bar:'{n}/4',move:'move'}),
    '.controls':stub()
  };
  const board={ownerDocument:view,dataset:{chord:'Em'},querySelector:k=>elements[k],querySelectorAll:()=>dots};
  let frame,ms=13.25;
  bind(board, fn=>{frame=fn;return 0;},id=>{assert.equal(id,0);frame=null;},()=>ms);
  const step=elapsed=>{ms=13.25+elapsed;frame();};
  const click=id=>elements['#'+id].handlers.click();
  return {step,view,dots,board,elements,click,live:()=>!!frame};
}

test('manual change, clock jumps, advance cue, stop and restart share a single board',()=>{
  const {click,elements:e,board,step,dots,live}=fixture();
  assert.equal(e['.controls'].hidden,false);
  click('change');assert.equal(board.dataset.chord,'Am');
  click('start');assert.equal(board.dataset.chord,'Em');
  assert.equal(e['#label'].textContent,'Ready');
  assert.equal(e['#change'].disabled,true);
  click('change');assert.equal(board.dataset.chord,'Em');
  step(6999);assert.equal(e['#cue'].textContent,'1/4 · Em');
  step(7000);assert.equal(e['#cue'].textContent,'move Am');
  assert.equal(dots[3].attrs['aria-current'],'step');
  assert.equal(board.dataset.chord,'Am');
  step(8000);assert.equal(e['#label'].textContent,'Now');
  assert.equal(dots[0].attrs['aria-current'],'step');
  step(15500);assert.equal(e['#cue'].textContent,'move Am');
  step(22990);assert.equal(e['#start'].textContent,'again');
  assert.equal(live(),false);
  assert.ok(dots.every(x=>!x.attrs['aria-current']));
  assert.equal(e['#change'].disabled,false);
  click('start');step(30000);click('start');assert.equal(live(),false);
  assert.equal(e['#label'].textContent,'Now');
  click('change');assert.equal(board.dataset.chord,'Em');
});

test('no invisible playback when the tab is hidden or the page leaves',()=>{
  const {view,live,click}=fixture();
  click('start');view.hidden=false;view.handlers.visibilitychange();assert.equal(live(),true);
  view.hidden=true;view.handlers.visibilitychange();assert.equal(live(),false);
  view.hidden=false;view.handlers.visibilitychange();assert.equal(live(),false);
  click('start');view.defaultView.handlers.pagehide();assert.equal(live(),false);
});

test('open strings, finger numbers and horizontal shift match both shapes',()=>{
  const page=read('first-pulse/index.html'),css=read('first-pulse/pulse.css');
  assert.match(page,/E A D G B e/);
  assert.match(page,/Em<\/b><code>0 2 2 0 0 0/);
  assert.match(page,/Am<\/b><code>× 0 2 2 1 0/);
  assert.match(page,/class="index"><circle cx="256" cy="80"/);
  assert.match(page,/cx="100" cy="132"[^<]*<text [^>]*>2<\/text>/);
  assert.match(page,/cx="152" cy="132"[^<]*<text [^>]*>3<\/text>/);
  assert.ok(css.includes('[data-chord=Am] #neck .pair { transform:translateX(52px)'));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
});

test('three complete public routes lead to the real exercise and the correct paid editions',()=>{
  execFileSync(process.execPath, ['tools/build-first-pulse.mjs','--check'],{cwd:root});
  for (const [lang,name,mac,android] of [['en','','US$2.99','US$2.99'],['zh-Hant','zh.html','HK$22 · NT$90','HK$23 · NT$100'],['zh-Hans','hans.html','SG · S$3.98','SG · S$3.99']]) {
    const page=read('first-pulse/'+(name||'index.html'));
    const canonical='https://lazying.art/first-pulse/'+name;
    assert.ok(page.includes('<html lang="'+lang+'">'));
    assert.ok(page.includes('<link rel="canonical" href="'+canonical+'">'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+canonical+'</loc>'));
    assert.ok(page.includes('https://musia.lazying.art/?song=first-pulse'));
    assert.ok(page.includes('id6816265930?mt=12'));
    assert.ok(page.includes('play.google.com/store/apps/details?id=art.lazying.musia'));
    assert.ok(page.includes('Mac App Store ↗</b><span>'+mac+'</span>'));
    assert.ok(page.includes('Google Play ↗</b><span>'+android+'</span>'));
    assert.doesNotMatch(page,/<audio|<video|autoplay|<form/);
    assert.doesNotMatch(read('first-pulse/beat.mjs'),/getUserMedia|location|fetch\(|localStorage|setInterval/);
    for (const [tag] of page.matchAll(/<a [^>]+>/g)) {
      if (/href="#(bass|apps)"/.test(tag)) assert.doesNotMatch(tag, /target=/);
      else assert.ok(tag.includes('target="_blank" rel="noopener noreferrer"'));
    }
  }
  assert.ok(read('products/index.html').includes('href="../first-pulse/"'));
  assert.ok(read('index.html').includes('href="first-pulse/"'));
});

test('Mac phrase loop straddles one change and uses the actual practice screen', () => {
  const start = 6000, end = 10000;
  assert.deepEqual(Array.from({length:(end-start)/1000},(_,i)=>{
    const cue=cueAt(start+i*1000);
    return [cue.chord,cue.beat];
  }), [['Em',3],['Em',4],['Am',1],['Am',2]]);
  const image=readFileSync(new URL('first-pulse/musia-mac.png',root));
  assert.deepEqual([image.readUint32BE(16),image.readUint32BE(20)],[1280,800]);
  for(const path of ['index.html','zh.html','hans.html']){
    const page=read('first-pulse/'+path);
    const section=page.slice(page.indexOf('<section class="buy"'),page.indexOf('<footer>'));
    assert.match(section,/id="loop"/);
    assert.match(section,/0:06.*0:10/);
    assert.match(section,/Set A.*Set B/);
    assert.match(section,/href="musia-mac.png".*target="_blank"/);
    assert.match(section,/<img src="musia-mac.png".*loading="lazy" alt="[^"]*0:06[^"]*"/);
    assert.match(section,/Em.+Am/);
  }
});
