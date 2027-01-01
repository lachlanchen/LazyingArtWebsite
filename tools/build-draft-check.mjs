// Run with node tools/build-draft-check.mjs. Supply --check for a read-only comparison.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const here = path => new URL(path, import.meta.url);
const editions = JSON.parse(readFileSync(here('./draft-data.json'), 'utf8'));
const base = 'https://lazying.art/check-the-draft/';
const url = row => base + (row.file === 'index.html' ? '' : row.file);
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const stamp = n => String(n + 1).padStart(2, '0');
function card(d,[theme,note,draft,diff,reason,edit],i) {
  assert.ok(diff ? edit && draft.includes(diff) : !edit);
  const lead = diff ? draft.indexOf(diff) : 0;
  const line = diff ? escape(draft.slice(0,lead)) + '<span class="mark">' + escape(diff) + '</span>' + escape(draft.slice(lead+diff.length)) : escape(draft);
  return `
      <article class="case" data-fix="${Boolean(diff)}" aria-labelledby="case${i}">
        <h2 tabindex="-1" id="case${i}"><span>${stamp(i)} / 05</span> ${escape(theme)}</h2>
        <section class="note">
          <h3>${d.note}</h3>
          <p>${escape(note)}</p>
        </section>
        <section class="proposal">
          <h3>${d.draft}</h3>
          <p>${line}</p>
        </section>
        <div class="choices" aria-label="${d.player}" role="group" hidden>
          <button type="button" data-choice="false">${d.go}</button>
          <button type="button" data-choice="true">${d.fix}</button>
        </div>
        <aside hidden class="answer" tabindex="-1">
          <b></b>
          <p>${escape(reason)}</p>
          ${edit ? `<p class="rewrite"><strong>${d.rewrite}</strong>${escape(edit)}</p>` : ''}
          <button type="button" class="next">${i===d.questions.length-1?d.done:d.next} →</button>
        </aside>
      </article>`;
}
function render(d) {
  const timing = {
    en:['ten.html','Writing product listings with AI? Time the fact check too.'],
    'zh-Hans':['ten-hans.html','用 AI 写商品介绍，核对完还省时间吗？'],
    'zh-Hant':['ten-zh.html','用 AI 寫商品介紹，核對完還省時間嗎？']
  }[d.lang];
  const fiction = {
    en:['clock.html', 'Fiction exercise · What colour was Dad’s scarf?'],
    'zh-Hans':['clock-hans.html', '小说编辑练习 · 爸爸的围巾是什么颜色？'],
    'zh-Hant':['clock-zh.html', '小說編輯練習 · 爸爸的圍巾是什麼顏色？']
  }[d.lang];
  assert.equal(d.questions.length,5);
  assert.deepEqual(d.questions.map(q=>Boolean(q[3])),[true,false,true,true,false]);
  const sheet = d.questions.map(([theme,note,draft],i)=>`
        <li><h3><b>${stamp(i)}</b> ${theme}</h3><p><strong>${d.note}</strong> ${escape(note)}</p>
          <p><strong>${d.draft}</strong> ${escape(draft)}</p><p class="tick">□ ${d.go}　 □ ${d.fix}</p><p class="inkline">${d.write}</p></li>`).join('');
  const key = d.questions.map(([theme,,,diff,why,edit],i)=>`
        <li><h3><b>${stamp(i)}</b> ${theme} · ${diff ? d.fix : d.go}</h3>
          <p>${diff ? '<strong>“'+escape(diff)+'”</strong> ' : ''}${escape(why)}</p>
          ${edit ? `<p><strong>${d.rewrite}</strong> ${escape(edit)}</p>` : ''}</li>`).join('');
  const langs = editions.map(other=>`<a href="${other.file==='index.html'?'./':other.file}" lang="${other.lang}" hreflang="${other.lang}"${other===d?' aria-current="page"':''}>${other.label}</a>`).join('');
  const trail = d.lang==='en'?'':'zh.html';
  const brand = `<footer><span>${d.foot}</span><span>${url(d).slice(8)}</span></footer>`;
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${d.title} · ${d.page} · LazyingArt</title>
  <meta name="description" content="${d.meta}">
  <meta property="og:title" content="${d.title}">
  <meta property="og:description" content="${d.meta}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url(d)}">
  <meta property="og:image" content="${base}card-${d.lang.toLowerCase()}.png">
  <meta property="og:image:alt" content="${escape(d.questions[0][1])} / ${escape(d.questions[0][2])}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="data:,">
  <link rel="canonical" href="${url(d)}">
  ${editions.map(other=>`<link rel="alternate" hreflang="${other.lang}" href="${url(other)}">`).join('\n  ')}
  <link rel="stylesheet" href="proof.css">
  <script type="module" src="check.mjs"></script>
</head>
<body>
  <header class="web">
    <a class="brand" href="/">LazyingArt</a><nav aria-label="Language">${langs}</nav>
  </header>
  <main>
    <div class="web">
      <div class="intro">
        <span class="kicker">${d.top}</span>
        <h1>${d.title}</h1>
        <p>${d.desc}</p>
        <noscript>${d.none}</noscript>
      </div>
      <div id="quiz" hidden data-right="${d.yes}" data-wrong="${d.no}" data-safe="${d.safe}" data-revise="${d.attention}">
        ${d.questions.map((q,i)=>card(d,q,i)).join('')}
        <article id="score" hidden>
          <h2 tabindex="-1">${d.review} <output></output></h2>
          <p>${d.final}</p>
          <button type="button" id="reset">${d.again} ↺</button>
        </article>
        <small>${d.clarity}</small>
      </div>
      <div class="print-tools">
        <button type="button" id="paper" hidden>${d.print} ↓</button>
        <a href="exercise-${d.lang.toLowerCase()}.pdf">PDF ↗</a>
        <small>${d.printhelp}</small>
      </div>
    </div>
    <div class="paper">
      <section>
        <div class="kicker">LazyingArt · ${d.aside}　1 / 2</div>
        <h2>${d.title}</h2>
        <p>${d.task}</p>
        <ol>${sheet}
        </ol>
        ${brand}
      </section>
      <section>
        <div class="kicker">LazyingArt · ${d.aside}　2 / 2</div>
        <h2>${d.answer}</h2>
        <p>${d.final}</p>
        <ol>${key}
        </ol>
        <p><strong>${d.kicker}</strong> ${d.teach}</p>
        <p class="challenge"><strong>${d.extra}</strong> ${d.sample}</p>
        ${brand}
      </section>
    </div>
    <div class="web">
      <section class="after">
        <div class="kicker">${d.kicker}</div>
        <h2>${d.more}</h2>
        <p>${d.teach}</p>
        <details>
          <summary>${d.coach}</summary>
          <blockquote>${escape(d.sample)}</blockquote>
          <button type="button" id="copy" hidden>${d.copy}</button>
          <small role="status" id="msg" data-ok="${d.copied}" data-no="${d.fail}"></small>
        </details>
        <small>${d.privacy}</small>
      </section>
      <p><a href="${timing[0]}">${timing[1]} →</a></p>
      <p><a href="${fiction[0]}">${fiction[1]} →</a></p>
      <section class="memo">
        <div class="kicker">AiMemo</div>
        <h2>${d.memo}</h2>
        <p>${d.sell}</p>
        <a class="mainlink" href="https://aimemo.lazying.art/">${d.app} ↗</a>
        <a href="/aimemo-plans/${trail}">${d.cost} →</a>
        <div class="stores"><a href="https://apps.apple.com/app/id6757573920">${d.ios} ↗</a><a href="https://play.google.com/store/apps/details?id=art.lazying.aimemo">${d.android} ↗</a></div>
      </section>
      ${brand}
    </div>
  </main>
</body>
</html>
`;
}

const check = process.argv.includes('--check');
if (!check) mkdirSync(here('../check-the-draft/'),{recursive:true});
for (const lang of editions) {
  const path=here('../check-the-draft/'+lang.file);
  const markup=render(lang).replace(/[ \t]+$/gm,'');
  if (check) assert.equal(readFileSync(path,'utf8'),markup);
  else writeFileSync(path,markup);
}
