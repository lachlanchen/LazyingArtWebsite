import {readFileSync, writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {editions} from '../rewind/copy.mjs';
import {coil} from '../rewind/model.mjs';

const root = new URL('../rewind/', import.meta.url);
const scene = readFileSync(new URL('scene.svg', root), 'utf8').replace('M34 120H296', coil(0));
const href = ed => ed.lang === 'en' ? './' : ed.file;
const home = 'https://lazying.art/rewind/';
const url = ed => new URL(href(ed), home).href;

function render(e) {
  const english = e.lang === 'en', simplified = e.lang === 'zh-Hans';
  const reference = english ? 'en' : 'zh';
  const cost = english ? ['US$0.99', 'US$0.99']
    : simplified ? ['SG · S$0.98', 'SG · S$1.48'] : ['NT$30 · HK$8', 'NT$33 · HK$8'];
  return `<!doctype html>
<html lang="${e.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e.title} · LazyingArt</title>
  <meta name="description" content="${e.description}">
  <link rel="canonical" href="${url(e)}">
  ${editions.map(other=>`<link rel="alternate" hreflang="${other.lang}" href="${url(other)}">`).join('\n  ')}
  <meta property="og:title" content="${e.title}">
  <meta property="og:description" content="${e.description}">
  <meta property="og:url" content="${url(e)}">
  <meta property="og:image" content="${home}frame.png">
  <meta property="og:image:alt" content="${e.track}">
  <meta name="theme-color" content="#fbf7ec">
  <link rel="stylesheet" href="film.css">
  <script type="module" src="film.mjs"></script>
</head>
<body>
<header>
  <a class="brand" href="/">LazyingArt</a>
  <nav>${editions.filter(other=>other!==e).map(other=>`<a href="${href(other)}" lang="${other.lang}">${other.name}</a>`).join('')}</nav>
</header>
<main>
  <section aria-labelledby="title">
    <p class="stamp"><span aria-hidden="true">◀◀</span> ${e.label}</p>
    <h1 id="title">${e.title}</h1>
    <p class="intro">${e.intro}</p>
    <figure>
      <figcaption><span id="state">${e.paused}</span><span id="time">0.00 s</span><span id="pos">0.00 m</span></figcaption>
      <span class="sr">${e.track}</span>
      ${scene.trim().replaceAll('\n','\n      ')}
    </figure>
    <div class="lab" id="lab" hidden>
      <div id="clues" role="group" aria-label="${e.choices}">
        <button id="force" aria-pressed="false">${e.force}</button>
        <button id="energy" aria-pressed="false">${e.energy}</button>
        <button id="old" aria-pressed="false">${e.old}</button>
      </div>
      <p id="reply" role="status">${e.hint}</p>
      <div id="question" hidden>
        <p class="ask">${e.ask}</p>
        <div class="line"><button id="left">${e.goLeft}</button><button id="right">${e.goRight}</button></div>
      </div>
      <div id="transport" hidden>
        <label for="timebar">${e.tape}</label>
        <input id="timebar" type="range" min="-10" max="100" step="1" value="0">
        <div class="line">
          <button id="play">${e.play}</button>
          <button id="origin">${e.original}</button>
          <button id="reverse">${e.reverse}</button>
        </div>
        <p>${e.test}</p>
      </div>
      <div class="tools">
        <button id="again">${e.startOver}</button>
        <button id="copy">${e.copy}</button>
      </div>
      <p id="copy-result" role="status"></p>
      <a id="plain-url" href="${url(e)}" hidden>${url(e)}</a>
    </div>
    <p id="fallback">${e.noJS}</p>
    <details>
      <summary>${e.how}</summary>
      <p>${e.fallback}</p>
      <p>${e.math}</p>
      <div class="formula">x(t) = sin(2t)<br>x(t) = −sin(2t)</div>
      <p>${e.signs}</p>
      <p>${e.finish}</p>
    </details>
  </section>
  <section class="notes">
    <h2>${e.notes}</h2>
    <div class="guides">
      <a href="https://github.com/lachlanchen/leonardsusskind/blob/main/core_classical_mechanics/one-position-two-futures.md">${e.exercise} ↗</a>
      <a href="https://learn.lazying.art/leonardsusskind-reader.html?book=classical-mechanics-theoretical-minimum&amp;lang=${reference}">${e.theory} ↗</a>
    </div>
    <small>${e.disclosure}</small>
  </section>
  <aside>
    <img width="48" height="48" alt="" src="/logos/apps/bunko.png">
    <h2>${e.read}</h2>
    <p>${e.pitch}</p>
    <a class="web" href="https://lachlan.lazying.art/Bunko/?book=physics-classical-mechanics">${e.reader} ↗</a>
    <div class="stores">
      <a href="https://apps.apple.com/app/id6815137919">App Store ↗<span>${cost[0]}</span></a>
      <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<span>${cost[1]}</span></a>
    </div>
    <small>${e.costs}</small>
  </aside>
</main>
<footer><a href="/try/${english?'':e.file}">${e.club}</a><a href="/spin/${english?'':'zh.html'}">${e.spin}</a></footer>
</body>
</html>
`;
}
for (const ed of editions) {
  const file = new URL(ed.file, root);
  const page = render(ed);
  if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8'), page, ed.file);
  else writeFileSync(file, page);
}
