// node tools/build-order.mjs [--check]
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {tableSix} from './table-six.mjs';
const pages = JSON.parse(read(new URL('./order-data.json',import.meta.url)));
const replies = JSON.parse(read(new URL('./thanks-data.json', import.meta.url)));
const base = 'https://lazying.art/yum-cha/';
const path = d => base + d.file;
const h = x => x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const line = '茶走唔走，走冰嗰杯拎走。';
const key = [1,0,1];
const terms = ['茶走','走冰','拎走','檸茶','冬天','凍','都','留低','喺度','返','少少','收工'];

function pair(d,[q,a,b],i) {
  return `    <fieldset data-correct="${key[i]}">
      <legend><span>0${i+1}</span> ${h(q)}</legend>
      <div class="pair">
        ${[a,b].map((v,k)=>`<label><input required type="radio" name="q${i}" value="${k}"><span>${h(v)}</span></label>`).join('\n        ')}
      </div>
    </fieldset>`;
}
function output(d) {
  const reply = replies.find(page => page.lang === d.lang);
  const url = path(d);
  const card = d.file.replace('.html','.png');
  const tea = `<img src="counter.svg" alt="${h(d.pic)}" width="236" height="154">`;
  const list = d.q.map(([,a,b,fact],i) =>
    `<li><b>${h([a,b][key[i]])}</b><span></span><p>${h(fact)}</p></li>`).join('\n        ');
  const shots = d.images.map((txt,i) =>
    `<figure><a href="cantonese-${i+1}.png"><img loading="lazy" width="540" height="960" src="cantonese-${i+1}.png" alt="${h(txt)}"></a><figcaption>${h(txt)}</figcaption></figure>`).join('\n      ');
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${h(d.title)} · LazyingArt</title>
  <meta name="description" content="${h(d.description)}">
  <meta property="og:title" content="${h(d.title)} · LazyingArt">
  <meta property="og:description" content="${h(d.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${base}${card}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${h(d.title)} ${line}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${url}">
  ${pages.map(p=>`<link rel="alternate" hreflang="${p.lang}" href="${path(p)}">`).join('\n  ')}
  <link rel="icon" href="counter.svg" type="image/svg+xml">
  <link rel="stylesheet" href="order.css">
  <script defer src="order.js"></script>
  <link rel="stylesheet" href="last-call.css">
  <script defer src="last-call.js"></script>
</head>
<body>
  <header>
    <a href="/" class="brand">LazyingArt</a>
    <nav aria-label="${h(d.language)}">${pages.map(p=>`<a href="${p.file}" lang="${p.lang}"${p===d?' aria-current="page"':''}>${p.short}</a>`).join('')}</nav>
  </header>
  <main>
    <section class="shopfront" aria-labelledby="title">
      <div class="awning"></div>
      <div class="sign"><div><b>${h(d.label)}</b>
        <h1 id="title">${h(d.title)}</h1>
        <p>${h(d.lead)}</p></div>
        ${tea}
      </div>
      <div class="counter">
        <p lang="yue-Hant">一杯茶走，一杯凍檸茶走冰。<br>${line}</p>
        <details class="jyut"><summary>${h(d.open)}</summary>
          <p lang="yue-Latn">jat1 bui1 caa4 zau2, jat1 bui1 dung3 ning2 caa4 zau2 bing1.<br>caa4 zau2 m4 zau2, zau2 bing1 go2 bui1 ling1 zau2.</p>
        </details>
      </div>
    </section>
    <section class="bill" aria-labelledby="slip">
      <div class="stamp"><h2 id="slip">${h(d.status)}</h2><b>${h(d.order)}</b></div>
      <form hidden autocomplete="off">
${d.q.map((q,i)=>pair(d,q,i)).join('\n')}
        <button class="send">${h(d.check)} →</button>
      </form>
      <noscript><ol>${d.q.map(([q,a,b])=>`<li>${h(q)}<br>${h(a)} / ${h(b)}</li>`).join('')}</ol></noscript>
      <details id="result" data-grade="${h(d.grade)}" data-pass="${h(d.correct)}" data-miss="${h(d.miss)}">
        <summary>${h(d.reveal)}</summary>
        <div class="serve"><b>${h(d.here)} · <span lang="yue-Hant">茶走</span></b><b>${h(d.where)} · <span lang="yue-Hant">凍檸茶</span></b></div>
        <ol>
        ${list}
        </ol>
${tableSix(d.lang,reply.slug)}
        <button class="again" hidden>↺ ${h(d.reset)}</button>
      </details>
    </section>
    <section class="tone" aria-labelledby="contrast">
      <div class="sub">${h(d.tag)}</div>
      <h2 id="contrast">${h(d.prompt)}</h2>
      <p class="example" lang="yue-Hant"><b>冬</b>天飲<b>凍</b>檸茶</p>
      <p class="roman" lang="yue-Latn">dung1 tin1 jam2 dung3 ning2 caa4</p>
      <p>${h(d.line)}</p>
      <p class="cue" hidden>${h(d.pitch)}</p>
      <p class="muted" role="status">${h(d.noaudio)}</p>
      <div class="tones">
        <button type="button" disabled><span lang="yue-Hant">冬</span> <b lang="yue-Latn">dung1</b><i></i><small>${h(d.high)}</small></button>
        <button type="button" disabled><span lang="yue-Hant">凍</span> <b lang="yue-Latn">dung3</b><i></i><small>${h(d.mid)}</small></button>
      </div>
      <a class="trial" href="https://language-agent.lazying.art/cantonese/">${h(d.try)} ↗</a>
      <small>${h(d.guide)}</small>
    </section>
    <section class="product" aria-labelledby="app">
      <div class="sub">LazyingArt · ClearPair</div>
      <h2 id="app">${h(d.app)}</h2>
      <p>${h(d.detail)}</p>
      <div class="trip">
      ${shots}
      </div>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6819458905">App Store ↗<small>${d.apple}</small></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.cantonese">Google Play ↗<small>${d.google}</small></a>
      </div>
      <small>${h(d.note)}</small>
    </section>
  </main>
  <footer>
    <a href="${d.clock}">← ${h(d.back)}</a>
    <a href="thanks${reply.slug}.html">${h(reply.nextStory)} →</a>
    <p>${h(d.refs)} · ${d.credit}</p>
    ${terms.map(t=>`<a lang="yue-Hant" href="https://words.hk/zidin/${encodeURIComponent(t)}">${t} ↗</a>`).join(' ')}
  </footer>
</body>
</html>
`;
}
for (const d of pages) {
  assert.ok(d.file.match(/^order(-[a-z]+)?\.html$/));
  assert.equal(d.q.length,key.length);
  assert.equal(d.images.length,3);
  for (const q of d.q) assert.equal(q.length,4);
  const file=new URL('../yum-cha/'+d.file,import.meta.url);
  if(process.argv.includes('--check')) assert.equal(read(file,'utf8'),output(d));
  else write(file,output(d));
}
