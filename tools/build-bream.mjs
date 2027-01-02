// node tools/build-bream.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const editions = JSON.parse(readFileSync(new URL('bream-data.json', import.meta.url), 'utf8'));
const h = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const path = e => 'bream' + e.slug + '.html';
const base = 'https://lazying.art/yum-cha/';
const origin = 'https://aya.lazying.art/';
const phrases = [
  ['唔該','m4 goi1','02-aya-please','thanks'],
  ['好味','hou2 mei6','06-lala-yummy','tasty']
];

function round(e, index) {
  const second = index === 1;
  const key = second ? 2 : 1;
  const names = second ? e.opts : ['HK$20','HK$40','HK$80'];
  const options = names.map((n, i) => {
    const hint = i === key ? e.yes : e.wrong[index][i < key ? i : i-1];
    return `<button type="button" data-feedback="${h(hint)}"><b aria-hidden="true">${'ABC'[i]}</b>${h(n)}</button>`;
  });
  const scene = second
    ? `<p class="arrival">${h(e.case2[0])} ${h(e.case2[1])}</p>`
    : `<img src="bream.svg" alt="${h(e.alt)}" width="630" height="200">
      <dl>${['一<em>張</em>紅衫魚','兩<em>條</em>紅衫魚','廿蚊'].map((val,i) =>
        `<div><dt>${e.case1[i]}</dt><dd lang="yue-Hant">${val}</dd></div>`).join('\n        ')}
      </dl>`;
  return `<article class="counter" id="${second ? 'ox' : 'fish'}" aria-labelledby="turn-${index}" data-key="${key}">
      <div class="tent" aria-hidden="true"></div>
      <div class="meta"><strong>${e.area}</strong><span>0${index+1} ／ 02</span></div>
      <h${index+1} id="turn-${index}" tabindex="-1">${h(second ? e.secondTitle : e.title)}</h${index+1}>
      ${scene}${e.trans[index] ? `\n      <p class="gloss">${h(e.trans[index])}</p>` : ''}
      <p class="ask" id="q-${index}">${h(e.ask[index])}</p>
      <div class="row" role="group" aria-labelledby="q-${index}" hidden>
        ${options.join('\n        ')}
      </div>
      <p class="say" role="status" aria-live="polite" aria-atomic="true"></p>
      <details class="hint"><summary>${e.hint}</summary>${h(e.hints[index])}</details>
      <details class="key">
        <summary>${e.reveal}</summary>
        <div class="paper">
          <h3>${second ? e.second : e.first}</h3>
          <p>${h(e.solve[index])}</p>
          <p class="math">${second ? '(1,000 − 8 × 100) ÷ 40 = 5' : '(100 − 20) ÷ 2 = 40'}</p>
          <p class="foot">${second ? '金牛 · gam1 ngau4' : e.counter+'<br>紅衫魚 · hung4 saam1 jyu2'}</p>
          ${!second ? `<a href="#ox" class="go">${h(e.next)} →</a>` : `<a href="#chat" class="go">${h(e.open)} ↓</a>`}
        </div>
      </details>
    </article>`;
}

function make(e) {
  const url = base + path(e);
  const poster = base + 'bream.png';
  return `<!doctype html>
<html lang="${e.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${h(e.title)} · ${e.area} · LazyingArt</title>
  <meta name="description" content="${h(e.about)}">
  <link rel="canonical" href="${url}">
  ${editions.map(q => `<link rel="alternate" hreflang="${q.lang}" href="${base + path(q)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${base}bream-en.html">
  <meta name="theme-color" content="#faf6e6">
  <meta property="og:title" content="${h(e.title)} · ${e.area}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="website">
  <meta property="og:description" content="${h(e.about)}">
  <meta property="og:image" content="${poster}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="香港街市 · 一張魚買兩條魚？ ${h(e.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon-32x32.png">
  <link rel="stylesheet" href="bream.css">
  <script defer src="bream.js"></script>
</head>
<body>
  <header>
    <a href="/">LazyingArt</a>
    <nav>${editions.map(q => `<a lang="${q.lang}" hreflang="${q.lang}" href="${path(q)}"${q===e?' aria-current="page"':''}>${q.name}</a>`).join(' ')}</nav>
  </header>
  <main>
    ${round(e,0)}
    ${round(e,1)}
    <section class="cards" id="chat" aria-labelledby="chat-title">
      <strong>AYA &amp; LALA</strong>
      <h2 id="chat-title" tabindex="-1">${h(e.sticker)}</h2>
      <p>${h(e.open)}</p>
      <div class="gifts">
        ${phrases.map(([word,roman,id,name],i) => `<a href="${origin}media/cantonese/original/${id}.gif" target="_blank" rel="noopener noreferrer">
          <img width="240" height="240" loading="lazy" src="bream-${name}.png" alt="${h(e.altArt[i])}">
          <b lang="yue-Hant">${word} ↗</b>
          <span lang="yue-Latn">${roman}</span>
          <small>${h(e.stickers[i])}</small>
        </a>`).join('\n        ')}
      </div>
      <p class="note">${h(e.tag)}</p>
      <p class="offer">${h(e.pack)}</p>
      <a class="go buy" href="${origin}pack/cantonese" target="_blank" rel="noopener noreferrer">${h(e.buy)}</a>
    </section>
    <section class="share">
      <h2>${h(e.card)}</h2>
      <button type="button" id="copy" data-ok="${h(e.copied)}" hidden>${h(e.copy)}</button>
      <p role="status" class="manual" aria-live="polite"></p>
      <a href="#fish">${e.againAll} ↑</a>
    </section>
    <a class="learn" href="thanks${e.slug}.html">${h(e.more)}</a>
  </main>
  <footer>
    <a href="${e.lang==='ja'?'ja.html':e.lang==='en'?'en.html':'./'}">← ${h(e.back)}</a>
    <p>${e.read}　<a href="https://words.hk/zidin/%E7%B4%85%E8%A1%AB%E9%AD%9A">紅衫魚 ↗</a>　<a href="https://words.hk/zidin/%E9%87%91%E7%89%9B">金牛 ↗</a></p>
  </footer>
</body>
</html>
`;
}

for (const e of editions) {
  const dest = new URL('../yum-cha/' + path(e), import.meta.url);
  if (process.argv.includes('--check')) assert.equal(readFileSync(dest,'utf8'), make(e));
  else writeFileSync(dest, make(e));
}
