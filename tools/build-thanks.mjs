// node tools/build-thanks.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const pages=JSON.parse(readFileSync(new URL('thanks-data.json',import.meta.url),'utf8'));
const base='https://lazying.art/yum-cha/';
const shop='https://aya.lazying.art/';
const name=d=>'thanks'+d.slug+'.html';
const href=d=>base+name(d);
const art=p=>shop+'media/cantonese/original/'+p+'.png';
const h=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const market={
  'zh-Hant':'街市估價 · 一張魚買兩條魚？',
  'zh-Hans':'菜市场猜价 · 一张鱼买两条鱼？',
  'en':'A market riddle · Buy two fish with one?',
  'ja':'市場のなぞなぞ · 魚１枚で２匹買える？'
};
const phrases=[
  ['唔該','m4 goi1','02-aya-please'],
  ['多謝','do1 ze6','03-zhuangzi-thanks']
];
// Colloquial Cantonese stays intact in every edition.
const turns=[
  ['你要嗰兩個蛋撻，啱啱出爐㗎。',0,'唔該晒！'],
  ['知你鍾意食，買多咗一個畀你呀！',1,'多謝你仲記得呀！'],
  ['畫得咁似，睇到我都肚餓！',1,'多謝！'],
  ['＿＿，嗰間餅舖點去呀？',0,'唔該，嗰間餅舖點去呀？']
];
const word=i=>`<span lang="yue-Hant">${phrases[i][0]}</span>`;
function prompt(d,i){
  const [lead,gloss,usual,other]=d.stories[i], [message,key,line]=turns[i];
  return `<article id="case-${i+1}" aria-labelledby="head-${i+1}" data-best="${key}">
      <div class="shelf">
        <span>0${i+1} / 04</span>
        <div class="marks" aria-hidden="true">${turns.map((_,j)=>`<i class="${j<=i?'full':''}"></i>`).join('')}</div>
      </div>
      <h2 id="head-${i+1}" tabindex="-1">${h(d.tags[i])}</h2>
      <p class="lead">${h(lead)}</p>
      <blockquote>
        <p lang="yue-Hant">${h(message)}</p>${gloss?`
        <p class="gloss">${h(gloss)}</p>`:''}
      </blockquote>
      <div class="pick" role="group" aria-label="${h(d.intro)}" hidden>
        ${phrases.map(([s,j,f],idx)=>`<button type="button" data-choice="${idx}" aria-pressed="false" aria-controls="answer-${i+1}">
          <img width="240" height="240" alt="" src="${art(f)}">
          <strong lang="yue-Hant">${s}</strong>
          <span lang="yue-Latn">${j}</span>
        </button>`).join('\n        ')}
      </div>
      <p class="hint">${h(d.js)}</p>
      <div id="answer-${i+1}" class="result" role="status" aria-atomic="true"></div>
      <details>
        <summary>${h(d.reveal)}</summary>
        <div data-case="normal">
          <small>${h(d.guide)}</small>
          <strong lang="yue-Hant">${h(line)}</strong>
          <p>${h(usual)}</p>
        </div>
        <div data-case="other">
          <small>${h(d.moreWays)} · ${word(1-key)}</small>
          <p>${h(other)}</p>
          <small>${h(d.guide)}</small><strong lang="yue-Hant">${h(line)}</strong>
        </div>
      </details>
      <button type="button" class="next" hidden>${h(i<turns.length-1?d.more:d.again)} ${i<turns.length-1?'→':'↻'}</button>
    </article>`;
}
function render(d){
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h(d.title)} · LazyingArt</title>
  <meta name="description" content="${h(d.deck)}">
  <link rel="canonical" href="${href(d)}">
  ${pages.map(p=>`<link rel="alternate" hreflang="${p.lang}" href="${href(p)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${href(pages.find(p=>p.lang==='en'))}">
  <meta property="og:title" content="${h(d.title)}">
  <meta property="og:description" content="${h(d.deck)}">
  <meta property="og:image" content="${base}thanks.png">
  <meta property="og:image:alt" content="唔該 m4 goi1 · 多謝 do1 ze6">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="${href(d)}">
  <meta property="og:type" content="website">
  <link rel="icon" href="/favicon-32x32.png">
  <link rel="stylesheet" href="thanks.css">
  <script defer src="thanks.js"></script>
</head>
<body>
  <header>
    <a href="/">LazyingArt</a>
    <nav>${pages.map(p=>`<a href="${name(p)}" lang="${p.lang}" hreflang="${p.lang}"${p===d?' aria-current="page"':''}>${p.nav}</a>`).join(' ')}</nav>
  </header>
  <main>
    <div class="intro">
      <div class="overline"><i></i> HONG KONG · 廣東話</div>
      <h1>${h(d.title).replace('定係多謝？','<span>定係多謝？</span>')}</h1>
      <p>${h(d.deck)}</p>
      <p class="call">${h(d.intro)}</p>
    </div>
    <section class="cards" aria-label="${h(d.intro)}">
    ${turns.map((_,i)=>prompt(d,i)).join('\n    ')}
    </section>
    <div class="endnote">
      <p class="summary">${h(d.final)}</p>
      <p class="open-gif">${h(d.gif)}</p>
      <div class="sounds">${phrases.map(([s,j,f],ix)=>`<a href="${shop}media/cantonese/original/${f}.gif">${word(ix)} <b lang="yue-Latn">${j}</b> ↗</a>`).join('')}</div>
    </div>
    <aside aria-labelledby="stickers">
      <div class="overline">AYA &amp; LALA · LAZYINGART</div>
      <h2 id="stickers">${h(d.ad)}</h2>
      <p>${h(d.copy)}</p>
      <p class="terms">${h(d.price)}</p>
      <a class="open" href="${shop}pack/cantonese">${h(d.link)} ↗</a>
    </aside>
  </main>
  <footer>
    <a href="bream${d.slug}.html">${h(market[d.lang])} →</a>
    <a href="order${d.slug}.html">${h(d.notes)} · ${h(d.back)} →</a>
    <p>${h(d.look)}</p>
    ${phrases.map(([s])=>`<a lang="yue-Hant" href="https://words.hk/zidin/${encodeURIComponent(s)}">${s} ↗</a>`).join(' ')}
    <a href="https://www.cuhk.edu.hk/lin/cbrc/CantoneseGrammar/multimedia/20.htm">CUHK · 20.1 ↗</a>
  </footer>
</body>
</html>
`;
}
for(const d of pages){
  assert.match(name(d),/^thanks(-[a-z]+)?\.html$/);
  assert.equal(d.stories.length,turns.length);
  const file=new URL('../yum-cha/'+name(d),import.meta.url);
  if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),render(d));
  else writeFileSync(file,render(d));
}
