import { preview, puzzleLink } from './puzzle-preview.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {editions} from '../spin/light-copy.mjs';

const dir = new URL('../spin/',import.meta.url);
const svg = readFileSync(new URL('filters.svg',dir),'utf8').trim();
const page = e => 'https://lazying.art/spin/'+e.file;
const jump = e => e.locale==='en' ? '/try/' : e.locale==='zh-Hant' ? '/try/zh.html' : '/try/hans.html';

function build(e) {
  return `<!doctype html>
<html lang="${e.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${e.title} · LazyingArt</title>
  <meta name="description" content="${e.intro}">
  <link rel="canonical" href="${page(e)}">
  ${editions.map(o=>`<link rel="alternate" hreflang="${o.locale}" href="${page(o)}">`).join('\n  ')}
  <meta property="og:title" content="${e.title}">
  <meta property="og:description" content="${e.intro}">
  ${preview('light', e.locale)}
  <meta property="og:url" content="${page(e)}">
  <link rel="stylesheet" href="filters.css">
  <script type="module" src="polarizers.mjs"></script>
  <link rel="stylesheet" href="/media/puzzles/link.css">
  <script type="module" src="/media/puzzles/link.mjs"></script>
</head>
<body>
<header><a href="/">LazyingArt</a><nav aria-label="${e.nav}">${editions.filter(o=>e!==o).map(o=>`<a lang="${o.locale}" href="${o.file}">${o.lang}</a>`).join('')}</nav></header>
<main>
  <h1>${e.title}</h1>
  <p>${e.intro}</p>
  <section id="bench" aria-label="${e.tag}" data-present="false">
    <div class="labels"><span>${e.first} 0°</span><span><span id="gap">${e.none}</span><span id="mid">${e.mid}</span></span><span>${e.last} 90°</span></div>
    ${svg.replaceAll('\n','\n    ')}
    <div class="meters"><span>100%</span><span id="after">100%</span><span id="final">0%</span></div>
    <p class="sr" role="status" id="out" data-reading="${e.reading}" data-empty="${e.empty}">${e.empty}</p>
    <div id="panel" hidden>
      <button type="button" id="insert" data-insert="${e.button}" data-remove="${e.remove}">${e.button}</button>
      <label for="angle">${e.angle} <strong id="rotation">45°</strong></label>
      <input type="range" id="angle" min="0" max="90" step="1" value="45">
      <div role="group" aria-label="${e.controls}" class="presets">
        ${[0,30,45,60,90].map(d=>`<button type="button" data-deg="${d}" aria-pressed="false">${d}°</button>`).join('\n        ')}
      </div>
    </div>
    <small>${e.units} ${e.axis}</small>
  </section>
  <h2>${e.find}</h2>
  <details>
    <summary>${e.how}</summary>
    <p>${e.p1}</p><p>${e.p2}</p>
    <p class="formula">cos² θ × cos²(90° − θ)<br>= cos² θ × sin² θ<br>= ¼ sin²(2θ)</p>
    <p>${e.p3}</p>
    <a href="https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/84.36.html" rel="noreferrer">${e.demo} ↗</a>
  </details>
  ${puzzleLink(e.locale)}
  <aside>
    <h2>${e.chapter}</h2>
    <a href="https://www.youtube.com/watch?v=LBFBQr_xKEM&amp;t=3861s" rel="noreferrer">${e.video} ↗</a>
    <p>${e.read}</p>
    <a class="open" href="https://lachlan.lazying.art/Bunko/?book=physics-quantum-mechanics-stanford">${e.free} ↗</a>
    <small>${e.about}</small>
    <p>${e.offline}</p>
    <div class="stores">
      <a href="https://apps.apple.com/app/id6815137919">App Store ↗ <small>${e.app}</small></a>
      <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗ <small>${e.play}</small></a>
    </div>
  </aside>
</main>
<footer><a href="${e.spinfile}">${e.spin}</a><a href="${jump(e)}">${e.club}</a></footer>
</body>
</html>
`;
}

for (const e of editions) {
  const output = new URL(e.file,dir), html = build(e);
  if (process.argv.includes('--check')) assert.equal(readFileSync(output,'utf8'),html,e.file);
  else writeFileSync(output,html);
}
