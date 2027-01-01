import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {en,hant,hans} from './ten-copy.mjs';
import {classes} from './ten-math.mjs';
const local=f=>new URL('./'+f,import.meta.url);
const file=f=>readFileSync(local(f),'utf8').trim();
const editions=[en,hant,hans];
const link=w=>'https://lazying.art/check-the-draft/'+w.file;
const tag= `<svg class="stamp" viewBox="0 0 135 108" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" aria-hidden="true">
<path d="m9 36 37-24 69 9 13 63-40 20-66-11z" fill="#fff6df"/><path d="m9 36 63 9 43-24M72 45l16 59M32 22l61 11 6 25 15-7-6-25-62-10" fill="#f2b63e"/>
<path d="M26 72l31 4 2 9-30-4z" fill="currentColor"/><path d="m93 83 6 4 11-16" stroke="#0d6959" stroke-width="5" stroke-linecap="round"/>
<path d="M9 52L1 49m18-25-6-8m71-6 5-9" stroke="#c14621" stroke-linecap="round"/></svg>`;
const dest='target="_blank" rel="noopener noreferrer"';
function render(w){
 const label=i=>w.lang==='en'?w.pair+' '+i:'第 '+i+' '+w.pair;
 const time=(id,unit,k)=>`<label><input inputmode="numeric" type="text" autocomplete="off" aria-describedby="${id}" aria-label="${unit} ${w[k]}" placeholder="0"><span>${k==='minutes'?w.m:w.s}</span></label>`;
 const method=(n,j)=>{
  const id='err-'+n+'-'+j;
  const who=label(n)+' '+w.names[j];
  return `<div class="fields"><b>${w.names[j]}</b><div class="clock">${time(id,who,'minutes')}${time(id,who,'seconds')}</div>
      <select autocomplete="off" aria-label="${who} ${w.kind}"><option value="">${w.choose}</option>${classes.map((v,i)=>`<option value="${v}">${w.options[i]}</option>`).join('')}</select>
      <p class="invalid" id="${id}" hidden>${w.invalid}</p></div>`;
 };
 const pair=n=>`<section tabindex="-1" data-pair="${n}"><h3>${label(n)} <span class="flag"></span></h3>${method(n,0)}${method(n,1)}</section>`;
 const graphic=(name,j)=>`<div class="bar"><span>${name}</span><i><s id="bar${j}"></s></i><b id="time${j}">—</b></div>`;
 const count=(name,j)=>`<tr><th scope="row">${name}</th><td id="logged${j}">—</td><td id="removed${j}">—</td><td id="facts${j}">—</td><td id="open${j}">—</td></tr>`;
 const uiKeys=['sample','preview','back','sampleNote','current','names','count','sums','totals','scope','checked','removed','corrections','pending','faster','slower','parity','start','partial','wait','counted','left','prompt','wall','copied','fallback'];
 const ui=Object.fromEntries([...uiKeys,'wrong','occupied','loaded'].map(k=>[k,w[k]]));
 return `<!doctype html>
<html lang="${w.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${w.title} · LazyingArt</title>
<meta name="description" content="${w.desc}">
<meta property="og:title" content="${w.title}">
<meta property="og:type" content="website">
<meta property="og:description" content="${w.desc}">
<meta property="og:url" content="${link(w)}">
<link rel="canonical" href="${link(w)}">
${editions.map(e=>`<link rel="alternate" hreflang="${e.lang}" href="${link(e)}">`).join('\n')}
<link rel="icon" href="data:,">
<style>
${file('ten.css')}
</style>
</head>
<body>
<header><a class="wordmark" href="https://lazying.art/" ${dest}>LazyingArt</a>
<nav>${editions.map(e=>w===e?`<span aria-current="page" lang="${e.lang}">${e.locale}</span>`:`<a href="${link(e)}" lang="${e.lang}" ${dest}>${e.locale}</a>`).join('')}</nav></header>
<main>
 <div class="intro">
 ${tag}<p class="folio">${w.eyebrow}</p><h1>${w.line}</h1><p>${w.hook}</p>
 </div>
 <details class="guide"><summary>${w.guide}</summary><ol>${w.rules.map(r=>`<li>${r}</li>`).join('')}</ol>
 <h2>${w.severity}</h2><dl>${w.options.map((name,i)=>`<dt>${name}</dt><dd>${w.reasons[i]}</dd>`).join('')}</dl>
 </details>
 <noscript><p>${w.noJS}</p></noscript>
 <div class="work"><div class="sheet" id="sheet">
  <div class="start"><h2 id="sheet-name">${w.current}</h2><button id="sample" class="live">${w.sample}</button></div>
  <small class="warning">${w.private}</small>
  <button class="live" id="resume" type="button">${w.resume}</button>
  <small id="restored" role="status" class="warning"></small>
  <div class="paper">${Array.from({length:10},(_,n)=>pair(n+1)).join('\n  ')}</div>
  <div class="tools live">
   <button class="solid" id="add">${w.next} +</button><button id="more">${w.more}</button><a href="#summary">${w.toSummary} ↓</a>
  </div>
 </div>
 <aside id="summary" tabindex="-1">
 <div class="ticket">
  <span class="folio" id="matches">${w.count}</span><h2 id="head" aria-live="polite">${w.start}</h2>
  <p>${w.sums} · ${w.wall}</p>${w.names.map(graphic).join('')}
  <table><caption>${w.totals}</caption><thead><tr><td></td><th>${w.checked}</th><th>${w.removed}</th><th>${w.corrections}</th><th>${w.pending}</th></tr></thead><tbody>${w.names.map(count).join('')}</tbody></table>
  <small id="partial" role="status"></small>
  <small>${w.scope}</small>
  <div class="return" hidden><a href="#sheet">${w.toPairs} ↑</a><button id="return">${w.back}</button></div>
  <div class="tools live"><button class="solid" id="export">${w.export}</button><button id="print">${w.printAll}</button></div>
  <p class="jump"><a href="#memo">${w.toMemo} ↓</a></p>
 </div>
 <small>${w.note}</small>
 </aside></div>
 <div class="print-only"><h3>${w.severity}</h3><p>${w.options.join('　/　')}</p><p>${w.rules[0]} ${w.rules[1]}</p><b>${link(w)}</b></div>
 <section class="next" id="memo">
  <p class="folio">AiMemo</p>
  <h2>${w.how}</h2><p>${w.memo}</p>
  <blockquote id="message">${w.prompt}</blockquote>
  <div class="tools"><button class="live" id="copy">${w.copy}</button><a ${dest} class="solid" href="https://aimemo.lazying.art/">${w.app} ↗</a></div>
  <p role="status" id="copied"></p><p>${w.pricing} <a ${dest} href="https://lazying.art${w.plans}">${w.prices} ↗</a></p>
  <small>${w.safety}</small>
 </section>
 <footer><a ${dest} href="https://lazying.art/check-the-draft/${w.quiz==='./'?'':w.quiz}">${w.lesson} →</a></footer>
</main>
<input id="saved" type="file" accept=".csv,text/csv" hidden>
<script>
(()=>{
'use strict';
const words=${JSON.stringify(ui)};
${file('ten-math.mjs').replace(/^export /gm,'')}
${file('ten-ui.js')}
})();
</script>
</body>
</html>
`;
}
for(const w of editions) {
  assert.deepEqual(Object.keys(w).sort(),Object.keys(en).sort());
  assert.equal(w.options.length,classes.length);
  const html=render(w),path=local('../check-the-draft/'+w.file);
  if(process.argv.includes('--check'))assert.equal(html,readFileSync(path,'utf8'),w.file);
  else writeFileSync(path,html);
}
