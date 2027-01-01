import test from 'node:test';
import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {entry,measure,example,clock,csv,classes,reopen} from '../tools/ten-math.mjs';
import {en,hant,hans} from '../tools/ten-copy.mjs';
const local=f=>new URL('../'+f,import.meta.url);
const read=f=>readFileSync(local(f),'utf8');
const empty=['','',''];
const ready=(m,s,type='clean')=>[m,s,type];
test('all editions reproduced and linked from the draft exercise',()=>{
  execFileSync(process.execPath,[fileURLToPath(local('tools/build-ten.mjs')),'--check']);
  for(const language of [en,hant,hans]) {
    const html=read('check-the-draft/'+language.file);
    assert.ok(read('discovery-sitemap.xml').includes('/check-the-draft/'+language.file+'</loc>'));
    assert.ok(read('check-the-draft/'+(language.quiz==='./'?'index.html':language.quiz)).includes('href="'+language.file+'"'));
    assert.equal((html.match(/data-pair="/g)||[]).length,10);
    assert.equal((html.match(/<select /g)||[]).length,20);
    assert.equal((html.match(/<input inputmode="numeric"/g)||[]).length,40);
    assert.equal((html.match(/<input id="saved" type="file"/g)||[]).length,1);
    assert.ok(html.includes(language.resume));
    assert.equal((html.match(/<option /g)||[]).length,120);
    assert.ok(html.includes('href="https://aimemo.lazying.art/"'));
    assert.match(html,/US\$2\.99/);
    assert.match(language.pricing,/\b30\b.*\b20\b.*\b40\b.*\b300\b/);
    assert.ok(html.includes(language.pricing));
    assert.doesNotMatch(html,/<(form|frame|iframe|img)\b|<script[^>]+src|\b(fetch|localStorage|sessionStorage|indexedDB|XMLHttpRequest|sendBeacon|WebSocket|innerHTML)\b/);
    assert.equal(language.options.length,classes.length);
  }
});
test('reopen complete, pending and gapped entries without trusting saved time totals',()=>{
  const user=[...example,[empty,empty],[empty,ready('','1','open')]];
  const file=csv(measure(user),false);
  for(const raw of [file,file.trimEnd(),file.replaceAll('\r\n','\n'),'\uFEFF'+file]) {
    const restored=reopen(raw);
    assert.deepEqual(measure(restored),measure(user));
    assert.equal(csv(measure(restored),false),file);
    assert.deepEqual(restored.at(-1),[empty,['0','01','open']]);
  }
  for(let n=1;n<=10;n++){
    const rows=Array.from({length:n},(_,i)=>[ready('599','59',classes[i%5]),ready('0','01')]);
    const raw=csv(measure(rows),false);
    assert.ok(raw.length<2048);
    assert.deepEqual(reopen(raw),rows);
  }
});
test('reject invalid or reordered CSV and keep sample sheets separate',()=>{
  const file=csv(measure(example),false);
  const lines=file.trimEnd().split('\r\n');
  const substituted=[
    ['sheet','personal'],['seconds','minutes'],['personal','example'],['by hand','bot'],
    [',1,',',0,'],[',1,',',11,'],[',1,',',1e0,'],[',1,',',-1,'],
    [',590,',',36000,'],[',590,',',0,'],[',590,',',0590,'],[',590,',',=1+1,'],
    ['wording','<img>'],['wording','WORDING'],['wording','clean,1'],['open,0','open,1'],
    ['corrected,1','corrected,0'],['corrected,1','corrected,'],['AI draft','by hand']
  ];
  for(const [old,next] of substituted) {
    assert.ok(file.includes(old));
    assert.equal(reopen(file.replace(old,next)),null);
  }
  for(const raw of [undefined,null,{},'',lines[0],file+'\n',file+lines[1],file.repeat(3),
                   csv(measure(example),true),file+' '.repeat(2100),[lines[0],lines[2],lines[1]].join('\n')])
    assert.equal(reopen(raw),null);
});
test('duration format rejects clock overflow and unknown states',()=>{
  assert.deepEqual(entry(empty),{state:'blank'});
  for(const [a,b] of [['09','07'],['','59'],['1',''],['599','59']]) {
    assert.deepEqual(entry([a,b,'clean']), {state:'logged',time:Number(a)*60+Number(b),outcome:'clean'});
  }
  for(const [a,b] of [['09','60'],['0000','1'],['600',''],['0','00'],['-2','0'],['','1.1'],['','+3'],['3e1','2'],['0:5',''],['=1','1']]) {
    assert.equal(entry([a,b,'clean']).state,'invalid');
  }
  for(const e of [['','','open'],['3','','unknown'],['1','2','']]) assert.equal(entry(e).state,'partial');
});
test('matched comparison ignores both timings when either needs confirmation',()=>{
  const r=measure(example);
  assert.equal(r.matched,3);
  assert.equal(r.difference,277);
  assert.equal(clock(r.difference),'4:37');
  assert.deepEqual(r.columns,[{logged:4,time:1782,removed:0,facts:1,open:0},{logged:4,time:1505,removed:1,facts:1,open:1}]);
  assert.equal(r.incomplete,0);
  assert.equal(clock(r.columns[1].time),'25:05');
  const rows=csv(r,true).trimEnd().split('\r\n');
  assert.equal(rows.length,9);
  assert.ok(rows.slice(1).every(l=>l.startsWith('example,')));
  assert.equal(rows[7],'example,4,by hand,495,corrected,0');
  assert.equal(rows[8],'example,4,AI draft,234,open,0');
});
test('symmetric time comparison with unequal edits, unstarted and invalid rows',()=>{
  const pair=[ready('1','7','removed'),ready('2','09','wording')];
  const unfinished=[[empty,empty],[ready('3','','clean'),['1','9','']],[['1','78','corrected'],['0','48','=danger']]];
  const r=measure([pair,...unfinished]);
  assert.equal(r.difference,-62);
  assert.equal(r.matched,1);
  assert.equal(r.incomplete,3);
  assert.deepEqual(r.columns.map(c=>[c.removed,c.logged]),[[1,2],[0,1]]);
  assert.ok(!csv(r,false).includes('danger'));
  assert.equal(csv(r,false).trimEnd().split('\r\n').length,4);
  assert.equal(measure([pair.slice().reverse()]).difference,62);
  assert.equal(measure([pair,pair.slice().reverse()]).difference,0);
});
test('every pair of classifications, with one result at most per row',()=>{
  for(const one of classes)for(const two of classes) {
    const r=measure([[ready('1','',one),ready('2','',two)]]);
    assert.equal(r.matched,Number(![one,two].includes('open')));
    assert.equal(r.difference,r.matched?-60:0);
    [one,two].forEach((k,i)=>{
      assert.equal(r.columns[i].logged,1);
      assert.equal(r.columns[i].facts,Number(k==='corrected'));
      assert.equal(r.columns[i].removed,Number(k==='removed'));
      assert.equal(r.columns[i].open,Number(k==='open'));
    });
  }
  assert.equal(clock(measure(Array.from({length:10},()=>[ready('599','59'),ready('1','')])).columns[0].time),'5999:50');
});
