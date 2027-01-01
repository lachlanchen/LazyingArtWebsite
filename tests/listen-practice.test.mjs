import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const file = p => readFileSync(new URL('../'+p,import.meta.url));
const read = p => file(p).toString();
const js=read('listen/ear.js');
const frames=[['en','','en','US$0.99','US$0.99'],['zh-Hant','zh.html','yue','HK$8 · NT$30','HK$8 · NT$34'],['zh-Hans','hans.html','zh','US$0.99 · S$0.98','US$0.99 · S$1.48']];
const topics = ['handf','landr','english','chinese','cantonese','korean','japanese','arabic'];
const hashes = {
 'en-light':'e00bbf8e500aa03668555b5b5376a718f460884c4ef15db2c279a0be669c6291',
 'en-night':'6af276a9e81902e2028031aef7a2b37fec1be1a3ba82a89b35a2b608df8d22d3',
 'zh-lan':'cabec7da1c7e895078d4e9399d96dd773f57a1947fa3a25dca118d99a4c4c474',
 'zh-nan':'ec76c0e40cca63591ab04878b5434e6e24a86deb2213ab698f71cf325f2334e9',
 'yue-lei':'8a6fd5cdb2c8856cc12052c1af9928582c8e921cab364169b1e3310207b7c3a6',
 'yue-nei':'727d73baa4d0e3b2c65f0ec4b91e487aa9b20aec32ddfaae58a7f4191fdb4a9b'
};
for (const [lang,slug,starts,apple,play] of frames) {
 const path=slug||'index.html';
 const html=read('listen/'+path);
 test(lang+' first screen and profile route serve a playable pair in the right locale',()=>{
   assert.ok(html.includes('<html lang="'+lang+'"'));
   assert.ok(html.includes('data-start="'+starts+'"'));
   assert.ok(html.includes('rel="canonical" href="https://lazying.art/listen/'+slug+'"'));
   assert.ok(read('discovery-sitemap.xml').includes('<loc>https://lazying.art/listen/'+slug+'</loc>'));
   const club=read('try/'+path);
   assert.ok(club.includes('<a href="/listen/'+slug+'"><img src="/listen/ln.png"'));
   assert.ok(club.includes('href="/listen/'+slug+'#other"'));
   assert.equal((club.split('id="shelf-label">')[1].split('<div class="paper">')[0].match(/<a /g)||[]).length,4);
   for (const [l,route] of frames) assert.ok(html.includes('hreflang="'+l+'" href="https://lazying.art/listen/'+route+'"'));
   for (const m of html.matchAll(/<img[^>]+src="([^"]+)"/g))assert.ok(file(m[1].startsWith('/')?m[1].slice(1):'listen/'+m[1]).length>0);
   assert.ok(html.includes('<noscript>'));
   assert.deepEqual([...html.matchAll(/href="words\/(.*?)\.mp3"/g)].map(m=>m[1]),Object.keys(hashes));
   assert.doesNotMatch(html,/<(?:iframe|form|input|object)\b|\bautoplay\b|utm_|\$250|fit-check|lecture-pack|#services/);
 });
 test(lang+' offers the correct L & N editions and distinct ClearPair courses',()=>{
   assert.equal((html.match(/https:\/\/apps.apple.com\/app\/id\d+/g)||[]).length,2);
   assert.equal((html.match(/https:\/\/play.google.com\/store\/apps\/details/g)||[]).length,10);
   for(const id of ['6808872450','6819458905']) {
     assert.ok(html.split('apps.apple.com/app/id'+id+'"')[1].split('</a>')[0].includes(apple));
   }
   assert.ok(html.includes('art.lazying.landn.pro"><span>L &amp; N Pro</span><small>Google Play</small><small>'+play+'</small>'));
   assert.match(html,/id=art\.lazying\.landn">Android[^<]*(free|Free|免費|免费)/);
   for(const id of topics) assert.equal(html.split('id=art.lazying.clearpair.'+id+'"').length,2);
   assert.ok(html.split('id="other"')[1].includes(play));
   assert.match(html,/2027-01-01/);
   assert.match(html,/合成語音|合成语音|Synthetic voice/);
 });
}
test('word samples preserve the published L & N audio exactly and need no recorder or analytics',()=>{
 for(const [id,sum] of Object.entries(hashes)){
   assert.equal(createHash('sha256').update(file('listen/words/'+id+'.mp3')).digest('hex'),sum);
   assert.ok(js.includes("'"+id+"'"));
 }
 assert.doesNotMatch(js,/navigator|localStorage|sessionStorage|cookie|fetch\(|new XMLHttpRequest|https?:|getUserMedia|innerHTML/);
});

function game(key, withCompare=true, hash="", recap=false){
 const events={};
 const el = () => ({
   dataset:{}, hidden:false, classList:new Set(),
   addEventListener(k,v){this[k]=v;},removeAttribute(k){delete this[k];},setAttribute(k,v){this[k]=v;},focus(){},
   querySelector(k){return this[k]||={};}, querySelectorAll(){return this.nodes;}
 });
 const ids=Object.fromEntries(['playground','intro','sound','next','hear','result','track','action','answers','pairs'].map(n=>[n,el()]));
 if(withCompare) ids['compare-cue']=el();
 ids.playground.dataset={start:'en',error:'error',score:'score',compare:'compare',hearWord:'Hear',listening:'Playing',replay:'Replay'};
 ids.answers.nodes=[el(),el()];
 for (const a of ids.answers.nodes) a.classList.remove=a.classList.delete.bind(a.classList);
 ids.pairs.nodes=['en','zh','yue'].map(pair=>Object.assign(el(),{dataset:{pair}}));
 ids.sound.pause=()=>{};
 ids.sound.play=()=>Promise.resolve();
 if(recap) {
   for(const n of ['recap','played','picked','stretch','round-link','copy-result']) ids[n]=el();
   ids.playground.dataset.five='five';
   ids.playground.dataset.three='three';
 }
 const location={hash};
 runInNewContext(js,{Math:{floor: Math.floor,random:()=>key},document:{getElementById:id=>ids[id],documentElement:{lang:'en'},querySelectorAll:()=>[]},window:{addEventListener:(k,v)=>events[k]=v},history:{replaceState:()=>{}},location});
 return {...ids,events,location};
}
for (const [side,noise] of [[0,.28],[1,.83]]) {
 test('only heard clips score once, with fresh rounds for target '+side,()=>{
   const v=game(noise);
   for(let n=1;n<=3;n++){
     assert.equal(v.track.textContent,n+' / 3');
     v.hear.click();
     const expected=n===2?1-side:side;
     assert.equal(v.sound.src,'words/en-'+(expected?'night':'light')+'.mp3');
     v.answers.nodes[expected].click();
     assert.equal(v.next.hidden,true);
     v.sound.onended();
     v.answers.nodes[n===1?1-expected:expected].click();
     const msg=v.result.textContent;
     v.answers.nodes[expected].click();
     v.hear.click();v.sound.onended();
     assert.equal(v.result.textContent,msg);
     assert.ok(v.answers.nodes[expected].classList.has('key'));
     if(n===3)assert.match(msg,/score 2\/3$/);
     v.next.click();
     assert.ok(v.answers.nodes.every(b=>b.disabled));
   }
   assert.equal(v.track.textContent,'1 / 3');
 });
 test('failed playback, obsolete finishes and interrupted selection cannot enable answers for target '+side,()=>{
   const v=game(noise);
   v.hear.click();
   const old=v.sound.onended;
   v.sound.onerror();old();
   assert.ok(v.answers.nodes.every(b=>b.disabled));
   assert.equal(v.result.textContent,'error');
   v.hear.click();
   const changed=v.sound.onended;
   v.pairs.nodes[1].click();changed();
   assert.ok(v.answers.nodes.every(b=>b.disabled));
   v.hear.click();
   assert.equal(v.sound.src,'words/zh-'+(side?'nan':'lan')+'.mp3');
   v.events.pagehide();
   assert.ok(v.answers.nodes.every(b=>b.disabled));
   v.location.hash='#yue';v.events.hashchange();v.hear.click();
   assert.equal(v.sound.src,'words/yue-'+(side?'nei':'lei')+'.mp3');
   v.sound.onended();
   assert.ok(v.answers.nodes.every(b=>!b.disabled));
 });
}

test('mainland prices apply only to verified App Store downloads in Simplified Chinese',()=>{
  for(const slug of ['hans','odd-hans','sky-hans']){
    const html=read('listen/'+slug+'.html');
    const priced=[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .filter(([,url,label]) => label.includes('¥'));
    const ids=slug==='hans'?['6808872450','6819458905']:['6808872450'];
    assert.deepEqual(priced.map(m=>m[1]),ids.map(id=>'https://apps.apple.com/app/id'+id));
    for (const [,,label] of priced) {
      assert.ok(label.includes('中国大陆 ¥8') && label.includes('US$0.99'));
    }
  }
});

for(const [lang,page] of frames) {
  test(lang+' gives both answer buttons an audible purpose after scoring',()=>{
    const html=read('listen/'+(page||'index.html'));
    assert.match(html,/data-hear-word="[^"]+"/);
    assert.match(html,/data-compare="[^"]+"/);
    assert.ok(html.includes('id="compare-cue" hidden'));
  });
}

for(const [i,pair] of [['en-light','en-night'],['zh-lan','zh-nan'],['yue-lei','yue-nei']].entries()){
  test(pair[0]+' can alternate, replay a missed question and recover from preview errors without changing the score',()=>{
    const f=game(.81), cue=f['compare-cue'];
    f.pairs.nodes[i].click();
    const [left,right]=f.answers.nodes;
    assert.ok(cue.hidden);
    f.hear.click();f.sound.onended();left.click();
    assert.ok(!cue.hidden && !left.disabled && !right.disabled);
    assert.equal(cue.textContent,'compare');
    assert.match(left['aria-label'],/^Hear /);
    const answer=f.result.textContent;
    left.click();
    assert.equal(f.sound.src,'words/'+pair[0]+'.mp3');
    assert.equal(left['data-playing'],'');
    const stale=f.sound.onended, err=f.sound.onerror;
    right.click();
    stale();err();
    assert.equal(f.sound.src,'words/'+pair[1]+'.mp3');
    assert.equal(left['data-playing'],undefined);
    assert.equal(right['data-playing'],'');
    f.sound.onerror();
    assert.equal(right['data-playing'],undefined);
    assert.equal(cue.textContent,'error');
    left.click(); f.sound.onended();
    assert.equal(cue.textContent,'compare');
    f.hear.click();
    assert.equal(f.sound.src,'words/'+pair[1]+'.mp3');
    f.sound.onended();
    assert.equal(f.result.textContent,answer);
    assert.ok(right.classList.has('key'));
    left.click(); const lost=f.sound.onerror;
    f.next.click(); lost();
    assert.ok(cue.hidden && left.disabled && right.disabled);
    assert.equal(left['aria-label'],undefined);
    assert.equal(left['data-playing'],undefined);
    assert.equal(left['data-audio'],undefined);
    for(let j=0;j<2;j++){
      f.hear.click(); f.sound.onended(); (j===0?left:right).click();
      left.click(); right.click(); f.sound.onended();
      if(!j)f.next.click();
    }
    assert.match(f.result.textContent,/score 2\/3$/);
    left.click(); const old=f.sound.onended;
    f.events.pagehide(); old();
    assert.equal(left['data-playing'],undefined);
    assert.equal(cue.textContent,'compare');
    right.click();const outdated=f.sound.onerror;
    f.pairs.nodes[(i+1)%3].click();outdated();
    assert.ok(cue.hidden && left.disabled && right.disabled);
    assert.equal(f.track.textContent,'1 / 3');
  });
}
test('cached markup with no comparison field still runs the three original questions',()=>{
 const f=game(.10,false);
 for(let j=1;j<=3;j++){
  f.hear.click();f.sound.onended();f.answers.nodes[j===3?1:0].click();
  assert.ok(f.answers.nodes.every(b=>b.disabled));
  if(j===3)assert.match(f.result.textContent,/score 3\/3$/);
  f.next.click();
 }
});

const contrasts = {
  en:[['en-light','light'],['en-night','night']],
  zh:[['zh-lan','藍'],['zh-nan','南']],
  yue:[['yue-lei','理'],['yue-nei','你']]
};
const orders = ['001','010','011','100','101','110'];
function exercise(v,pair,order,picks) {
  const labels = seq => [...seq].map(n=>contrasts[pair][n][1]).join(' · ');
  let score=0;
  assert.equal(new Set(order).size,2);
  for(let i=0;i<3;i++) {
    assert.ok(v.recap.hidden);
    v.hear.click();
    const path = 'words/'+contrasts[pair][order[i]][0]+'.mp3';
    assert.equal(v.sound.src,path);
    if(!i){
      v.events.pagehide();
      v.hear.click();
      assert.equal(v.sound.src,path);
    }
    v.sound.onended();
    v.answers.nodes[picks[i]].click();
    if(picks[i]===order[i])score++;
    v.answers.nodes[1-Number(picks[i])].click();
    v.sound.onended();
    if(i<2)v.next.click();
  }
  assert.ok(!v.recap.hidden);
  assert.ok(v.result.textContent.endsWith('score '+score+'/3'));
  assert.equal(v.stretch.textContent,score===3?'five':'three');
  assert.equal(v.played.textContent,labels(order));
  assert.equal(v.picked.textContent,labels(picks));
  assert.equal(v.played.lang,pair);
  assert.equal(v['round-link'].hash,pair+'-'+(orders.indexOf(order)+1));
  v.next.click();
  assert.ok(v.recap.hidden && v['round-link'].hidden);
  assert.equal(v.track.textContent,'1 / 3');
}
test('the suggested next exercise follows the listening pair, not the page language',()=>{
  for(const [lang,slug] of frames){
    const html=read('listen/'+(slug||'index.html'));
    const record=html.match(/data-record="([^"]+)"/)?.[1];
    assert.match(record,/你/);
    assert.match(html,/<small class="peek-price">[^<]+<\/small>/);
    for(const pair of ['en','zh','yue']){
      for(const right of [false,true]){
        const v=game(.47,true,'#'+pair+'-2',true);
        v.playground.dataset.record=record;
        for(const [i,pick] of [...orders[1]].entries()){
          v.hear.click();
          v.sound.onended();
          v.answers.nodes[right?Number(pick):1-Number(pick)].click();
          if(i<2)v.next.click();
        }
        assert.equal(v.stretch.textContent,pair==='yue'?record:right?'five':'three',lang+'/'+pair);
        assert.ok(v.result.textContent.endsWith((right?'3':'0')+'/3'));
      }
    }
  }
});
test('all six orders play both sounds without disclosing any earlier choices',()=>{
  for(const [n,order] of orders.entries()) {
    for(let answer=0;answer<8;answer++) {
      const picks = answer.toString(2).padStart(3,'0');
      for(const pair of Object.keys(contrasts)) {
        exercise(game(.47,true,'#'+pair+'-'+(n+1),true),pair,order,picks);
      }
    }
    const v=game((n+.5)/6,true,'#en',true);
    exercise(v,'en',order,order);
    const alternatives=orders.filter(x=>x!==order);
    const other=alternatives[Math.floor((n+.5)/6*alternatives.length)];
    exercise(v,'en',other,other);
  }
});
test('unexpected URL fragments cannot supply answers or select an unregistered round',()=>{
  for(const bad of ['#get','#other','#zz-1','#1','#en-12','#yue-0','#zh-6&score=3','#en-4-5','#zh-x','#constructor']){
    const v=game(0,true,bad,true);
    exercise(v,'en','001','001');
  }
  const v=game(.4,true,'#zh-4',true);
  v.hear.click();
  const finish=v.sound.onended;
  v.location.hash='#zh-6';v.events.hashchange();finish();
  assert.ok(v.answers.nodes.every(btn=>btn.disabled));
  exercise(v,'zh','110','111');
});
test('a share contains just one official address, a language and an order',()=>{
  const share=read('listen/ear-share.mjs');
  assert.match(share,/button.addEventListener\('click'[\s\S]+writeText\(target\)/);
  assert.match(share,/const target = canonical \+ link.hash/);
  assert.doesNotMatch(share,/fetch\(|getUserMedia|location|score\s*=|cookie|readText|localStorage/);
  for(const [,path] of frames) {
    const html=read('listen/'+(path||'index.html'));
    assert.ok(html.includes('id="round-link" href="'+(path||'./')+'" hidden'));
    assert.ok(html.includes('id="recap" hidden'));
    assert.ok(html.includes('data-three=') && html.includes('data-five='));
    assert.match(html,/type="module" src="ear-share.mjs"/);
  }
});

test('the share card shows the three available contrasts without an answer key',()=>{
  const img=file('media/puzzles/three.png');
  assert.equal(img.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(img.readUInt32BE(16),1200);
  assert.equal(img.readUInt32BE(20),630);
  for(const [,path] of frames){
    const html=read('listen/'+(path||'index.html'));
    assert.ok(html.includes('property="og:image" content="https://lazying.art/media/puzzles/three.png"'));
    assert.match(html,/property="og:image:alt" content="[^"]*light.*night.*藍.*南.*理.*你/);
    assert.ok(html.includes('property="og:url" content="https://lazying.art/listen/'+path+'"'));
  }
});
