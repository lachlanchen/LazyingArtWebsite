// node tools/build-scarf.mjs [--check]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {readMemos,textBytes,markdownZip} from './memo-files.mjs';

const here = name=>new URL(name,import.meta.url);
const editions=JSON.parse(readFileSync(here('./scarf.json')));
const base='https://lazying.art/check-the-draft/';
const slug=d=>'clock'+d.slug;
const file=d=>slug(d)+'.html';
const h=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const edition=(d,x)=>d.lang==='en'?'':x&&d.lang==='zh-Hans'?'hans.html':'zh.html';
const test=process.argv.includes('--check');
const encode=new TextEncoder();
const ids=['S01','S02','S03'];
function output(path,contents) {
  const p=here('../check-the-draft/'+path);
  if(test)assert.deepEqual(readFileSync(p),Buffer.from(contents),path);
  else writeFileSync(p,contents);
}
function cards(d) {
  return d.cards.map(([line,why,trigger,revision],i)=>`
      <article aria-labelledby="s${i}">
        <div class="label">${h(d.index)}　${ids[i]}　/　03</div>
        <h2 id="s${i}" tabindex="-1">${h(line)}</h2>
        <div class="choices" role="group" aria-labelledby="s${i}" hidden>
          ${d.choices.map((label,id)=>`<button type="button" aria-controls="note-${i}" data-choice="${id}">${h(label)}</button>`).join('')}
        </div>
        <details id="note-${i}" class="decision">
          <summary>${h(d.read)}</summary>
          <div class="margin">
            <div class="call" tabindex="-1">
              <span class="decision-yours" hidden>${h(d.you)} · <b></b></span>
              <span>${h(d.lead)} · <b>${h(d.outcome[i])}</b></span>
            </div>
            <p>${h(why)}</p>
            ${revision?`<blockquote><span>${h(d.revision)}</span>${h(revision)}</blockquote>`:''}
            <p><strong>${h(d.trigger)}</strong> ${h(trigger)}</p>
            <button class="advance" type="button" hidden>${h(i===2?d.done:d.next)} →</button>
          </div>
        </details>
      </article>`).join('');
}
function story(d) {
  return `<!doctype html>
<html lang="${d.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${h(d.scene)} ${h(d.story)}">
  <meta property="og:title" content="${h(d.title)}">
  <meta property="og:description" content="${h(d.story)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${base+file(d)}">
  <meta property="og:image" content="${base+slug(d)}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${h(d.sceneLabel)} ${h(d.title)}">
  <meta name="twitter:card" content="summary_large_image">
  <title>${h(d.title)} · LazyingArt</title>
  <link rel="canonical" href="${base+file(d)}">
  ${editions.map(x=>`<link rel="alternate" hreflang="${x.lang}" href="${base+file(x)}">`).join('\n  ')}
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="scarf.css">
  <script defer src="scarf.js"></script>
</head>
<body>
  <header><a class="brand" href="/">LazyingArt</a>
    <nav>${editions.map(x=>`<a href="${file(x)}" lang="${x.lang}" hreflang="${x.lang}"${d===x?' aria-current="page"':''}>${h(x.short)}</a>`).join('')}</nav>
  </header>
  <main>
    <section class="intro" aria-labelledby="title">
      <div class="opening">
        <div class="label">${h(d.strap)}</div>
        <h1 id="title">${h(d.heading)}</h1>
        <p>${h(d.scene)}</p>
      </div>
      <figure aria-label="${h(d.sceneLabel)}">
        <img src="clock-face.svg" width="330" height="208" alt="">
        <figcaption><time datetime="21:52">21:52</time><span>${h(d.caption)}</span></figcaption>
      </figure>
    </section>
    <section class="work">
      <p class="task">${h(d.story)}</p>${cards(d)}
      <button type="button" id="reset" hidden>↺ ${h(d.back)}</button>
    </section>
    <section id="notebook" aria-labelledby="kit">
      <div class="label">S01　·　S02　·　S03</div>
      <h2 id="kit" tabindex="-1">${h(d.kit)}</h2>
      <p>${h(d.desc)}</p>
      <p class="fields">${h(d.fields)}</p>
      <details id="pitch">
        <summary>${h(d.promptLabel)}</summary>
        <div id="brief" tabindex="0">${h([d.scene,...d.cards.map(([s],i)=>ids[i]+' · '+s),d.prompt].join('\n\n'))}</div>
        <button id="copy" type="button" hidden>${h(d.copy)}</button>
        <small role="status" id="copied" data-ok="${h(d.success)}" data-alt="${h(d.manual)}"></small>
      </details>
      <p>${h(d.files)}</p>
      <div class="links">
        <a download href="${slug(d)}.txt">${h(d.single)} ↓</a>
        <a download href="${slug(d)}.zip">${h(d.zip)} ↓</a>
      </div>
      <small>${h(d.hint)}</small>
    </section>
    <section id="app" aria-labelledby="app-title">
      <div class="label">LazyingArt　/　AiMemo</div>
      <h2 id="app-title">${h(d.steps)}</h2>
      <p>${h(d.detail)}</p>
      <div class="links">
        <a class="go" href="https://aimemo.lazying.art/">${h(d.app)} ↗</a>
        <a href="/aimemo-export/${edition(d,true)}">${h(d.manualCopy)} →</a>
      </div>
      <p>${h(d.cost)} <a href="/aimemo-plans/${edition(d,false)}">${h(d.options)} →</a></p>
      <div class="links">
        <a href="https://apps.apple.com/app/id6757573920">${h(d.ios)} ↗</a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.aimemo">${h(d.play)} ↗</a>
      </div>
    </section>
    <footer><a href="${d.lang==='en'?'./':d.companion}">${h(d.otherPuzzle)} →</a><p>${h(d.maker)}</p></footer>
  </main>
</body>
</html>
`;
}
for (const d of editions) {
  // These are fictional note records. Ship the reading copies only.
  const memos=d.cards.map(([line,reason,trigger,edit],i)=>{
    const stamp=`2027-01-01T21:5${i+2}:00+08:00`;
    const body=[d.line+' · '+line,d.rationale+' · '+reason,
      edit&&d.revision+' · '+edit,d.trigger+' · '+trigger];
    if(i===0)body.unshift(d.scene);
    return {title:ids[i]+' · '+d.titleMini+' · '+d.outcome[i],
      content:body.filter(Boolean).join('\n\n'),created_at:stamp,updated_at:stamp,
      tags:[ids[i]],status:'open',kind:'note',items:[]};
  });
  const reading=readMemos(encode.encode(JSON.stringify({data:{memos}})));
  const page=story(d).replace(/[ \t]+$/gm,'');
  assert.doesNotMatch(page,/undefined|NaN/);
  output(file(d),page);
  output(slug(d)+'.txt',textBytes(reading));
  output(slug(d)+'.zip',new Uint8Array(await markdownZip(reading).arrayBuffer()));
}
