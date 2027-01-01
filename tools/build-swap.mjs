// node tools/build-swap.mjs [--check]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {sets,practice} from '../listen/swap-engine.mjs';

const here=path=>new URL(path,import.meta.url);
const book=JSON.parse(readFileSync(here('word-swap.json'),'utf8'));
assert.deepEqual({sets,practice},{sets:book.sets,practice:book.practice});
const pairs=[...sets[0],practice,...sets[1]];
assert.equal(new Set(pairs.flat()).size,14);
for (const word of pairs.flat()) {
  const data=readFileSync(here('../listen/words/en-'+word+'.mp3'));
  assert.equal(createHash('sha256').update(data).digest('hex'),book.clips[word],word);
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const slug=d=>'swap'+d.suffix;
const base='https://lazying.art/listen/';
const file=d=>slug(d)+'.html';
const names=['play','again','busy','fail','before','mid','after','end','ask','unsure','wait','both','heard','picked','correct','wrong','clip','tally','manual','ok'];
const attrs=d=>names.map(n=>`data-${n}="${esc(d[n])}"`).join('\n      ');
const editions=book.editions;
const tape=`<span class="cassette" aria-hidden="true">
  <span class="paper"><span class="mark">L &amp; N</span><span id="seq">1 / 3</span></span>
  <span class="spools"><i></i><span class="bars"></span><i></i></span>
  <span class="bottom"><i></i><i></i></span>
</span>`;
function render(d) {
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=6808872450">
  <title>${esc(d.title)} · LazyingArt</title>
  <meta name="description" content="${esc(d.intro)}">
  <link rel="canonical" href="${base+file(d)}">
  ${editions.map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${base+file(x)}">`).join('\n  ')}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(d.title)}">
  <meta property="og:url" content="${base+file(d)}">
  <meta property="og:description" content="${esc(d.intro)}">
  <meta property="og:image" content="${base+slug(d)}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(d.title)} ${esc(d.intro)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="ln.png">
  <link rel="stylesheet" href="swap.css">
  <script type="module" src="swap.mjs"></script>
</head>
<body>
  <header>
    <a href="/">LazyingArt</a>
    <nav>${editions.map(x=>`<a href="${file(x)}" lang="${x.lang}" hreflang="${x.lang}"${x===d?' aria-current="page"':''}>${x.short}</a>`).join('')}</nav>
  </header>
  <main>
    <section class="intro">
      <div class="kicker">${esc(d.strap)}</div>
      <h1>${esc(d.heading)}</h1>
      <p>${esc(d.intro)}</p>
    </section>
    <section id="booth" hidden
      ${attrs(d)}>
      <ol id="path">${d.blocks.map(b=>`<li>${esc(b)}</li>`).join('')}</ol>
      <audio id="tape" preload="none"></audio>
      <div id="console">
        <h2 id="stage" tabindex="-1"></h2>
        <div id="listen">
          <button type="button" id="play">
            ${tape}
            <span class="key"><span id="play-icon" aria-hidden="true">▶</span><span id="label">${esc(d.play)}</span></span>
          </button>
          <div id="picks" role="group" aria-label="${esc(d.choose)}">
            <button type="button" lang="en" disabled></button>
            <button type="button" lang="en" disabled></button>
            <button type="button" disabled>${esc(d.unsure)}</button>
          </div>
        </div>
        <div id="lesson" hidden>
          <p>${esc(d.nose)}</p>
          <div class="model">
            ${practice.map(w=>`<button type="button" data-word="${w}"><span aria-hidden="true">▶</span> <span lang="en">${w}</span><small></small></button>`).join('\n            ')}
          </div>
          <button type="button" id="continue" disabled>${esc(d.ready)} →</button>
        </div>
        <p role="status" aria-atomic="true" id="hint"></p>
        <small id="hold">${esc(d.hold)}</small>
      </div>
      <div id="report" hidden>
        <h2 id="done" tabindex="-1">${esc(d.end)}</h2>
        <div id="totals"></div>
        <p>${esc(d.read)}</p>
        <a class="focus" href="#app">${esc(d.action)} · <b id="target" lang="en"></b> ↓</a>
        <p>${esc(d.replay)}</p>
        <div id="rows"></div>
        <p id="again-hint" role="status"></p>
        <button type="button" id="retry">↺ ${esc(d.another)}</button>
        <button type="button" id="copy">${esc(d.copy)}</button>
        <div id="msg" role="status"></div><a id="url" hidden></a>
      </div>
      <small class="source">${esc(d.labels)}</small>
    </section>
    <section id="alternate">
      <p>${esc(d.noscript)}</p>
      <h2>${esc(d.full)}</h2>
      ${pairs.map(pair=>`<p lang="en">${pair.map(w=>`<a href="words/en-${w}.mp3">▶ ${w}</a>`).join('　/　')}</p>`).join('\n      ')}
    </section>
    <section id="app">
      <div class="brand"><img src="ln.png" width="48" height="48" alt=""><h2>${esc(d.stores)}</h2></div>
      <div id="try" hidden>
        <strong>${esc(d.action)}</strong>
        <div id="pair" lang="en"></div>
        <p>${esc(d.step)}</p>
      </div>
      <p>${esc(d.note)}</p>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6808872450"><b>L &amp; N</b><span>${esc(d.ios)} ↗</span><span>${esc(d.price)}</span></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.landn.pro"><b>L &amp; N</b><span>${esc(d.android)} ↗</span><span>${esc(d.price)}</span></a>
      </div>
      <small>${esc(d.buy)}</small>
      <p class="secondary"><a href="https://play.google.com/store/apps/details?id=art.lazying.landn">${esc(d.try)} ↗</a></p>
      <p class="secondary"><a href="https://l-and-n.lazying.art/">${esc(d.web)} ↗</a></p>
    </section>
    <aside>
      <details><summary>${esc(d.classroom)}</summary><p>${esc(d.readout)}</p></details>
      <details><summary>${esc(d.more)}</summary><p>${esc(d.voice)}</p><p>${esc(d.misc)}</p></details>
    </aside>
  </main>
  <footer><a href="${d.home}">← ${esc(d.homeLabel)}</a></footer>
</body>
</html>
`.replace(/[ \t]+$/gm,'');
}
for (const edition of editions) {
  const html=render(edition);
  const path=here('../listen/'+file(edition));
  assert.doesNotMatch(html,/undefined|NaN/);
  if (process.argv.includes('--check')) assert.equal(readFileSync(path,'utf8'),html);
  else writeFileSync(path,html);
}
