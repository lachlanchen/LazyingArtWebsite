import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {wrap,fit} from '../reread/layout.mjs';

const read=(path,encoding='utf8')=>readFileSync(new URL('../'+path,import.meta.url),encoding);

test('preserve ideographs and punctuation on a tight line',()=>{
  assert.deepEqual(wrap('等一下，他有問嗎？',3,s=>s.length), ['等一','下，他','有問','嗎？']);
  assert.deepEqual(wrap('書中「貓」',3,s=>s.length), ['書中','「貓」']);
});
test('prefer word boundaries and allow unbroken words',()=>{
  assert.deepEqual(wrap('the old neighbour',7,s=>s.length), ['the old','neighbo','ur']);
  assert.deepEqual(wrap('兩次   閱讀',7,s=>s.length), ['兩次   閱讀']);
});
test('keep joined emoji and accents intact',()=>{
  const seg=new Intl.Segmenter();
  assert.deepEqual(wrap('e\u0301👩‍🔧本',1,t=>[...seg.segment(t)].length), ['e\u0301','👩‍🔧','本']);
});
test('all supported sizes fit a full field with square glyphs',()=>{
  for(const [w,h,maxlen] of [[916,228,78],[952,196,44]]){
    for(let length=1;length<=maxlen;length++){
      const input='書'.repeat(length);
      const {lines,size}=fit(input,w,h,62,34,(s,n)=>s.length*n);
      assert.ok(lines.length*size*1.24<=h);
      assert.ok(lines.every(line=>line.length*size<=w));
      assert.equal(lines.join(''),input);
    }
  }
  assert.equal(fit('F',10,75,54,34,(_,n)=>n),null);
  assert.equal(fit('Q',50,10,54,34,(_,n)=>n),null);
});

for(const [slug,lang,im] of [['','en','sample.png'],['zh.html','zh-Hant','sample-zh.png']]){
  const page=read('reread/'+(slug||'index.html'));
  test(lang+' has usable example, publication paths, and direct destinations',()=>{
    const url='https://lazying.art/reread/'+slug;
    assert.ok(page.includes('<html lang="'+lang+'">'));
    assert.ok(page.includes('rel="canonical" href="'+url+'"'));
    assert.ok(page.includes('id="fallback"'));
    assert.ok(page.includes('href="/try/'+slug+'"'));
    assert.ok(read('try/'+(slug||'index.html')).includes('href="/reread/'+slug+'"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.ok(page.includes('href="https://lachlan.lazying.art/Bunko/?book=pride-and-prejudice"'));
    assert.ok(page.includes('href="https://aimemo.lazying.art/"'));
    assert.ok(page.includes('href="/aimemo-plans/'+slug+'"'));
    assert.ok(page.includes('href="https://apps.apple.com/app/id6757573920"'));
    assert.ok(page.includes('href="https://play.google.com/store/apps/details?id=art.lazying.aimemo"'));
    assert.ok(page.includes('src="'+im+'"'));
    const file=read('reread/'+im,null);
    assert.equal(file.subarray(1,4).toString(),'PNG');
    assert.equal(file.readUInt32BE(16),1080);
    assert.equal(file.readUInt32BE(20),1350);
  });
  test(lang+' uses a local drawing and no submission endpoint',()=>{
    assert.equal((page.match(/<input /g)||[]).length,3);
    assert.match(page,/default-src 'none'/);
    assert.match(page,/form-action 'none'/);
    assert.doesNotMatch(page,/<form|<iframe|<script[^>]*https?:/);
    for (const f of ['layout.mjs','card.mjs','scene.mjs']) {
      assert.doesNotMatch(read('reread/'+f),/\b(fetch|innerHTML|localStorage|sessionStorage|sendBeacon|XMLHttpRequest|WebSocket|eval)\b/);
    }
  });
}

for(const [lang,file,suffix] of [['en','index.html',''],['zh-Hant','zh.html','-zh']]){
  const slug='slip'+suffix;
  const html=read('reread/'+slug+'.html');
  const url='https://lazying.art/reread/'+slug+'.html';
  test(lang+' reading slip has a downloadable example, blank and a free reader',()=>{
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.ok(read('try/'+file).includes('href="/reread/'+slug+'.html"'));
    assert.ok(read('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    for(const id of ['title','reason','save','blank','copy','manual','fallback','message']){
      assert.equal(html.split('id="'+id+'"').length,2);
    }
    assert.match(html,/download="blank-2027.png" hidden/);
    assert.match(html,/download="book-2027.png"/);
    assert.match(html,/book=metamorphosis-kafka/);
    assert.match(html,/id6815137919/);
    assert.match(html,/id=art.lazying.bunko/);
    assert.match(html,/paid Bunko app|Bunko 付費/);
    assert.match(html,/AI-assisted|AI 輔助/);
    const png=read('reread/'+slug+'.png',null);
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),1080);
    assert.equal(png.readUInt32BE(20),1350);
    assert.ok(html.includes('src="'+slug+'.png"'));
  });
  test(lang+' reading slip has no form submission or offsite scripts',()=>{
    assert.match(html,/default-src 'none'/);
    assert.match(html,/form-action 'none'/);
    assert.doesNotMatch(html,/<form|<iframe|<script[^>]*https?:/);
    for(const f of ['slip.mjs','bind.mjs']){
      assert.doesNotMatch(read('reread/'+f),/\b(fetch|innerHTML|localStorage|sessionStorage|sendBeacon|XMLHttpRequest|WebSocket|eval)\b/);
    }
  });
}

test('the 2027 book slip fits a full title and reason in both languages',()=>{
  for(const [width,height,limit] of [[769,192,44],[769,229,88]]){
    for(const char of ['漢','W']){
      for(let n=1;n<=limit;n++){
        const value=char.repeat(n);
        const {lines,size}=fit(value,width,height,65,34,(s,k)=>s.length*k);
        assert.ok(lines.length*1.24*size<=height);
        assert.ok(lines.every(line=>line.length*size<=width));
        assert.equal(lines.join(''),value);
      }
    }
  }
});
