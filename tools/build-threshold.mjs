import {readFileSync,writeFileSync} from 'node:fs';
import {deepStrictEqual} from 'node:assert/strict';

const root=new URL('../',import.meta.url);
const text=JSON.parse(readFileSync(new URL('tools/two-endings.json',root),'utf8'));
const base='https://lazying.art/try/';
const books=['shishuo-xinyu','zizhi-tongjian'];
const numbers=[8,109];
const names=['雅量第六','資治通鑑卷第一百五'];
const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const name=d=>'threshold'+d.suffix+'.html';
const path=d=>base+name(d);
const old=s=>'<span lang="zh-Hant">'+s+'</span>';
const anchor=(d,j)=>`<li>
            <b>${esc(j?d.titleB:d.titleA)}</b>
            <p>${esc(d.guides[j]).replace(names[j],old(names[j])).replace(j?'謝安得驛書':'謝公與人圍棊',old(j?'謝安得驛書':'謝公與人圍棊'))}</p>
            <a href="https://lachlan.lazying.art/Bunko/?book=${books[j]}">${esc(d.read)} · <span>${numbers[j]}</span> ↗</a>
          </li>`;

// Original readings in the publisher's public-domain Bunko editions.
// shishuo-xinyu-chunk-0387-p001, zizhi-tongjian-chunk-01451-p006.
// These page-specific glosses are separate from the reader's translations.
function html(d) {
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(d.title)} · Bunko</title>
  <meta name="description" content="${esc(d.desc)}">
  <link rel="canonical" href="${path(d)}">
${text.map(to=>'  <link rel="alternate" hreflang="'+to.lang+'" href="'+path(to)+'">').join('\n')}
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(d.title)}">
  <meta property="og:description" content="${esc(d.desc)}">
  <meta property="og:url" content="${path(d)}">
  <meta property="og:image" content="${base}threshold${d.suffix}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(d.heading+' '+d.intro)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="stylesheet" href="threshold.css">
</head>
<body>
  <header>
    <a class="brand" href="${d.club}">LazyingArt <span>/</span> Bunko</a>
    <nav aria-label="Language">${text.map(to=>'<a lang="'+to.lang+'" hreflang="'+to.lang+'" href="'+name(to)+'"'+(to.lang===d.lang?' aria-current="page"':'')+'>'+to.nav+'</a>').join('')}</nav>
  </header>
  <main>
    <article>
      <div class="cap">${esc(d.cap)}</div>
      <h1>${esc(d.heading)}</h1>
      <img class="board" src="threshold.svg" width="800" height="240" alt="">
      <p class="opening">${esc(d.intro)}</p>

      <section class="moment" aria-labelledby="board">
        <h2 id="board"><span>01</span> ${esc(d.first)}</h2>
        <p class="cite">${esc(d.titleA)} · ${old(names[0])}</p>
        <blockquote lang="zh-Hant">意色舉止，不異於常。</blockquote>
        <p>${esc(d.translateA)}</p>
      </section>
      <p class="ask">${esc(d.observe)}</p>
      <details class="reveal">
        <summary><span class="show">${esc(d.open)} ↓</span><span class="hide">↑ ${esc(d.close)}</span></summary>
        <section class="moment" aria-labelledby="door">
          <h2 id="door"><span>02</span> ${esc(d.second)}</h2>
          <p class="cite">${esc(d.titleB)} · ${old(names[1])}</p>
          <blockquote lang="zh-Hant"><span>旣罷，還內，</span><span>過戶限，</span><span>不覺屐齒之折。</span></blockquote>
          <p>${esc(d.translateB)}</p>
          <dl>${d.glossary.map(([x,y])=>'<div><dt lang="zh-Hant">'+x+'</dt><dd>'+esc(y)+'</dd></div>').join('')}</dl>
        </section>
        <p class="line">${esc(d.line)}</p>
        <p class="ask">${esc(d.question)}</p>
        <details class="compare">
          <summary>${esc(d.extra)}</summary>
          <p><span>01</span> ${old('小兒輩大破賊。')}</p>
          <p><span>02</span> ${old('小兒輩遂已破賊。')}</p>
          <p>${esc(d.note)}</p>
        </details>
      </details>
    </article>

    <section class="shelf" aria-labelledby="reader">
      <h2 id="reader">${esc(d.reading)}</h2>
      <p>${esc(d.detail)}</p>
      <ul>
        ${anchor(d,0)}
        ${anchor(d,1)}
      </ul>
      <p class="fine">${esc(d.source)}</p>
    </section>
    <section class="app" aria-labelledby="offline">
      <h2 id="offline"><img alt="" width="48" height="48" src="/logos/apps/bunko.png"> ${esc(d.paid)}</h2>
      <p>${esc(d.advice)}</p>
      <p class="size">${esc(d.size)}</p>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6815137919">App Store ↗<strong>${esc(d.prices[0])}</strong></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<strong>${esc(d.prices[1])}</strong></a>
      </div>
      <p class="fine">${esc(d.disclaimer)}</p>
    </section>
  </main>
  <footer><a href="${d.club}">← ${esc(d.back)}</a><a href="train${d.suffix}.html">${esc(d.train)} →</a></footer>
</body>
</html>
`;
}

for(const d of text) {
  const target=new URL('try/'+name(d),root);
  if(process.argv.includes('--check')) deepStrictEqual(readFileSync(target,'utf8'),html(d));
  else writeFileSync(target,html(d));
}
