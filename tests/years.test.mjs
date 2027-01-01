import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {bindYears} from '../years/years.mjs';
import {words} from '../tools/years-copy.mjs';
import {stamp,card} from '../tools/year-stamps.mjs';

const root=new URL('..',import.meta.url);
const buffer=s=>readFileSync(new URL(s,root));
const text=s=>buffer(s).toString();
const dates=[
 ['2027-02-03','丙午-丙午','horse','horse'],
 ['2027-02-04','丙午-丁未','horse','goat'],
 ['2027-02-05','丙午-丁未','horse','goat'],
 ['2027-02-06','丁未-丁未','goat','goat'],
 ['2025-02-02','乙巳-甲辰','snake','dragon'],
 ['2025-02-04','乙巳-乙巳','snake','snake']
];

test('two year markers in HKT, reproducible copy and stamp artwork',()=>{
 const from=Date.parse('2027-02-04T09:46:00+08:00');
 const to=Date.parse('2027-02-06T00:00:00+08:00');
 assert.equal((to-from)/60000,38*60+14);
 execFileSync(process.execPath,['tools/build-years.mjs','--check'],{cwd:fileURLToPath(root)});
 assert.deepEqual(words.map(c=>c.lang),['en','zh-Hant','zh-Hans']);
 assert.ok(text('products/index.html').split('id="lazyoracle"')[1].split('</article>')[0].includes('href="../years/"'));
 assert.match(card(),/05 FEB 2027/);
 assert.throws(()=>stamp('unknown'));
 const image=buffer('media/puzzles/years.png');
 assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1200,630]);
});
for(const c of words) test(c.lang+' shows six dated comparisons, sources, no birth form, honest optional web offer',()=>{
 const page=text('years/'+(c.file||'index.html'));
 const url='https://lazying.art/years/'+c.file;
 assert.ok(page.includes('rel="canonical" href="'+url+'"'));
 assert.ok(text('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
 const targets=[...page.matchAll(/\sid="([^"]+)"/g)].map(a=>a[1]);
 assert.equal(targets.length,new Set(targets).size);
 const uses=[...page.matchAll(/(?:aria-controls|href)="(#?[^"]+)"/g)].map(a=>a[1]).filter(s=>s.startsWith('#'));
 for (const hash of uses) assert.ok(targets.includes(hash.slice(1)));
 const frames=[...page.matchAll(/<figure id="shot-(\d)" data-pair="([^"]+)">([\s\S]*?)<\/figure>/g)];
 const list=frames.map(([,i,pair,shape],j)=>{
   assert.equal(Number(i),j);
   const day=shape.match(/datetime="([^"]+)T12:00:00\+08:00"/)[1];
   const glyphs=Array.from(shape.matchAll(/<use href="#(\w+)"/g),m=>m[1]);
   assert.deepEqual(Array.from(shape.matchAll(/<b lang="zh-Hant">([^<]+)<\/b>/g),m=>m[1]),pair.split('-'));
   assert.ok(shape.includes(c.clues[j]));
   return [day,pair,...glyphs];
 });
 assert.deepEqual(list,dates);
 assert.equal((page.match(/www\.hko\.gov\.hk\//g)||[]).length,4);
 assert.match(page,/38[^<]+14/);
 assert.match(page,/9:46/);
 assert.match(page,/4\.99/);
 assert.ok(page.includes('href="https://oracle.lazying.art/"'));
 assert.ok(page.includes(c.limits)&&page.includes(c.trial));
 assert.equal((page.match(/<input/g)||[]).length,1);
 assert.match(page,/<input type="text" readonly hidden/);
 assert.doesNotMatch(page,/<form|<iframe|utm_|type="date"|buy\.stripe\.com|<script[^>]+src="https?:/i);
 assert.doesNotMatch(text('years/years.mjs'),/document\.cookie|XMLHttp|fetch\(|localStorage|sessionStorage|innerHTML|navigator/);
});

function prepared(alter=()=>{}) {
 const node=()=>({dataset:{},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},
  addEventListener(k,f){this[k]=f},focus(){this.called=true},scrollIntoView(){}});
 const id=Object.fromEntries(['answer','title','outcome','switch','decision','again'].map(k=>[k,node()]));
 const choices=words[0].feedback.map(response=>({...node(),dataset:{response}}));
 const frames=dates.map((v,i)=>({id:'shot-'+i,hidden:false}));
 const buttons=frames.map((frame,i)=>({...node(),dataset:{day:String(i)},'aria-controls':frame.id}));
 id.outcome.dataset.heading='Why';
 id.switch.hidden=id.decision.hidden=id.again.hidden=true;
 id.decision.querySelectorAll=()=>choices;
 id.switch.querySelectorAll=()=>buttons;
 alter({frames,choices,buttons,id});
 bindYears({getElementById:k=>id[k],querySelectorAll:()=>frames});
 return {frames,choices,buttons,id};
}
test('all answers, every reshoot, keyboard focus, manual summary close and reset',()=>{
 const {choices,frames,buttons,id}=prepared();
 for (const choice of choices) {
   choice.click();
   assert.equal(id.outcome.textContent,choice.dataset.response);
   assert.ok(id.outcome.called&&id.answer.open);
   assert.deepEqual(frames.filter(f=>!f.hidden),[frames[2]]);
   for(const [i,b] of buttons.entries()){
     b.click();
     assert.deepEqual(frames.filter(f=>!f.hidden),[frames[i]]);
     assert.deepEqual(buttons.filter(x=>x['aria-pressed']==='true'),[b]);
   }
   id.again.click();
   assert.ok(id.title.called&&!id.answer.open);
   assert.equal(id.outcome.textContent,'Why');
   assert.ok(choices.every(x=>x['aria-pressed']==='false'));
   choice.click();
   id.answer.open=false;id.answer.toggle();
   assert.equal(id.outcome.textContent,'Why');
 }
});
test('partial markup preserves the native answer and the date captions',()=>{
  for (const change of [
    x=>x.choices.pop(),x=>x.frames.pop(),x=>x.buttons[0]['aria-controls']='shot-2',x=>x.choices[0].dataset.response=''
  ]){
   const {frames,id}=prepared(change);
   assert.ok(frames.every(x=>!x.hidden));
   assert.ok(id.switch.hidden&&id.again.hidden&&id.decision.hidden);
  }
});
