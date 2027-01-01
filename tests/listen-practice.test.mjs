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

function game(key){
 const events={};
 const el = () => ({
   dataset:{}, hidden:false, classList:new Set(),
   addEventListener(k,v){this[k]=v;},removeAttribute(k){delete this[k];},setAttribute(k,v){this[k]=v;},focus(){},
   querySelector(k){return this[k]||={};}, querySelectorAll(){return this.nodes;}
 });
 const ids=Object.fromEntries(['playground','intro','sound','next','hear','result','track','action','answers','pairs'].map(n=>[n,el()]));
 ids.playground.dataset={start:'en',error:'error',score:'score'};
 ids.answers.nodes=[el(),el()];
 for (const a of ids.answers.nodes) a.classList.remove=a.classList.delete.bind(a.classList);
 ids.pairs.nodes=['en','zh','yue'].map(pair=>Object.assign(el(),{dataset:{pair}}));
 ids.sound.pause=()=>{};
 ids.sound.play=()=>Promise.resolve();
 const location={hash:''};
 runInNewContext(js,{Math:{random:()=>key},document:{getElementById:id=>ids[id],documentElement:{lang:'en'},querySelectorAll:()=>[]},window:{addEventListener:(k,v)=>events[k]=v},history:{replaceState:()=>{}},location});
 return {...ids,events,location};
}
for (const [side,noise] of [[0,.28],[1,.83]]) {
 test('only heard clips score once, with fresh rounds for target '+side,()=>{
   const v=game(noise);
   for(let n=1;n<=3;n++){
     assert.equal(v.track.textContent,n+' / 3');
     v.hear.click();
     assert.equal(v.sound.src,'words/en-'+(side?'night':'light')+'.mp3');
     v.answers.nodes[side].click();
     assert.equal(v.next.hidden,true);
     v.sound.onended();
     v.answers.nodes[n===1?1-side:side].click();
     const msg=v.result.textContent;
     v.answers.nodes[side].click();
     v.hear.click();v.sound.onended();
     assert.equal(v.result.textContent,msg);
     assert.ok(v.answers.nodes[side].classList.has('key'));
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
