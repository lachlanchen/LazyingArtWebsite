// node tools/build-printshop.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs';
import {subjects, backgrounds} from '../listen/printshop.mjs';
const from = name => new URL(name, import.meta.url);
const copy = JSON.parse(readFileSync(from('printshop-copy.json'), 'utf8'));
const print = readFileSync(from('printshop-scene.svg'), 'utf8').trim();
const url = 'https://lazying.art/listen/';
const filename = c => 'printshop' + c.suffix + '.html';
const ko = s => s.replace(/[ㄱ-ㅎㅏ-ㅣ가-힣]+/g, '<span lang="ko">$&</span>');
const keys = [...subjects, ...backgrounds];
const latin = ['gong','gung','non','nun'];
for (const c of copy) {
  const path = filename(c);
  const nav = copy.map(d => `<a lang="${d.lang}" hreflang="${d.lang}" href="${filename(d)}"${d === c ? ' aria-current="page"' : ''}>${d.name}</a>`);
  const langs = copy.map(d => `<link rel="alternate" hreflang="${d.lang}" href="${url}${filename(d)}">`);
  const tiles = keys.map((w,i) => `<button type="button" data-key="${w}"><b lang="ko">${w}</b><small>${latin[i]}</small></button>`);
  const lots = c.switches.map((s,i) => `<fieldset><legend>${s}</legend><div class="choices">${tiles.slice(2*i,2*i+2).join('')}</div></fieldset>`);
  const labels = c.scenes.map((s,i) => `<span${i===0?'':' hidden'}>${s}</span>`);
  const prompts = c.scenes.map((s,i) => `data-order${i}="${s}"`);
  const words = keys.map((w,i) => `<div class="list"><dt lang="ko">${w}</dt><dd>${c.labels[i]}<span>${latin[i]}</span></dd></div>`);
  const file = from('../listen/' + path);
  const page = `<!doctype html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${c.title} ${c.head} · LazyingArt</title>
  <meta name="description" content="${c.intro} ${c.hint}">
  <meta name="apple-itunes-app" content="app-id=6819458905">
  <link rel="canonical" href="${url}${path}">
  ${langs.join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${url}printshop.html">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="LazyingArt">
  <meta property="og:url" content="${url}${path}">
  <meta property="og:title" content="${c.title} ${c.head}">
  <meta property="og:description" content="${c.intro} ${c.hint}">
  <meta property="og:image" content="${url}printshop.png">
  <meta property="og:image:alt" content="${c.alt}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="printshop.css">
  <script type="module" src="printshop.mjs"></script>
</head>
<body>
<header><a href="/">LazyingArt</a><nav>${nav.join('')}</nav></header>
<main>
  <div class="intro"><h1>${c.title}</h1><p>${c.intro}</p></div>
  <section id="press" aria-labelledby="order" hidden>
    <div class="bill"><span>${c.order}</span><span class="step" data-done="${c.done}"></span></div>
    <h2 id="order" tabindex="-1" ${prompts.join(' ')} data-finish="${c.end}"></h2>
    <figure data-scene="0">
      ${print}
      <figcaption>${labels.join('')}</figcaption>
    </figure>
    <div class="switches">${lots.join('\n      ')}</div>
    <div class="hidden" role="status" data-hit="${c.hit}"></div>
    <button class="advance" type="button" data-next="${c.next}" data-last="${c.last}" hidden></button>
    <p class="hint">${ko(c.hint)}</p>
    <div class="complete" hidden><a class="free" href="#sound">${c.compare} ↓</a><button class="reset" type="button">${c.again}</button></div>
  </section>
  <section class="learn">
    <h2>${c.intro2}</h2>
    <dl>${words.join('\n      ')}</dl>
    <p>${ko(c.pron)} ${ko(c.meanings)}</p>
    <hr>
    <h2 id="sound">${c.compare}</h2><p>${ko(c.pick)}</p>
    <a class="free" href="https://language-agent.lazying.art/korean/?web=1" target="_blank" rel="noopener noreferrer">${c.try} ↗</a>
  </section>
  <aside aria-labelledby="courses">
    <h3 id="courses">${c.sell}</h3>
    <div class="stores">
      <a href="https://apps.apple.com/app/id6819458905">${c.apple}<span>${c.cost}</span></a>
      <a href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.korean">${c.play}<span>${c.cost2}</span></a>
    </div>
    <p>${c.terms}</p>
  </aside>
</main>
<footer><a href="kana${c.suffix}.html">${c.back} →</a><a href="${c.suffix ? c.suffix.slice(1)+'.html' : './'}#other">ClearPair ↗</a></footer>
</body>
</html>
`;
  if (process.argv.includes('--check')) {
    if (readFileSync(file,'utf8') !== page) throw Error(path);
  } else writeFileSync(file, page);
}
