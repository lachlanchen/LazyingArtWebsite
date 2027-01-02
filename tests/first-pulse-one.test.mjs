import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chord, sound, bindQuiz} from '../first-pulse/one.mjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('Em and E differ only by fret 1 on the G string',()=>{
  for (const [major,frets] of [[false,'022000'],[true,'022100']]) {
    const pitches = [40,45,50,55,59,64].map((p,i)=>p+Number(frets[i]));
    assert.deepEqual(chord(major),pitches);
    assert.deepEqual(chord(major,true),[pitches[3]]);
    for (const rate of [44100,48000]) {
      for (const isolate of [true,false]) {
        const pcm=sound(major,isolate,rate);
        assert.equal(pcm.length,Math.round(2.16*rate));
        assert.equal(Math.abs(pcm[0]),0);
        assert.equal(Math.abs(pcm.at(-1)),0);
        const peak=pcm.reduce((m,y)=>Math.max(m,Math.abs(y)),0);
        assert.ok(peak>.2 && peak<.8);
        if (isolate) {
          const tail=pcm.slice(.4*rate,1.4*rate);
          const up=tail.reduce((k,y,i)=>k+Number(i>0 && tail[i-1]<0 && y>=0),0);
          assert.ok(Math.abs(up-(major?207.65:196))<1);
        }
      }
    }
  }
  // PCM remains identical until the attack of string 3.
  const a=sound(false,false,48000),b=sound(true,false,48000);
  assert.equal(a.findIndex((x,i)=>x!==b[i]),3*1728+1);
});

function fixture() {
  const el=(dataset={})=>({disabled:true,dataset,addEventListener(k,f){this[k]=f;},focus(){this.focused=true;}});
  const doc=el();doc.defaultView=el();
  const status={textContent:'play',dataset:{question:'?',other:'next {other}',correct:'yes {answer}',retry:'was {answer}',silent:'silent'}};
  const e={'[role=status]':status,'#shapes':el(),'#solo':el(),'#choices':el(),'#again':el()};
  const cards=['A','B'].map(play=>({...el({play}),name:el(),querySelector(){return this.name;}}));
  const answers=[el(),el()];
  const root={ownerDocument:doc,querySelector:k=>e[k],querySelectorAll:k=>k==='[data-play]'?cards:answers};
  const active=new Set(),started=[],pending=[];
  class TestAudio {
    state='suspended';
    sampleRate=44100;
    resume() {
      return new Promise((resolve,reject)=>pending.push({ok:()=>{this.state='running';resolve();},reject}));
    }
    createBuffer(c,length){return {getChannelData:()=>new Float32Array(length)};}
    createBufferSource(){
      return {connect(){},disconnect(){active.delete(this);},stop(){active.delete(this);},
        start(){assert.equal(active.size,0);active.add(this);started.push(this);}};
    }
  }
  return {root,doc,e,status,cards,answers,active,started,pending,TestAudio};
}

test('only the latest tap plays, both orders, solo and either answer',async()=>{
  for (const key of [0,1]) for (const choice of [0,1]) {
    const {root,doc,e,status,cards,answers,active,started,pending,TestAudio}=fixture();
    bindQuiz(root,TestAudio,()=>key*.7);
    assert.ok(answers[0].disabled && e['#shapes'].hidden);
    assert.equal(pending.length,0);
    const stale=cards[1-choice].click();
    const play=cards[choice].click();
    pending[1].ok();await play;
    pending[0].ok();await stale;
    assert.equal(started.length,1);
    await cards[choice].click();
    assert.equal(status.textContent,choice?'next A':'next B');
    assert.ok(answers[0].disabled);
    e['#solo'].checked=true;e['#solo'].change();
    assert.equal(active.size,0);
    await cards[1-choice].click();
    assert.equal(answers[1].disabled,false);
    assert.equal(status.textContent,'?');
    answers[choice].click();
    const expected=(key===choice?'yes ':'was ')+(key?'B':'A');
    assert.equal(status.textContent,expected);
    assert.equal(cards[key].name.textContent,'E');
    assert.equal(cards[1-key].name.textContent,'Em');
    assert.equal(e['#shapes'].hidden,false);
    await cards[0].click();
    assert.equal(status.textContent,expected);
    e['#again'].click();
    assert.ok(answers[0].disabled && e['#shapes'].hidden && !e['#solo'].checked);
    assert.equal(cards[0].dataset.key,undefined);
    await cards[1].click();
    started.at(-1).onended();assert.equal(active.size,0);
    await cards[0].click();
    doc.hidden=true;doc.visibilitychange();
    assert.equal(active.size,0);
    doc.hidden=false;await cards[0].click();
    doc.defaultView.pagehide();assert.equal(active.size,0);
  }
});

test('missing or blocked audio opens the silent fret lesson',async()=>{
  for (const denied of [false,true]) {
    const {root,cards,pending,TestAudio,status,e}=fixture();
    bindQuiz(root,denied?TestAudio:null);
    if (denied) {
      const p=cards[1].click();
      pending[0].reject(Error('blocked'));await p;
    }
    assert.equal(status.textContent,'silent');
    assert.ok(cards[0].disabled && cards[1].disabled && !e['#shapes'].hidden);
  }
});

test('the lesson and store buttons work without audio or a login in three languages',()=>{
  const png=readFileSync(new URL('../first-pulse/one-preview.png',import.meta.url));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  assert.doesNotMatch(read('first-pulse/one.mjs'),/fetch\(|getUserMedia|sendBeacon|localStorage|sessionStorage|setInterval/);
  for (const [base,suffix,prices] of [['index','',['US$2.99','US$2.99']],['zh','-zh',['HK$22 · NT$90','HK$23 · NT$100']],['hans','-hans',['S$3.98','S$3.99']]]) {
    const name='one'+suffix+'.html',path='first-pulse/'+name;
    const page=read(path);
    assert.ok(read('first-pulse/'+base+'.html').includes('href="'+name+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('/'+path+'</loc>'));
    assert.ok(page.includes('rel="canonical" href="https://lazying.art/'+path+'"'));
    for (const f of ['','-zh','-hans']) assert.ok(page.includes('href="one'+f+'.html"'));
    assert.match(page,/<noscript>/);
    assert.match(page,/id="shapes">/);
    assert.match(page,/0 2 2 <strong>0<\/strong> 0 0/);
    assert.match(page,/0 2 2 <strong>1<\/strong> 0 0/);
    assert.equal((page.match(/data-answer=/g)||[]).length,2);
    assert.match(page,/apps.apple.com\/app\/id6816265930\?mt=12/);
    assert.match(page,/play.google.com\/store\/apps\/details\?id=art.lazying.musia/);
    assert.ok(page.split('Mac App Store ↗')[1].split('</b>')[0].includes(prices[0]));
    assert.ok(page.split('Google Play ↗')[1].split('</b>')[0].includes(prices[1]));
    assert.doesNotMatch(page,/undefined|\bNaN\b|<form|<audio|autoplay|<video/);
    for(const a of page.matchAll(/<a [^>]*>/g))assert.match(a[0],/target="_blank" rel="noopener noreferrer"/);
  }
});
