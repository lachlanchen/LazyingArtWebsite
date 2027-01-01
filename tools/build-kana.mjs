import {copy as postcards} from '../listen/postcard-copy.mjs';
import { preview, puzzleLink } from './puzzle-preview.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { versions } from '../listen/kana-copy.mjs';
import { glyphs } from '../listen/kana-round.mjs';

const root=new URL('../listen/',import.meta.url);
const base='https://lazying.art/listen/';
const script='ローソンでTシャツを買う。';
const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const attrs=['question','try','replay','next','full','total','yes','show','up','down','recap'];
function paths(g,i) {
  const short=g.dots.map(d=>`<path d="${d}"/>`).join('');
  const start=g.sweep.match(/^M(\d+) (\d+)/);
  return `    <template id="sweep-${i}"><svg aria-hidden="true" viewBox="0 0 100 100" width="72" height="72">
      <g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round">
        ${short}
        <path d="${g.sweep}" stroke-opacity=".18"/>
        <path d="${g.sweep}" pathLength="1" class="trace"/>
      </g>
      <circle cx="${start[1]}" cy="${start[2]}" r="5" fill="#af321d"/>
    </svg></template>`;
}
function page(c) {
  const nav=versions.filter(v=>v!==c).map(v=>`<a href="${v.file}" lang="${v.lang}">${v.name}</a>`).join('');
  const refs=versions.map(v=>`  <link rel="alternate" hreflang="${v.lang}" href="${base}${v.file}">`).join('\n');
  const slot='<span class="slot"></span>';
  const btn='<button type="button"><span class="kana" lang="ja"></span><span class="sound"></span></button>';
  const data=attrs.map(k=>`data-${k}="${attr(c[k])}"`).join('\n        ');
  const motions=glyphs.map(g=>`<span><b lang="ja">${g.sign}</b> ${g.move}<small>${g.sound}</small></span>`).join('');
  return `<!doctype html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=6819458905">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${c.title} · ${c.short} · LazyingArt</title>
  <meta name="description" content="${c.intro}">
  <link rel="canonical" href="${base}${c.file}">
${refs}
  <meta property="og:title" content="${c.title}">
  <meta property="og:description" content="${c.intro}">
  ${preview('kana', c.lang)}
  <meta property="og:url" content="${base}${c.file}">
  <link rel="stylesheet" href="kana.css">
  <link rel="icon" href="/logos/apps/clearpair-japanese.webp">
  <script type="module" src="kana-ui.mjs"></script>
  <link rel="stylesheet" href="/media/puzzles/link.css">
  <script type="module" src="/media/puzzles/link.mjs"></script>
</head>
<body>
  <header><a href="/">LazyingArt</a><nav aria-label="${c.nav}">${nav}</nav></header>
  <main>
    <section class="lesson">
      <h1>${c.title}</h1>
      <p class="intro">${c.intro}</p>
      <div id="plain"><p lang="ja">ロー□□でT□ャ□を買う。</p>${c.a11y}</div>
      <div id="till" hidden
        ${data}>
        <div class="tape"><b>${c.brand}</b><span id="count"></span></div>
        <div id="marked" aria-hidden="true">
          <div class="line"><small>${c.place}</small><span lang="ja">ロー${slot}${slot}で</span></div>
          <div class="line"><small>${c.shirt}</small><span lang="ja">T${slot}ャ${slot}を買う。</span></div>
        </div>
        <p class="answer" id="model" lang="ja" hidden></p>
        <p id="guide" aria-live="polite"></p>
        <div id="choice" role="group" aria-labelledby="guide">${btn}${btn}</div>
        <div class="result">
          <div id="explanation" hidden><span id="demo"></span></div>
          <p id="status" role="status" aria-atomic="true"></p>
        </div>
        <div class="steps">
          <button id="again" type="button" hidden>${c.again} ↻</button>
          <button id="advance" type="button" hidden></button>
        </div>
      </div>
      <details>
        <summary>${c.reveal}</summary>
        <p lang="ja" class="answer">${script}</p>
        <div class="hint">${motions}</div>
        <h2>${c.tip}</h2>
        <p>${c.explanation}</p>
      </details>
      ${puzzleLink(c.lang).replaceAll('\n', '\n    ')}
    </section>
    <section id="course" aria-labelledby="more">
      <img src="/logos/apps/clearpair-japanese.webp" width="62" height="62" alt="">
      <h2 id="more">${c.offer}</h2>
      <p>${c.copy}</p>
      <details class="screen">
        <summary>${c.preview}</summary>
        <p>${c.trick}</p>
        <figure>
          <img src="loops-jp.png" alt="${c.screen}" loading="lazy" width="333" height="592">
          <figcaption>ClearPair Japanese · Google Play<br>
            <a href="https://github.com/KanjiVG/kanjivg">KanjiVG</a> · Ulrich Apel &amp; contributors · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
          </figcaption>
        </figure>
      </details>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6819458905">App Store ↗<span>${c.apple}</span><b>${c.prices[0]}</b></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.japanese">Google Play ↗<span>${c.play}</span><b>${c.prices[1]}</b></a>
      </div>
      <small>${c.priceNote} <time datetime="2027-01-01">2027-01-01</time>. ${c.terms}</small>
      <a class="reading" href="${c.file.replace('kana','postcard')}">${postcards[c.lang].link}</a>
      <a class="reading" href="/try/${c.file.replace('kana','train')}">${c.train} →</a>
      <a href="${c.home}">${c.other} →</a>
    </section>
  </main>
  <footer><a href="/">LazyingArt</a><a href="${c.home}#other">ClearPair ↗</a></footer>
${glyphs.map(paths).join('\n')}
</body>
</html>
`;
}
for (const v of versions) {
  const file=new URL(v.file,root);
  const html=page(v);
  if(process.argv.includes('--check')){
    if(readFileSync(file,'utf8')!==html)throw Error('Regenerate '+v.file+' with node tools/build-kana.mjs');
  } else {
    writeFileSync(file,html);
  }
}
