import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {inputs,curves} from './leaf-colour.mjs';
import {colours} from '../try/leaf-colours.mjs';

const root=new URL('../',import.meta.url);
const get=n=>readFileSync(new URL(n,root),'utf8');
const copy=JSON.parse(get('tools/leaf-copy.json'));
const leaf=get('try/paper-leaf.svg').trim();
const base='https://lazying.art/try/';
const book='https://lachlan.lazying.art/Bunko/?book=colour-decoration-of-architecture-pg58840';
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const named=d=>'leaf'+d.suffix+'.html';
const link=d=>base+named(d);
const samples=curves();

function figure(label,percent) {
  const [l,r]=colours[percent];
  const picture=leaf.replaceAll('dye','copy'+percent);
  return `<figure style="--left:${l};--right:${r}">${picture}<figcaption>${esc(label)}<br><code>${l} · ${r}</code></figcaption></figure>`;
}

function plot(d) {
  const graph=k=>samples.filter((r,i)=>i%2===0).map(([w,a,b])=>
    [(w-360)+55,Math.round(164-(k===1?a:b)*144)].join(',')).join(' ');
  return `<svg viewBox="0 0 550 210" class="plot" role="img" aria-label="${esc(d.plot)}">
    <g stroke="currentColor" stroke-opacity=".2">
      <path d="M55 20H525 M55 92H525 M55 164H525"/>
      ${[400,500,600,700,800].map(n=>'<path d="M'+(n-305)+' 20v150"/>').join('')}
    </g>
    <g text-anchor="middle" font-size="17" fill="currentColor">
      ${[400,500,600,700,800].map(n=>'<text y="191" x="'+(n-305)+'">'+n+'</text>').join('')}
      <text x="27" y="28">100%</text><text x="27" y="98">50%</text><text x="27" y="165">0%</text><text x="529" y="191">nm</text>
    </g>
    <polyline stroke="#146c57" stroke-width="3.6" fill="none" points="${graph(1)}"/>
    <polyline stroke="#993f18" stroke-width="3.6" fill="none" stroke-dasharray="9 6" points="${graph(2)}"/>
  </svg>`;
}

function html(d) {
  const names=['EN','繁體','简体'];
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(d.title)} · ${esc(d.both)} · LazyingArt</title>
  <meta name="description" content="${esc(d.hook)}">
  <link rel="canonical" href="${link(d)}">
${copy.map(x=>'  <link rel="alternate" hreflang="'+x.lang+'" href="'+link(x)+'">').join('\n')}
  <meta property="og:title" content="${esc(d.cover+' '+d.small)}">
  <meta property="og:description" content="${esc(d.hook)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${link(d)}">
  <meta property="og:image" content="${base}leaf${d.suffix}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(d.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="stylesheet" href="leaf.css">
  <script type="module" src="leaf.mjs"></script>
</head>
<body>
  <header>
    <a class="brand" href="/">LazyingArt</a>
    <nav aria-label="${esc(d.nav)}">${copy.map((x,i)=>'<a href="'+named(x)+'" lang="'+x.lang+'"'+(x.lang===d.lang?' aria-current="page"':'')+'>'+names[i]+'</a>').join('')}</nav>
  </header>
  <main>
    <section class="puzzle">
      <p class="sup">${esc(d.label)}</p>
      <h1>${esc(d.title)}</h1>
      <p class="first">${esc(d.first)}</p>
      <div class="plate">
        <div id="sheet" role="img" aria-label="${esc(d.alt)}" data-day="${esc(d.alt)}" data-night="${esc(d.alt2)}" data-mix="${esc(d.sample)}">
          ${leaf}
        </div>
        <div id="panel" hidden>
          <div class="limits">
            <span>${esc(d.day)}</span><output for="blend" id="mix" aria-live="off" aria-label="${esc(d.input)}">0%</output><span>${esc(d.lamp)}</span>
          </div>
          <input aria-label="${esc(d.input)}" id="blend" type="range" min="0" max="100" value="0" step="1">
          <button id="toggle" data-go="${esc(d.go)}" data-again="${esc(d.again)}" type="button">${esc(d.go)}</button>
          <p id="message" role="status" data-base="${esc(d.base)}" data-diff="${esc(d.diff)}" data-mix="${esc(d.mix)}" data-same="${esc(d.mixEqual)}">${esc(d.base)}</p>
          <div class="values">
            <span>${esc(d.left)} <code id="left">${colours[0][0]}</code></span>
            <span>${esc(d.right)} <code id="right">${colours[0][1]}</code></span>
          </div>
        </div>
        <p id="hint">${esc(d.fallback)}</p>
        <details id="paper">
          <summary>${esc(d.reveal)}</summary>
          <div class="pair">${figure(d.day,0)}${figure(d.lamp,100)}</div>
          <p>${esc(d.alt2)}</p>
        </details>
      </div>
      <div class="end">
        <span>${esc(d.eye)}</span>
        <button type="button" id="copy" hidden data-done="${esc(d.copied)}">${esc(d.copy)}</button>
        <input id="fallback" readonly hidden aria-label="${esc(d.copy)}">
      </div>
    </section>

    <section class="note">
      <h2>${esc(d.detail)}</h2>
      <p>${esc(d.what)}</p>
      <details>
        <summary>${esc(d.formula)}</summary>
        <p>${esc(d.clarify)}</p>
        <figure>
          <figcaption>${esc(d.fraction)} <span class="key left">${esc(d.left)}</span> <span class="key right">${esc(d.right)}</span></figcaption>
          ${plot(d)}
        </figure>
        <table>
          <thead><tr><th scope="col">${esc(d.line)}</th><th scope="col">${esc(d.left)}</th><th scope="col">${esc(d.right)}</th></tr></thead>
          <tbody>${[510,560,650].map(n=>'<tr><th scope="row">'+n+' nm</th>'+samples[n-360].slice(1).map(x=>'<td>'+(100*x).toFixed(1)+'%</td>').join('')+'</tr>').join('')}</tbody>
        </table>
        <a href="#sources">${esc(d.math)} ↓</a>
      </details>
    </section>

    <section class="reader">
      <p class="sup">1914　·　James Ward</p>
      <h2>${esc(d.workshop)}</h2>
      <p>${esc(d.ward)}</p>
      <a class="book" href="${book}"><span lang="en">Colour Decoration of Architecture</span><strong>${esc(d.chapter)} ↗</strong></a>
      <p>${esc(d.where)}</p>
      <p class="fine">${esc(d.bookmeta)} <a href="https://www.gutenberg.org/files/58840/58840-h/58840-h.htm#ill_13">${esc(d.plate)} ↗</a></p>
      <div class="offer">
        <h3><img src="/logos/apps/bunko.png" width="42" height="42" alt="">${esc(d.app)}</h3>
        <p>${esc(d.sell)}</p>
        <div class="stores">
          <a href="https://apps.apple.com/app/id6815137919">App Store ↗<strong>${esc(d.prices[0])}</strong></a>
          <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<strong>${esc(d.prices[1])}</strong></a>
        </div>
        <p class="fine">${esc(d.disclaimer)}</p>
      </div>
    </section>
    <section class="note">
      <h2>${esc(d.think)}</h2>
      <p>${esc(d.try)}</p>
      <h3>${esc(d.lab)}</h3>
      <p>${esc(d.machine)}</p>
      <a href="https://github.com/lachlanchen/OpenHI">OpenHI · GitHub ↗</a>
    </section>
    <details id="sources">
      <summary>${esc(d.cite)}</summary>
      <p>${esc(d.notes)}</p>
      <p>${esc(d.accuracy)}</p>
      <p><a href="leaf-reflectance.csv" download>${esc(d.paper)} · CSV</a><br><a href="https://github.com/lachlanchen/LazyingArtWebsite/blob/main/tools/leaf-colour.mjs">${esc(d.calc)} · JS ↗</a></p>
      <p>${esc(d.source)}</p>
      <ul>
        ${inputs.map(([,,doi,title])=>'<li lang="en"><a href="https://doi.org/'+doi+'">'+esc(title)+'</a></li>').join('\n        ')}
      </ul>
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://cie.co.at/eilvterm/17-23-008">${esc(d.foot)}</a> · <a href="https://www.w3.org/TR/css-color-4/#color-conversion-code">CSS Color 4</a>
    </details>
  </main>
  <footer><a href="${d.club}">← ${esc(d.back)}</a><a href="/spin/light${d.suffix}.html">${esc(d.next)} →</a></footer>
</body>
</html>
`;
}
for(const lang of copy) {
  const target=new URL('try/'+named(lang),root);
  if(process.argv.includes('--check')) assert.equal(readFileSync(target,'utf8'),html(lang));
  else writeFileSync(target,html(lang));
}
