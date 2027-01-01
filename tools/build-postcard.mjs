import {readFileSync,writeFileSync} from 'node:fs';
import {versions} from '../listen/kana-copy.mjs';
import {copy,scenes,slips} from '../listen/postcard-copy.mjs';
import {preview,puzzleLink} from './puzzle-preview.mjs';

const base = 'https://lazying.art/listen/';
const file = v => v.file.replace('kana','postcard');
const icons = {
  post:'<rect x="5" y="10" width="38" height="28" rx="3"/><path d="m6 12 18 14 18-14M7 36l12-13m22 13L29 23"/>',
  party:'<path d="M7 37h34M9 37V20h30v17M9 26q5 7 10 0 5 7 10 0 5 7 10 0M16 20v-7m8 7v-7m8 7v-7M16 8v-2m8 2V6m8 2V6"/>',
  coat:'<path d="M17 7 9 12 4 30l6 2 4-10-2 20h24l-2-20 4 10 6-2-5-18-8-5M17 7h14l-7 13-7-13m7 13v21"/>',
  salon:'<circle cx="13" cy="35" r="6"/><circle cx="35" cy="35" r="6"/><path d="m17 30 22-24M31 30 9 6"/>',
};
const iconDefs = Object.entries(icons).map(([id,content]) =>
  `<symbol viewBox="0 0 48 48" id="pic-${id}">${content}</symbol>`).join('\n    ');
const timing = (word, meaning) => `<div class="row"><span class="taps" lang="ja">${[...word].map(c =>
  `<b${c==='っ'?' class="small"':''}>${c}</b>`).join('')}</span><span>${meaning}</span></div>`;

function page(v) {
  const c = copy[v.lang];
  const nav = versions.filter(w=>w!==v).map(w =>
    `<a lang="${w.lang}" href="${file(w)}">${w.name}</a>`).join('');
  const refs = versions.map(w =>
    `  <link rel="alternate" hreflang="${w.lang}" href="${base}${file(w)}">`).join('\n');
  const url = base+file(v);
  const cues = scenes.map(({key}) => `<li><strong>${c[key][0]}</strong> · ${c[key][1]}</li>`).join('\n        ');
  const answers = scenes.map(({key,answer,kanji}) =>
    `<li>${c[key][0]} · <strong class="word" lang="ja">${slips[answer]} → ${kanji}</strong><br>${c[key][2]}</li>`).join('\n          ');
  return `<!doctype html>
<html lang="${v.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=6819458905">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${c.title} · ClearPair · LazyingArt</title>
  <meta name="description" content="${c.description}">
  <link rel="canonical" href="${url}">
${refs}
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${c.title}">
  <meta property="og:description" content="${c.description}">
  ${preview('postcard',v.lang)}
  <link rel="icon" href="/logos/apps/clearpair-japanese.webp">
  <link rel="stylesheet" href="postcard.css">
  <link rel="stylesheet" href="/media/puzzles/link.css">
  <script type="module" src="postcard.mjs"></script>
  <script type="module" src="/media/puzzles/link.mjs"></script>
</head>
<body>
  <header><a href="/">LazyingArt</a><nav aria-label="${v.nav}">${nav}</nav></header>
  <main>
    <h1>${c.title}</h1>
    <p>${c.start}</p>
    <section id="game" aria-labelledby="scene-title" hidden>
      <div class="stamp">
        <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><use id="scene" href="#pic-post"/></svg>
        <h2 id="scene-title"></h2>
        <span id="counter"></span>
      </div>
      <p id="question"></p>
      <div id="slips" role="group" aria-labelledby="scene-title question">
        ${slips.map(s=>`<button type="button" lang="ja" aria-describedby="question">${s}</button>`).join('\n        ')}
      </div>
      <div role="status" aria-atomic="true">
        <div id="response" hidden>
          <span id="feedback"></span>
          <span id="reading" lang="ja"></span> →
          <strong id="written" lang="ja"></strong>
          <p id="explanation"></p>
        </div>
      </div>
      <button id="next" type="button" hidden></button>
    </section>
    <div id="done" hidden>
      <h2 id="summary" tabindex="-1"></h2>
      <button type="button" id="again">${c.play} ↻</button>
    </div>
    <section id="paper">
      <h2>${c.prompt}</h2>
      <p>${c.sheet}</p>
      <div class="cut" lang="ja">${slips.map(s=>`<span>${s}</span>`).join('')}</div>
      <ol>
        ${cues}
      </ol>
      <div class="answer-strip">
        <h2>${c.reveal}</h2>
        <ol>
          ${answers}
        </ol>
        <strong lang="ja">き・て　　き・っ・て</strong>
        <p>${c.tip}</p>
        <small>ClearPair · ${url}</small>
      </div>
    </section>
    <details id="key">
      <summary>${c.reveal}</summary>
      <p>${c.context}</p>
      <ol>
          ${answers}
      </ol>
      <h2>${c.beat}</h2>
      <p>${c.tip}</p>
      ${timing('きて',c.short)}
      ${timing('きって',c.long)}
      <p><a href="https://ryugakuat.jp/article/20250307_en/">${c.further} ↗</a></p>
      <h2>${c.review}</h2><p>${c.partner}</p>
      <button type="button" id="print" hidden>${c.print}</button>
    </details>
    ${puzzleLink(v.lang)}
    <aside aria-labelledby="course">
      <h2 id="course"><img src="/logos/apps/clearpair-japanese.webp" width="40" height="40" alt="">${c.paid}</h2>
      <p>${c.offer}</p>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6819458905">App Store ↗<span>${v.apple}</span><b>${v.prices[0]}</b></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.japanese">Google Play ↗<span>${v.play}</span><b>${v.prices[1]}</b></a>
      </div>
      <small>${v.priceNote} <time datetime="2027-01-01">2027-01-01</time>. ${v.terms}</small>
    </aside>
  </main>
  <footer>
    <a href="${v.file}">${c.again} →</a>
    <a href="/try/${v.home==='./'?'':v.home}">${c.club} →</a>
  </footer>
  <svg width="0" height="0" aria-hidden="true"><defs>
    ${iconDefs}
  </defs></svg>
</body>
</html>
`;
}
for (const v of versions) {
  const name = new URL('../listen/'+file(v),import.meta.url);
  const html = page(v);
  if (process.argv.includes('--check')) {
    if (readFileSync(name,'utf8')!==html) throw Error('Rebuild '+file(v)+' with node tools/build-postcard.mjs');
  } else writeFileSync(name,html);
}
