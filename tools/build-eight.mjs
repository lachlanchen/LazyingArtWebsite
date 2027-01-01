// node tools/build-eight.mjs [--check]
import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {editions} from './eight-copy.mjs';
import {defs, dish} from './eight-art.mjs';
import {preview, puzzleLink} from './puzzle-preview.mjs';
import {rounds, size, total} from '../yum-cha/eight.mjs';

const root = new URL('../yum-cha/',import.meta.url);
const path = c => 'eight' + c.suffix + '.html';
const full = c => 'https://lazying.art/yum-cha/'+path(c);
const noteBook = 'https://lachlan.lazying.art/Bunko/?book=physics-statistical-mechanics';
const stores = [
  ['App Store','https://apps.apple.com/app/id6815137919'],
  ['Google Play','https://play.google.com/store/apps/details?id=art.lazying.bunko']
];
const external = 'target="_blank" rel="noopener noreferrer"';
function build(c) {
  const buttons = i => [c.equal, i ? c.either : c.named];
  const quiz = rounds.map(({ways}, i) => `
    <section class="question" data-round="${i}" ${i ? 'hidden' : ''}>
      <div class="count"><span>${c.quiz}</span> 0${i+1} / 02</div>
      <h2 tabindex="-1">${i===0?c.first:c.next}</h2>
      ${i?`<p>${c.second} ${c.eitherHint}</p>`:''}
      <div class="picks">
        ${buttons(i).map((label,k)=>`<button type="button" class="pick" data-pick="${k}">
          <b aria-hidden="true">${k?'5 · 3':'4 · 4'}</b><span>${label}</span>
          <span class="score" hidden><strong>${ways[k]}</strong> ${c.ways}</span>
        </button>`).join('\n        ')}
      </div>
      <section class="result" hidden>
        <h3 tabindex="-1"><span data-verdict></span> ${c.h[i]}</h3>
        <p>${c.why[i]}</p>
        ${i===0?`<button class="go" data-next type="button">${c.advance} →</button>`:''}
      </section>
    </section>`).join('');
  return `<!doctype html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${c.title} · LazyingArt</title>
  <meta name="description" content="${c.intro}">
  <link rel="canonical" href="${full(c)}">
  ${editions.map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${full(x)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${full(editions[0])}">
  <meta property="og:url" content="${full(c)}">
  <meta property="og:title" content="${c.title}">
  <meta property="og:description" content="${c.intro}">
  ${preview('eight', c.lang)}
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/media/puzzles/link.css">
  <link rel="stylesheet" href="eight.css">
  <script type="module" src="eight-ui.mjs"></script>
  <script type="module" src="/media/puzzles/link.mjs"></script>
</head>
<body>
${defs}
<header><a href="/">LazyingArt</a>
  <nav>${editions.map(x=>`<a href="${path(x)}" hreflang="${x.lang}" lang="${x.lang}"${x===c?' aria-current="page"':''}>${x.label}</a>`).join('')}</nav>
</header>
<main>
  <div class="ticket">
    <div class="cover">
      <div class="steamers">${dish()}${dish()}</div>
      <div class="stamp">${c.menu}</div>
      <h1>${c.title.replace('，','，<wbr>')}</h1>
      <p>${c.intro}</p>
    </div>
    <div id="table" hidden data-right="${c.right}" data-miss="${c.wrong}">${quiz}
    </div>
    <div id="paper">
      <h2>${c.first}</h2>
      <p>${c.equal} / ${c.named}</p>
      <details><summary>${c.reveal}</summary>
        <p>${c.why[0]}</p>
        <p>${c.next} ${c.why[1]}</p>
        <p>${c.bit}</p>
      </details>
    </div>
  </div>
  <section id="count" hidden>
    <div class="tag">${c.tryLabel}</div>
    <h2>${c.count}</h2>
    <p>${c.tip}</p>
    <div class="order" data-who="${c.moved}" data-yours="${c.split[0]}" data-mine="${c.split[1]}" data-me="${c.toggle}" data-you="${c.choose}">
      ${Array.from({length:size},()=>`<button type="button">${dish('har')}<span></span></button>`).join('\n      ')}
    </div>
    <div class="figures" role="status" aria-atomic="true">
      <div><span id="given" data-format="${c.namedWays}"></span><b><span id="named"></span> / ${total}</b></div>
      <div><span>${c.eitherWays}</span><b><span id="either"></span> / ${total}</b></div>
      <p id="bit" data-equal="${c.equalBit}" data-five="${c.bit}" data-other="${c.unequal}"></p>
    </div>
    <details class="matrix">
      <summary>${c.matrix}</summary>
      <p>${c.key}</p>
      <div class="squares" aria-hidden="true"></div>
      <ul>${c.legend.map((label,i)=>`<li><i class="mark${i}"></i> ${label}<b></b></li>`).join('')}</ul>
    </details>
    <button id="again" type="button">↺ ${c.restart}</button>
  </section>
  ${puzzleLink(c.lang)}
  <div class="extras">
    <details><summary>${c.math}</summary><p>${c.derivation}</p></details>
    <details><summary>${c.puzzle}</summary><p>${c.check}</p></details>
  </div>
  <section id="notes">
    <div class="tag" lang="en">Bunko · Statistical Mechanics</div>
    <h2>${c.story}</h2>
    <p>${c.read}</p>
    <a class="go" ${external} href="${noteBook}">${c.free} ↗</a>
    <p class="fine">${c.note}</p>
    <p>${c.stores}</p>
    <div class="shops">
      ${stores.map(([name,url],i)=>`<a href="${url}" ${external}>${name} ↗<span>${c.prices[i]}</span></a>`).join('\n      ')}
    </div>
    <p class="fine">${c.market}</p>
  </section>
</main>
<footer><a href="/yum-cha/${c.back}">← ${c.backText}</a><a href="/spin/light${c.suffix}.html">${c.more} →</a></footer>
</body>
</html>
`.replace(/ +>/g,'>').replace(/ +$/gm,'');
}

for (const item of editions) {
  const output = new URL(path(item),root);
  const contents = build(item);
  if (process.argv.includes('--check')) assert.equal(readFileSync(output,'utf8'),contents);
  else writeFileSync(output,contents);
}
