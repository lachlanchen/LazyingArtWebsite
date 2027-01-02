import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';

const root = new URL('../',import.meta.url);
const bytes = path => readFileSync(new URL(path,root));
const load = path => bytes(path).toString();
const source = load('listen/sky.js');

test('six cut-outs, family key, Jyutping, pinyin and a printable fallback in both scripts', () => {
  execFileSync(process.execPath,['tools/build-sky.mjs','--check'],{cwd:root});
  for (const slug of ['sky','sky-hans']) {
    const html=load('listen/'+slug+'.html');
    const [screen,sheet]=html.split('<article class="paper">');
    assert.equal((screen.match(/class="choice"/g)||[]).length,3);
    assert.equal((sheet.match(/<svg /g)||[]).length,3);
    assert.equal((sheet.match(/<b><\/b>/g)||[]).length,3);
    assert.doesNotMatch(sheet,/stores?|US\$|Google Play/i);
    for (const word of ['laam4 kau4','naam4 gwaa1','laam4 tin1','lán tiān','nán guā','lán qiú']) {
      assert.ok(screen.includes(word) && sheet.includes(word));
    }
    assert.match(screen,/data-cue="l"[\s\S]+data-cue="n"[\s\S]+data-cue="l"/);
    assert.ok(screen.includes('href="'+slug+'.pdf"'));
    assert.ok(load('discovery-sitemap.xml').includes('https://lazying.art/listen/'+slug+'.html'));
    assert.equal(bytes('listen/'+slug+'.pdf').subarray(0,4).toString(),'%PDF');
    assert.ok(load('listen/'+slug+'-qr.svg').includes('<svg'));
    assert.match(screen,/id6808872450/);
    assert.match(screen,/art\.lazying\.landn\.pro/);
    assert.match(screen,/Free Android edition/);
    assert.match(screen,/Synthetic voices/);
    assert.match(screen,/uses 男/);
  }
  for (const file of ['index','zh','hans']) assert.ok(load('listen/'+file+'.html').includes(file==='hans'?'href="sky-hans.html"':'href="sky.html"'));
  assert.doesNotMatch(source,/fetch\(|mediaDevices|postMessage|localStorage|document\.cookie|sendBeacon/);
});

test('the syllables match the published L & N demo clips', () => {
  for (const [key,sha] of Object.entries({
    'yue-laam':'23d6462dbb70358f5ce73c059e58a9ca85a997abdb39cd7ce8161c9ddd432022',
    'yue-naam':'070c61b0a163659f9aa31bcb3a7acf4dfabdb17a4c616dba9634fe1353fddd13',
    'zh-lan':'cabec7da1c7e895078d4e9399d96dd773f57a1947fa3a25dca118d99a4c4c474',
    'zh-nan':'ec76c0e40cca63591ab04878b5434e6e24a86deb2213ab698f71cf325f2334e9'
  })) assert.equal(createHash('sha256').update(bytes('listen/words/'+key+'.mp3')).digest('hex'),sha);
});

function game() {
  const make = (dataset={})=>({
    dataset, textContent:'',attrs:new Map(),
    addEventListener(name,handler) {this[name]=handler;},
    setAttribute(name,text) {this.attrs.set(name,text);},
    getAttribute(name) {return this.attrs.get(name);},
    classList:{add(){},remove(){},toggle(){}},
    querySelector(){return this;},
    removeAttribute(){},pause(){},play(){return Promise.resolve();}
  });
  const cards=['l','n','l'].map(cue=>make({cue}));
  const langs=['yue','zh'].map(lang=>make({lang}));
  langs[0].setAttribute('aria-pressed','true');
  const ids={play:make(),word:make(),hear:make(),next:make({check:'check',next:'next'}),line:make(),hint:make()};
  ids.play.querySelectorAll=q=>q==='.choice'?cards:langs;
  for(const type of ['nope','more','single','double','fail']) ids[type]={content:{children:[{textContent:type},{textContent:'hint'}]}};
  vm.runInNewContext(source,{document:{getElementById:id=>ids[id]}});
  return {...ids,cards,langs};
}

test('all nonempty card combinations in both languages, no advance before playback', () => {
  for(const [index,tape] of [['0',['yue-laam','yue-naam']],['1',['zh-lan','zh-nan']]]) {
    for(const [round,correct] of [[0,5],[1,2]]) for(let bits=1;bits<=7;bits++) {
      const {langs,word,hear,line,next,cards}=game();
      langs[index].click();
      assert.ok(next.disabled && cards.every(c=>c.disabled));
      hear.click();
      if(round===1) {
        word.onended();
        cards[0].click(); cards[2].click(); next.click(); next.click();
      }
      assert.ok(next.disabled && cards.every(c=>c.disabled));
      assert.equal(word.src,'words/'+tape[round]+'.mp3');
      word.onended();
      cards.forEach((card,i)=>{if(bits&(1<<i))card.click();});
      next.click();
      assert.equal(line.textContent,bits===correct?(round?'single':'double'):((bits & correct)===bits?'more':'nope'));
      assert.equal(cards.every(c=>c.disabled),bits===correct);
    }
  }
});

test('interrupted, replayed and failed audio cannot unlock a new question', () => {
  const {langs,word,hear,line,next,cards}=game();
  hear.click();
  const previous=word.onended;
  langs[1].click();
  previous();
  assert.ok(next.disabled && cards.every(c=>c.disabled));
  hear.click();
  const stale=word.onended;
  word.onerror();
  stale();
  assert.equal(line.textContent,'fail');
  assert.ok(next.disabled && cards.every(c=>c.disabled));
  hear.click();word.onended();
  cards[2].click();cards[0].click();next.click();
  hear.click();word.onended();
  assert.equal(line.textContent,'double');
  assert.equal(next.textContent,'next');
  assert.ok(cards.every(c=>c.disabled));
});

test('reach the matching picture round from each language before the extended practice menu', () => {
  for (const [name, kind, end] of [['index', 'sky', ''], ['zh', 'sky', '-zh'], ['hans', 'sky-hans', '-hans']]) {
    const home=load('listen/'+name+'.html');
    const trail=home.split('class="mini-games"')[1].split('</div>')[0];
    assert.ok(home.indexOf(trail)<home.indexOf('id="get"'));
    assert.match(trail, /<img src="sky-pumpkin.svg" width="35" height="28" alt="">/);
    assert.ok(trail.includes('href="'+kind+'.html"'));
    assert.ok(trail.includes('href="odd'+end+'.html"'));
    assert.match(trail, /南瓜|Pumpkin/);
  }
  const icon=load('listen/sky-pumpkin.svg').trim().replace(' xmlns="http://www.w3.org/2000/svg"', '');
  assert.ok(load('listen/sky.html').includes(icon));
});

test('keep recording in the optional app and the free printable cards independent of the preview', () => {
  for(const suffix of ['', '-hans']){
    const [screen, paper]=load('listen/sky'+suffix+'.html').split('<article class="paper">');
    assert.ok(screen.indexOf('id="sheet"')<screen.indexOf('href="#adults"'));
    assert.match(screen, /href="#adults"[\s\S]+<aside id="adults" aria-labelledby="preview-name">[\s\S]+id="preview-name"[\s\S]+For adults/);
    assert.match(screen, /nán in Mandarin and naam4 in Cantonese/);
    assert.match(screen, /<img loading="lazy" width="222" height="480" src="sample-voice.jpg" alt="[^"]+nei5[^"]+">/);
    assert.match(screen, /App Store preview · AI-assisted background/);
    assert.doesNotMatch(paper, /sample-voice|#adults|app preview/i);
    assert.ok(screen.indexOf('class="buy"')<screen.indexOf('class="recording"'));
    if (!suffix) {
      const prices=screen.split('class="buy"')[1].split('</div>')[0];
      assert.match(prices, /App Store<\/small><small>HK\$8 · NT\$30<\/small><small>US\$0\.99/);
      assert.match(prices, /Google Play<\/small><small>HK\$8 · NT\$34<\/small><small>US\$0\.99/);
    }
    assert.doesNotMatch(screen, /getUserMedia|navigator\.mediaDevices/);
  }
  assert.equal(createHash('sha256').update(bytes('listen/sample-voice.jpg')).digest('hex'),
    '79dad216abc918b5afa7e214089e61459afa6705fc8091006986f5217dc5f150');
});
