import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../try/', import.meta.url);
const editions = JSON.parse(readFileSync(new URL('brothers.json', import.meta.url), 'utf8'));
const base = 'https://lazying.art/try/';
const file = lang => `brothers${lang.suffix}.html`;
const book = 'https://lachlan.lazying.art/Bunko/?book=shishuo-xinyu';
const stores = [
  ['App Store', 'https://apps.apple.com/app/id6815137919'],
  ['Google Play', 'https://play.google.com/store/apps/details?id=art.lazying.bunko']
];

// 《世說新語》, 言語第二 11–12. Bunko edition c0004p01-ab7f2e9a76a1.json.
// These four quoted lines stay in their original script across editions.
const original = [
  ['戰戰惶惶，汗出如漿。', '戰戰慄慄，汗不敢出。'],
  ['酒以成禮，不敢不拜。', '偷本非禮，所以不拜。']
];
function reveal(t, i) {
  const [older, younger] = original[i];
  const n = i + 1;
  return `<section aria-labelledby="q${n}">
      <div class="number"><b>0${n}</b> ${t.book} · ${t.chapter}</div>
      <h${n} id="q${n}">${i ? t.title2 : t.title1}</h${n}>
      <p>${i ? t.second : t.intro}</p>
      <div class="line">
        <b>${t.roles[0]}</b>
        <q lang="lzh-Hant">${older}</q>
        <span>${i ? t.respect : t.first}</span>
      </div>
      <p>${i ? t.ask : t.prompt}</p>
      <details class="answer">
        <summary>
          <span>${t.roles[1]}</span>
${i ? '' : `          <span class="blank" lang="lzh-Hant">戰戰慄慄，<span aria-hidden="true">□□□□</span><span class="sr" lang="${t.lang}">${t.fill}</span>。</span>\n`}          <b>${t.taps[i]}</b>
        </summary>
        <div class="reply">
          <q lang="lzh-Hant">${younger}</q>
          <span>${i ? t.reply : t.punch}</span>
        </div>
      </details>
    </section>`;
}

function page(t) {
  const self = base + file(t);
  const languages = editions.map(d => `<a href="${file(d)}" lang="${d.lang}"${d === t ? ' aria-current="page"' : ''}>${d.label}</a>`).join('');
  const title = `${t.title1} · ${t.book} · Bunko`;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${t.intro} ${t.prompt}">
  <link rel="canonical" href="${self}">
  ${editions.map(d => `<link rel="alternate" hreflang="${d.lang}" href="${base}${file(d)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${base}brothers.html">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${t.title}">
  <meta property="og:description" content="${t.intro}">
  <meta property="og:url" content="${self}">
  <meta property="og:image" content="${base}brothers${t.suffix}.png">
  <meta property="og:image:alt" content="${t.title1} 戰戰惶惶，汗出如漿。 戰戰慄慄，${t.fill}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="apple-itunes-app" content="app-id=6815137919">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="stylesheet" href="brothers.css">
</head>
<body>
<header>
  <a href="#offline" class="app"><img src="/logos/apps/bunko.png" width="28" height="28" alt="">Bunko <span>${t.buy} ↓</span></a>
  <nav aria-label="${t.switcher}">${languages}</nav>
</header>
<main>
  <article aria-label="${t.title}">
    ${reveal(t, 0)}
    ${reveal(t, 1)}
    <div class="source">
      <small>${t.note}</small>
      <a href="${book}">${t.full} ↗</a>
      <p>${t.fulltip}</p>
    </div>
  </article>
  <aside id="offline" aria-labelledby="take">
    <h2 id="take">${t.sell}</h2>
    <p>${t.pitch}</p>
    <div class="stores">${stores.map(([s,u],i) => `<a href="${u}">${s} ↗<span>${t.amounts[i]}</span></a>`).join('')}</div>
    <small>${t.detail}</small>
    <details class="tour">
      <summary>${t.show}</summary>
      <div class="screens">
        ${[2,0].map((id,i) => `<figure><figcaption>${t.captions[i]}</figcaption><img loading="lazy" src="bunko-iphone-${id}.webp" width="600" height="1300" alt="${t.alt[i]}"></figure>`).join('\n        ')}
      </div>
      <small>${t.credit}</small>
    </details>
  </aside>
</main>
<footer>
  <a href="${t.home}">← ${t.another}</a>
  <a href="threshold${t.suffix}.html">${t.more} →</a>
</footer>
</body>
</html>
`;
}

for (const t of editions) {
  const path = new URL(file(t), root);
  const html = page(t);
  if (process.argv.includes('--check')) assert.equal(readFileSync(path, 'utf8'), html);
  else writeFileSync(path, html);
}
