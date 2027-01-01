import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const load = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const editions = [
  ['zh-Hant', '', 'NT$30 · HK$8', 'NT$34 · HK$8'],
  ['en', 'en.html', 'US$0.99', 'US$0.99'],
  ['ja', 'ja.html', '¥150', '¥170'],
];
for (const [lang, path, apple, play] of editions) {
  const html = load('yum-cha/' + (path || 'index.html'));
  test(lang + ' clock faces, digits and answers agree in all three rounds', () => {
    const questions = html.split('<div class="ticket"').slice(1);
    assert.equal(questions.length, 3);
    const expected = [
      ['九點四','gau2 dim2 sei3',9,20,'9:20'],
      ['三點三','saam1 dim2 saam1',3,15,'3:15'],
      ['六點九','luk6 dim2 gau2',6,45,'15']
    ];
    questions.forEach((q,i) => {
      const [title, jyutping, h, m, result] = expected[i];
      assert.ok(q.includes('lang="yue-Hant">'+title+'</h2>'));
      assert.ok(q.includes('lang="yue-Latn">'+jyutping+'</p>'));
      assert.ok(q.includes('data-hour="'+h+'" data-minute="'+m+'"'));
      assert.equal(m, '一二三四五六七八九'.indexOf(title[2])*5+5);
      const [hour,minute] = [...q.matchAll(/<path [^>]*transform="rotate\(([\d.]+) 50 50\)"/g)].map(x => Number(x[1]));
      assert.equal(hour, h*30+m/2);
      assert.equal(minute, m*6);
      assert.equal((q.match(/<text /g)||[]).length,12);
      const key = Number(q.match(/data-key="(\d)"/)[1]);
      const answers = [...q.matchAll(/<button type="button"><span>[ABC]<\/span>([^<]+)<\/button>/g)].map(m => m[1]);
      assert.equal(new Set(answers).size, 3);
      assert.equal(i < 2 ? answers[key] : String(parseInt(answers[key],10)),result);
      assert.ok(q.includes('class="verdict"></span> '+answers[key]+'</strong>'));
      assert.match(q,/<details class="solution">\s*<summary>[^<]+<\/summary>/);
    });
  });
  test(lang+' local links, paid editions and prices stay distinct', () => {
    const url = 'https://lazying.art/yum-cha/'+path;
    assert.ok(load('discovery-sitemap.xml').includes('<loc>'+url+'</loc>'));
    assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));
    for (const [language,otherPage] of editions) assert.ok(html.includes('hreflang="'+language+'" href="https://lazying.art/yum-cha/'+otherPage+'"'));
    assert.ok(html.includes('https://language-agent.lazying.art/cantonese/'));
    assert.ok(html.includes('https://apps.apple.com/app/id6819458905">App Store ↗<small>'+apple+'</small>'));
    assert.ok(html.includes('https://play.google.com/store/apps/details?id=art.lazying.clearpair.cantonese">Google Play ↗<small>'+play+'</small>'));
    assert.doesNotMatch(html,/<iframe|<form|<script src="https?:/);
    assert.equal((html.match(/class="copy"/g)||[]).length,1);
    assert.match(html,/<strong role="status"><\/strong>/);
    assert.match(html,/<span role="status" class="note"><\/span>/);
  });
}
test('clock puzzle has no background requests or tracking, and copying leaves the score intact', () => {
  const script = load('yum-cha/tea.js');
  assert.doesNotMatch(script,/fetch\(|sendBeacon|XMLHttpRequest|localStorage|readText|\.cookie/);
  assert.match(script,/copy\.addEventListener\('click'/);
  assert.match(script,/const status = end\.querySelector\('\.note\[role="status"\]'\)/);
  assert.ok(load('try/index.html').includes('href="/yum-cha/en.html"'));
  assert.ok(load('try/zh.html').includes('href="/yum-cha/"'));
});
test('sharing shows a real first question in the page language', () => {
  for (const [lang,path] of editions) {
    const page = load('yum-cha/'+(path || 'index.html'));
    const file = 'yum-cha/cover-'+lang.split('-')[0]+'.png';
    assert.ok(page.includes('property="og:image" content="https://lazying.art/'+file+'"'));
    assert.match(page,/property="og:image:alt" content="[^"]*九點四/);
    const buf = readFileSync(new URL('../'+file,import.meta.url));
    assert.equal(buf.toString('ascii',1,4), 'PNG');
    for (const [name,n] of [['width',16],['height',20]]) {
      assert.ok(page.includes('property="og:image:'+name+'" content="'+buf.readUInt32BE(n)+'"'));
    }
  }
});

test('three spoken meeting times work without scripts, one word changes per turn', () => {
  for (const [,file] of editions) {
    const html = load('yum-cha/' + (file || 'index.html'));
    assert.equal(html.match(/href="#say"/g)?.length, 1);
    const part = html.split('<section id="say" aria-labelledby="say-title">')[1].split('</section>')[0];
    assert.match(part, /gei2 dim2 gin3/);
    const cards = part.split('<details name="practice">').slice(1);
    assert.equal(cards.length, 3);
    const numerals = {3:['三','saam1'],4:['四','sei3'],9:['九','gau2']};
    const prompts = [[3,20],[3,45],[9,45]];
    let last;
    for (const [index, card] of cards.entries()) {
      const [h, m] = prompts[index];
      const [hour, hourSound] = numerals[h];
      const [hand, handSound] = numerals[m/5];
      const answer = hour+'點'+hand+'見';
      const [front,back] = card.split('</summary>');
      assert.ok(front.includes('<summary><b>'+h+':'+m+'</b>'));
      assert.ok(!front.includes(answer));
      assert.ok(back.includes('lang="yue-Hant">'+answer+'！</strong>'));
      assert.ok(back.includes('lang="yue-Latn">'+hourSound+' dim2 '+handSound+' gin3</span>'));
      if (last) assert.equal([...last].filter((c,i) => answer[i] !== c).length,1);
      last = answer;
    }
  }
});
