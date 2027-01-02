import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url);
const src = n => JSON.parse(readFileSync(new URL('tools/'+n+'.json',root),'utf8'));
const {repository,commit,path,chapters,paragraphs,terms,hits} = src('darling');
const editions = src('darling-copy');
const source = repository+'/tree/'+commit+'/'+path;
const base = 'https://lazying.art/try/';
const play = [1,0,2,3,4,5]; // Open with the late-night sewing scene.
const page = d => 'darling'+d.suffix+'.html';
const read = rows => rows.map(r=>Array.isArray(r)?r[0]:r).join('');
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function verify(dir) {
  // Supply the root of the bunko-books checkout. The worksheet never fetches the novel.
  const book = name => JSON.parse(readFileSync(join(dir,path,name+'.json'),'utf8'));
  assert.equal(book('rights').status,'ship');
  let para = 0;
  const found = [];
  for (let ch=1; ch<=chapters; ch++) {
    const file = book('c'+String(ch).padStart(4,'0'));
    assert.equal(file.n,ch);
    file.p.forEach(({src,u,id},i)=>{
      para++;
      const content = u.map(x=>read(x.zh)).join('');
      const count = s=>s.split('小祖宗').length-1;
      assert.equal(count(src),count(content));
      if (!count(src)) return;
      for (const [unit,row] of u.entries()) {
        if (!count(read(row.zh))) continue;
        assert.equal(count(read(row.zh)),1);
        const a = hits[found.length];
        assert.deepEqual([ch,i+1,id,unit],[a.ch,a.part,a.key,a.unit]);
        assert.ok(src.includes(a.excerpt));
        assert.deepEqual(terms.filter(v=>read(row.en).includes(v)),[terms[a.exact]]);
        assert.ok(read(row.ja).includes(a.japanese));
        found.push(id);
      }
    });
  }
  assert.equal(para,paragraphs);
  assert.equal(found.length,hits.length);
  console.log(para+' paragraphs, '+found.length+' lines');
}
if (process.argv.includes('--verify-source')) verify(process.argv[process.argv.indexOf('--verify-source')+1]);

function locator(d,i) {
  const h = hits[i];
  return d.lang==='en' ? 'Ch. '+h.ch+' · ¶ '+h.part : '第 '+h.ch+' 回 · 第 '+h.part+' 段';
}
function card(d,i,k) {
  const [name,lead,insight] = d.list[i];
  const h = hits[i];
  return `      <section class="scene" aria-labelledby="who-${i}" data-answer="${h.exact}">
        <div class="meta"><span>${d.sequence} ${k+1} / ${hits.length}</span><span>${locator(d,i)}</span></div>
        <h2 id="who-${i}" tabindex="-1">${esc(name)}</h2>
        <p class="story">${esc(lead)}</p>
        <blockquote lang="zh-Hant">${esc(h.excerpt).replace('小祖宗','<mark>小祖宗</mark>')}</blockquote>
        <div class="question" hidden>
          <div class="choices" role="group" aria-label="${d.pick}">
${terms.map((t,j)=>`            <button type="button" lang="en" data-phrase="${j}">${t}</button>`).join('\n')}
          </div>
          <p class="hint">${esc(d.guess)}</p>
        </div>
        <div class="reveal">
          <p class="chosen" hidden></p>
          <p class="match" tabindex="-1">${esc(d.different)}</p>
          <p class="term" lang="en">${terms[h.exact]}</p>
          <p class="jp" lang="ja">${esc(h.japanese)}</p>
          <p class="take">${esc(insight)}</p>
        </div>
      </section>`;
}
function render(d) {
  const phrase = '<ruby>小<rt>xiǎo</rt>祖<rt>zǔ</rt>宗<rt>zōng</rt></ruby>';
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(d.heading)} · ${esc(d.book)} · Bunko</title>
  <meta name="description" content="${esc(d.meta)}">
  <meta name="apple-itunes-app" content="app-id=6815137919">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="canonical" href="${base+page(d)}">
${editions.map(o=>`  <link rel="alternate" hreflang="${o.lang}" href="${base+page(o)}">`).join('\n')}
  <meta property="og:title" content="${esc(d.heading)} · ${esc(d.book)}">
  <meta property="og:description" content="${esc(d.meta)}">
  <meta property="og:image" content="${base}darling${d.suffix}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="${base+page(d)}">
  <meta property="og:type" content="article">
  <link rel="stylesheet" href="darling.css">
  <script type="module" src="darling.mjs"></script>
</head>
<body>
  <header>
    <a href="${d.club}" class="brand"><img src="/logos/apps/bunko.png" width="28" height="28" alt="">Bunko</a>
    <nav>${editions.map(o=>`<a href="${page(o)}" lang="${o.lang}"${o===d?' aria-current="page"':''}>${o.name}</a>`).join('')}</nav>
  </header>
  <main>
    <div class="head">
      <div class="stamp" aria-hidden="true"><img src="jade.svg" width="80" height="110" alt=""></div>
      <p class="tag">${esc(d.tag)}</p>
      <h1>${d.lang==='en' ? esc(d.heading) : esc(d.heading).replace('小祖宗',phrase)}</h1>${d.lang==='en' ? '<p class="pronounce" lang="zh-Hant">'+phrase+'</p>' : ''}
      <p class="intro">${esc(d.intro)}</p>
    </div>
    <div id="scenes" data-agree="${esc(d.agree)}" data-choice="${esc(d.choice)}">
${play.map((i,k)=>card(d,i,k)).join('\n')}
      <div class="actions" hidden>
        <a href="#offline">${esc(d.buy)} ↓</a>
        <button id="next" type="button" data-first="${d.again} ↺">${d.next} →</button>
      </div>
    </div>
    <div class="jump">
      <a href="#comparison">${d.all} ↓</a>
      <a href="https://lachlan.lazying.art/Bunko/?book=dream-red-chamber">${d.web} ↗</a>
    </div>
    <p class="warn">${esc(d.alert)}</p>
    <section id="comparison" aria-labelledby="six">
      <h2 id="six">${esc(d.h2)}</h2>
      <p>${esc(d.note)}</p>
      <ol>
${hits.map((h,i)=>`        <li><small>${locator(d,i)} · ${esc(d.list[i][0])}</small>
          <span lang="zh-Hant">${esc(h.excerpt).replace('小祖宗','<mark>小祖宗</mark>')}</span>
          <span lang="en">${terms[h.exact]}</span><span lang="ja">${esc(h.japanese)}</span></li>`).join('\n')}
      </ol>
      <p class="fine">${esc(d.note2)} <a href="${source}">${d.sources} ↗</a></p>
    </section>
    <section class="shelf" aria-labelledby="offline">
      <a class="read" href="https://lachlan.lazying.art/Bunko/?book=dream-red-chamber">${esc(d.web)} ↗</a>
      <p>${esc(d.how)}</p>
      <h2 id="offline">${esc(d.store)}</h2>
      <p>${esc(d.benefit)}</p>
      <div class="editions"><a href="https://apps.apple.com/app/id6815137919">App Store ↗<small>${d.prices[0]}</small></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<small>${d.prices[1]}</small></a></div>
      <p class="cost">${esc(d.priceDate)}</p>
    </section>
  </main>
  <footer><a href="${d.club}">← ${esc(d.home)}</a><a href="threshold${d.suffix}.html">${esc(d.more)} →</a></footer>
</body>
</html>
`;
}
for (const d of editions) {
  const target = new URL('try/'+page(d),root);
  if (process.argv.includes('--check')) assert.equal(readFileSync(target,'utf8'),render(d));
  else writeFileSync(target,render(d));
}
