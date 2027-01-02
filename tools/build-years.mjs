// node tools/build-years.mjs [--check]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {puzzleLink} from './puzzle-preview.mjs';
import {words} from './years-copy.mjs';
import {stamp} from './year-stamps.mjs';
import {labels,lookup} from './years-goat.mjs';
const stem=['甲辰','乙巳','丙午','丁未'];
const icon=['dragon','snake','horse','goat'];
const scenes=[
  ['2027-02-03',2,2], ['2027-02-04',2,3], ['2027-02-05',2,3], ['2027-02-06',3,3],
  ['2025-02-02',1,0], ['2025-02-04',1,1]
];
const linkSite=c=>'https://lazying.art/years/'+c.file;
const destination = 'target="_blank" rel="noopener noreferrer"';

function html(c) {
  const extra = labels[c.lang];
  const country='https://www.hko.gov.hk/'+c.hko+'/';
  const refs = ['education/astronomy-and-time/time-service/00506-what-year-is-it-today.html',
    ...['2027/02','2025/01','2025/02'].map(v=>'gts/astron'+v.slice(0,4)+'/files/'+v.slice(0,4)+'cal'+v.slice(5)+'.pdf')];
  const prop=(n,pos)=>`<div class="prop ${pos?'chart':'wall'}">
          <span>${c.labels[pos]}</span>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100"><use href="#${icon[n]}"></use></svg>
          <div><b lang="zh-Hant">${stem[n]}</b> · ${c.animals[n]}</div>
        </div>`;
  const btn=(i)=>`<button type="button" aria-pressed="${i===2}" aria-controls="shot-${i}" data-day="${i}">${c.dates[i]}</button>`;
  const frame=(i)=>{
    const [iso,l,r]=scenes[i];
    return `<figure id="shot-${i}" data-pair="${stem[l]}-${stem[r]}">
          <figcaption><time datetime="${iso}T12:00:00+08:00">${c.dates[i]} · ${iso.slice(0,4)}</time> · ${c.at}</figcaption>
          <div class="pair">${prop(l,0)}${prop(r,1)}</div>
          <p>${c.clues[i]}</p>
        </figure>`;
  };
  return `<!doctype html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${c.title} · LazyingArt</title>
  <meta name="description" content="${c.intro}">
  <link rel="canonical" href="${linkSite(c)}">
  ${words.map(w=>`<link rel="alternate" hreflang="${w.lang}" href="${linkSite(w)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${linkSite(words[0])}">
  <meta property="og:url" content="${linkSite(c)}">
  <meta property="og:title" content="${c.title}">
  <meta property="og:description" content="${c.intro}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://lazying.art/media/puzzles/years.png">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${c.alt}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/media/puzzles/link.css">
  <link rel="stylesheet" href="years.css">
  <script type="module" src="years.mjs"></script>
  <script type="module" src="/media/puzzles/link.mjs"></script>
</head>
<body>
<svg class="symbols" aria-hidden="true" focusable="false" width="0" height="0">
  <defs>
    ${icon.map(k=>stamp(k).replace('<svg class="stamp"',`<symbol id="${k}"`).replace('</svg>','</symbol>')).join('\n    ')}
  </defs>
</svg>
<header><a class="brand" href="/">LazyingArt</a>
  <nav>${words.filter(t=>t!==c).map(t=>`<a lang="${t.lang}" hreflang="${t.lang}" href="${t.file||'./'}">${t.label}</a>`).join(' ')}</nav>
</header>
<main>
  <section id="take" aria-labelledby="title">
    <div class="clap" aria-hidden="true"></div>
    <p class="place"><time datetime="2027-02-05T12:00:00+08:00">${c.tagline}</time></p>
    <h1 id="title" tabindex="-1">${c.title}</h1>
    <p>${c.intro}</p>
    <div class="pair">${prop(2,0)}${prop(3,1)}</div>
    <div id="decision" role="group" aria-label="${c.play}" hidden>
      ${c.options.map((x,i)=>`<button type="button" data-response="${c.feedback[i]}" aria-pressed="false" aria-controls="answer">${x}</button>`).join('\n      ')}
    </div>
    <details id="answer">
      <summary>${c.jump}</summary>
      <div class="explanation">
        <h2 id="outcome" tabindex="-1" data-heading="${c.reveal}">${c.reveal}</h2>
        <p>${c.why}</p>
        <p>${c.gap}</p>
      </div>
      <div id="days">
        <h3 id="shoot">${c.action}</h3>
        <div id="switch" hidden>
          <div class="options" role="group" aria-labelledby="shoot y27">
            <b id="y27">2027</b>${[0,1,2,3].map(btn).join('')}
          </div>
          <p id="rewind">${c.twist}</p>
          <div class="options" role="group" aria-labelledby="rewind y25">
            <b id="y25">2025</b>${[4,5].map(btn).join('')}
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true">
        ${scenes.map((_,i)=>frame(i)).join('\n        ')}
        </div>
        <p class="fine">${c.caveat}</p>
        <button id="again" type="button" hidden>${c.reset} ↑</button>
      </div>
    </details>
    <a href="#yang" class="shortcut">${extra.jump}</a>
    ${puzzleLink(c.lang)}
  </section>
  ${lookup(c.lang)}
  <section class="read" aria-labelledby="app">
    <p class="by"><img src="/logos/apps/lazyoracle.png" width="32" height="32" alt="">LazyOracle</p>
    <h2 id="app">${c.app}</h2>
    <p>${c.reading}</p>
    <a class="try" href="https://oracle.lazying.art/" ${destination}>${c.trial}</a>
    <p class="fine">${c.limits}</p>
    <h3>${extra.app}</h3>
    <p>${extra.extra}</p>
    <a class="try" href="https://play.google.com/store/apps/details?id=art.lazying.lazyoracle" ${destination}>${extra.cost}</a>
    <p class="fine">${extra.tax}</p>
    <a href="/products/#lazyoracle">${c.view} →</a>
  </section>
  <section class="references" aria-labelledby="hko">
    <h2 id="hko">${c.docs}</h2>
    ${refs.map((f,i)=>`<a href="${country+f}" ${destination}>${c.ref[i]}${i?' (PDF)':''} ↗</a>`).join('\n    ')}
  </section>
</main>
<footer><a href="/yum-cha/eight${['','-zh','-hans'][words.indexOf(c)]}.html">${c.next} →</a></footer>
</body>
</html>
`;
}
for(const c of words) {
  const output = new URL('../years/'+(c.file||'index.html'),import.meta.url);
  const contents=html(c).replace(/ +$/gm,'');
  if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),contents);
  else writeFileSync(output,contents);
}
