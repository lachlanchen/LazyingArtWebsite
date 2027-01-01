import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { openPageLinksInNewTabs } from './page-link-policy.mjs';

const out = new URL('../first-pulse/', import.meta.url);
const base = 'https://lazying.art/first-pulse/';
const editions = [
  {
    lang:'en', label:'EN', file:'index.html',
    title:'Change from Em to Am on guitar', heading:'Keep two fingers together.',
    tip:'Stay on fret 2. Move your middle and ring fingers one string towards the thin E. Add your index finger on B at fret 1.',
    kicker:'Guitar practice', language:'Languages', labelBoard:'One way to play Em and Am in standard tuning',
    where:'Thick E on the left · ○ open · × skip', fingers:['Index', 'Middle', 'Ring'],
    em:'Em · 2 on A, 3 on D. Strum all six strings.',
    am:'Am · 2 on D, 3 on G, 1 on B. Strum from A.',
    now:'Now', prep:'Ready', move:'Move to', toAm:'Show Am →', toEm:'← Show Em', count:'Count in · get Em ready',
    silent:'Silent · 60 beats per minute', start:'Start 20 s', again:'Play again', stop:'Stop',
    bar:'Bar {n} of 4', done:'Done · Did you land on one?',
    timing:'Count four beats to start. Strum on one. On four, the diagram shows the next shape so you can move before you strum again.',
    fallback:'Try four bars at one beat per second. The string and fret numbers below work without the moving diagram.',
    diagram:'Low to high', fret:'Fret',
    hear:'Hear it in Musia', intro:'Open First Pulse, choose Play beside Tap, then press ▶. Scroll to Current chord to see what comes next.',
    web:'Free web exercise', time:'22 s with sound', apps:'Get Musia', price:['US$2.99','US$2.99'],
    caption:'First Pulse on Mac · View full size',
    alt:'Musia on Mac at 0:06 with Em under your fingers, Am coming next and Set A ready to click.',
    practice:'Loop the four seconds around the change.',
    step1:'In First Pulse on Mac, click <b>Set A</b> at <b>0:06</b> and <b>Set B</b> at <b>0:10</b>.',
    step2:'Count “three, four” on Em, then strum Am on “one”. At full speed you get another try every four seconds.',
    product:'Slow down as needed. Tap mode checks your timing. Musia doesn’t listen to or grade your guitar playing.',
    note:'US prices checked 1 Jan 2027. One purchase per platform. Local prices apply. Streaming songs requires internet.',
    footer:'More from LazyingArt', strings:'Strings'
  },
  {
    lang:'zh-Hant', label:'繁體', file:'zh.html',
    title:'吉他從 Em 換到 Am', heading:'兩根手指一起走。',
    tip:'中指和無名指留在第 2 格，一起往細弦的方向移一條弦。食指再按住 B 弦第 1 格。',
    kicker:'吉他練習', language:'語言', labelBoard:'標準調弦下，Em 和 Am 的一種按法',
    where:'左邊是最粗的 E 弦 · ○ 空弦 · × 不彈', fingers:['食指','中指','無名指'],
    em:'Em · 中指按 A，無名指按 D。刷六條弦。',
    am:'Am · 中指按 D，無名指按 G，食指按 B。從 A 弦開始刷。',
    now:'現在', prep:'預備', move:'換到', toAm:'換到 Am →', toEm:'← 換回 Em', count:'預備四拍 · 先按好 Em',
    silent:'無聲練習 · 每分鐘 60 拍', start:'開始 20 秒練習', again:'再試一次', stop:'停止',
    bar:'第 {n} 小節，共 4 小節', done:'完成！換好時剛好數到一嗎？',
    timing:'先數四拍。第一拍刷一下。第四拍圖上就會出現下一個和弦，趁這一拍換好位置，再數到一就刷。',
    fallback:'一秒一拍，練四個小節。可以照下方的弦名和格數練習。',
    diagram:'從粗弦到細弦', fret:'格數',
    hear:'在 Musia 聽聽看', intro:'打開 First Pulse，選 Tap 旁邊的 Play，再按 ▶。往下看 Current chord，就能先看到下一個和弦。',
    web:'免費網頁練習', time:'22 秒有聲示範', apps:'下載 Musia', price:['HK$22 · NT$90','HK$23 · NT$100'],
    caption:'Mac 版 First Pulse · 查看大圖',
    alt:'Mac 版 Musia 停在 0:06，畫面顯示 Em 指法與下一個和弦 Am，左邊可以按 Set A。',
    practice:'只練換和弦前後的四秒。',
    step1:'在 Mac 版打開 First Pulse，<b>0:06</b> 按 <b>Set A</b>，<b>0:10</b> 按 <b>Set B</b>。',
    step2:'按著 Em 數「三、四」，數到「一」就刷 Am。原速播放，每四秒就能再試一次。',
    product:'跟不上就放慢。Tap 模式只看點按的時間，不收音，也不評分吉他演奏。',
    note:'香港及台灣價格查於 2027 年 1 月 1 日。各平台分開買斷，以當地商店為準。串流歌曲需要網路。',
    footer:'更多 LazyingArt 作品', strings:'弦名'
  },
  {
    lang:'zh-Hans', label:'简体', file:'hans.html',
    title:'吉他从 Em 换到 Am', heading:'两根手指一起走。',
    tip:'中指和无名指留在第 2 品，一起往细弦的方向移一根弦。食指再按住 B 弦第 1 品。',
    kicker:'吉他练习', language:'语言', labelBoard:'标准调弦下，Em 和 Am 的一种按法',
    where:'左边是最粗的 E 弦 · ○ 空弦 · × 不弹', fingers:['食指','中指','无名指'],
    em:'Em · 中指按 A，无名指按 D。扫六根弦。',
    am:'Am · 中指按 D，无名指按 G，食指按 B。从 A 弦开始扫。',
    now:'现在', prep:'预备', move:'换到', toAm:'换到 Am →', toEm:'← 换回 Em', count:'预备四拍 · 先按好 Em',
    silent:'无声练习 · 每分钟 60 拍', start:'开始 20 秒练习', again:'再试一次', stop:'停止',
    bar:'第 {n} 小节，共 4 小节', done:'完成！换好时刚好数到一吗？',
    timing:'先数四拍。第一拍扫一下。第四拍图上就会出现下一个和弦，趁这一拍换好位置，再数到一就扫。',
    fallback:'一秒一拍，练四个小节。可以照下方的弦名和品数练习。',
    diagram:'从粗弦到细弦', fret:'品数',
    hear:'在 Musia 里听听看', intro:'打开 First Pulse，选 Tap 旁边的 Play，再按 ▶。往下看 Current chord，就能提前看到下一个和弦。',
    web:'免费网页练习', time:'22 秒有声示范', apps:'下载 Musia', price:['SG · S$3.98','SG · S$3.99'],
    caption:'Mac 版 First Pulse · 查看大图',
    alt:'Mac 版 Musia 停在 0:06，画面显示 Em 指法和下一个和弦 Am，左边可以按 Set A。',
    practice:'只练换和弦前后的四秒。',
    step1:'在 Mac 版打开 First Pulse，<b>0:06</b> 按 <b>Set A</b>，<b>0:10</b> 按 <b>Set B</b>。',
    step2:'按住 Em 数“三、四”，数到“一”就扫 Am。原速播放，每四秒就能再试一次。',
    product:'跟不上就放慢。Tap 模式只看点按的时间，不收音，也不给吉他演奏打分。',
    note:'新加坡价格查于 2027 年 1 月 1 日。各平台单独买断，以当地商店为准。在线播放歌曲需要网络。',
    footer:'更多 LazyingArt 作品', strings:'弦名'
  }
];

const strings = ['E', 'A', 'D', 'G', 'B', 'e'];
const shapes = {
  Em: {frets:[0,2,2,0,0,0], fingers:[0,2,3,0,0,0]},
  Am: {frets:[-1,0,2,2,1,0], fingers:[0,0,2,3,1,0]}
};
const x = i => 48 + 52*i;
const path = ed => ed.file === 'index.html' ? './' : ed.file;
const external = ed => new URL(path(ed),base).href;

const listening = {
  en: {
    label:'Musia · Listening break', heading:'What if you hit the thick E?',
    lead:'Hold the same Am shape. Start one strum on the fifth string and the other on the sixth.',
    compare:'Play a strum', bass:'Lowest note only', up:'Up an octave',
    five:'From A', six:'From low E', notes:'Low to high', explain:'Still A minor. The thick string adds another E below the A. The E after the slash tells you which note is in the bass.',
    tip:'Two synthesised strums. Try the higher octave on small speakers.',
    hint:'× skip · 0 open · 1, 2 fret numbers', blocked:'No sound available. Try the two shapes on your guitar.'
  },
  'zh-Hant': {
    label:'Musia · 聽力練習', heading:'多刷了最粗的 E 弦呢？',
    lead:'左手維持 Am 的按法。一次從第 5 弦開始刷，一次從第 6 弦開始刷。',
    compare:'聽聽兩種刷法', bass:'只聽最低音', up:'升高八度',
    five:'從 A 弦開始', six:'從粗 E 弦開始', notes:'從低到高', explain:'還是 A 小和弦。多刷一條弦，A 的下方就多了一個 E。斜線後的 E 表示最低音是 E。',
    tip:'兩段合成音示範。用手機喇叭聽不清楚，可以升高八度。',
    hint:'× 不彈 · 0 空弦 · 1、2 是格數', blocked:'暫時無法播放。試試在吉他上刷這兩個和弦。'
  },
  'zh-Hans': {
    label:'Musia · 听力练习', heading:'多扫了最粗的 E 弦呢？',
    lead:'左手保持 Am 的指法。一次从第 5 弦开始扫，一次从第 6 弦开始扫。',
    compare:'听听两种扫弦', bass:'只听最低音', up:'升高八度',
    five:'从 A 弦开始', six:'从粗 E 弦开始', notes:'从低到高', explain:'还是 A 小和弦。多扫一根弦，A 的下方就多了一个 E。斜线后的 E 表示最低音是 E。',
    tip:'两段合成音示范。用手机外放听不清楚，可以升高八度。',
    hint:'× 不弹 · 0 空弦 · 1、2 是品数', blocked:'暂时无法播放。试试在吉他上弹这两个和弦。'
  }
};

function ear(e) {
  const l = listening[e.lang];
  const card = (name, fret, words) => `<div class="voicing">
      <b>${name}</b>
      <code><strong>${fret}</strong>02210</code>
      <span class="notes"><span class="sr">${l.notes}</span>${fret === '0' ? 'E ' : ''}A E A C E</span>
      <button type="button" disabled aria-label="${name} · ${words}"><span aria-hidden="true">▶</span> ${words}</button>
    </div>`;
  return `<section id="bass" aria-labelledby="question">
  <div>
    <div class="label">${l.label}</div>
    <h2 id="question">${l.heading}</h2>
    <p>${l.lead}</p>
    <p class="answer">${l.explain}</p>
  </div>
  <div>
    <div class="cards" role="group" aria-label="${l.compare}">
      ${card('Am', '×', l.five)}
      ${card('Am/E', '0', l.six)}
    </div>
    <small>${l.hint}</small>
    <div class="tone-options">
      <label><input type="checkbox" id="alone" disabled> ${l.bass}</label>
      <label><input type="checkbox" id="octave" disabled> ${l.up}</label>
    </div>
    <small role="status" data-blocked="${l.blocked}">${l.tip}</small>
    <noscript><p>${l.blocked}</p></noscript>
  </div>
</section>`;
}

function markers(shape) {
  const row = shapes[shape];
  return row.frets.map((fret,i) => {
    if (fret > 0) return '';
    if (fret === 0) return '<circle cx="' + x(i) + '" cy="37" r="4.5"/>';
    return '<path d="M43 32l10 10m-10 0 10-10"/>';
  }).join('');
}

// One moving group keeps fingers 2 and 3 on the second fret throughout.
function diagram() {
  const lanes = strings.map((name,i) =>
    `<text x="${x(i)}" y="20">${name}</text><path d="M${x(i)} 53v157" stroke-width="${3.5-i*0.37}"/>`).join('');
  return `<svg id="neck" viewBox="0 0 356 219" aria-hidden="true" focusable="false">
  <rect x="31" y="53" width="294" height="157" fill="#ffe9bd" rx="5"/>
  <path d="M31 106h294M31 158h294M31 210h294" stroke-width="1.5" stroke="#b29266"/>
  <path d="M31 53h294" stroke-width="7" stroke-linecap="round"/>
  <g class="frets"><text x="14" y="86">1</text><text x="14" y="138">2</text><text x="14" y="190">3</text></g>
  ${lanes}
  <g fill="none" stroke-width="2.4"><g class="em">${markers('Em')}</g><g class="am">${markers('Am')}</g></g>
  <g class="index"><circle cx="${x(4)}" cy="80" r="19"/><text x="${x(4)}" y="87">1</text></g>
  <g class="pair">
    <rect x="${x(1)-23}" y="109" width="98" height="46" rx="23"/>
    <circle cx="${x(1)}" cy="132" r="18"/><text x="${x(1)}" y="139">2</text>
    <circle cx="${x(2)}" cy="132" r="18"/><text x="${x(2)}" y="139">3</text>
  </g>
</svg>`;
}

function render(e) {
  const nav = editions.map(other => `<a hreflang="${other.lang}" lang="${other.lang}" href="${path(other)}"${other===e?' aria-current="page"':''}>${other.label}</a>`).join('');
  const fretText = chord => shapes[chord].frets.map(f => f === -1 ? '×' : f).join(' ');
  return openPageLinksInNewTabs(`<!doctype html>
<html lang="${e.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e.title} · First Pulse · Musia</title>
  <meta name="description" content="${e.tip}">
  <link rel="canonical" href="${external(e)}">
  ${editions.map(other => `<link rel="alternate" hreflang="${other.lang}" href="${external(other)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${base}">
  <meta property="og:title" content="${e.title} · Musia">
  <meta property="og:description" content="${e.tip}">
  <meta property="og:url" content="${external(e)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://lazying.art/logos/apps/musia.png?v=ribbon-20261006">
  <link rel="icon" href="../logos/apps/musia.png?v=ribbon-20261006">
  <link rel="stylesheet" href="pulse.css">
  <script type="module" src="beat.mjs"></script>
  <script type="module" src="compare.mjs"></script>
</head>
<body>
<header>
  <a class="brand" href="../#musia-download-title"><img src="../logos/apps/musia.png?v=ribbon-20261006" width="38" height="38" alt="">Musia</a>
  <nav aria-label="${e.language}">${nav}</nav>
</header>
<main>
  <section class="intro">
    <div class="label">${e.kicker} · Em → Am</div>
    <h1>${e.heading}</h1>
    <p>${e.tip}</p>
  </section>
  <section id="board" data-chord="Em" data-phase="idle" aria-label="${e.labelBoard}">
    <div class="current">
      <span><span id="label" data-now="${e.now}" data-prepare="${e.prep}">${e.now}</span> <strong id="current">Em</strong></span>
      <span class="road" aria-hidden="true"><b>Em</b> ⇄ <b>Am</b></span>
    </div>
    ${diagram()}
    <div class="names">${e.fingers.map((f,i)=>`<span><b>${i+1}</b>${f}</span>`).join('')}</div>
    <p class="key">${e.where}</p>
    <div class="action" aria-live="polite" aria-atomic="true">
      <p class="em">${e.em}</p><p class="am">${e.am}</p>
    </div>
    <div class="controls" hidden>
      <div class="buttons">
        <button id="change" type="button" data-am="${e.toAm}" data-em="${e.toEm}">${e.toAm}</button>
        <button id="start" type="button" data-start="${e.start}" data-stop="${e.stop}" data-again="${e.again}">${e.start}</button>
      </div>
      <div class="pulse" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>
      <p id="cue" aria-live="polite" data-idle="${e.silent}" data-count="${e.count}" data-move="${e.move}" data-bar="${e.bar}" data-done="${e.done}">${e.silent}</p>
    </div>
    <details>
      <summary>${e.diagram}</summary>
      <div class="shapes"><span>${e.strings}</span><code>${strings.join(' ')}</code>
      <b>Em</b><code>${fretText('Em')}</code><b>Am</b><code>${fretText('Am')}</code></div>
      <p class="key">${e.fret} 0 = ○</p>
    </details>
    <noscript><p>${e.fallback}</p><p>${e.am}</p></noscript>
  </section>
  <section class="timing">
    <div class="bars" aria-label="Em Am Em Am"><span>Em</span><span>Am</span><span>Em</span><span>Am</span></div>
    <p>${e.timing}</p>
    <h2>${e.hear}</h2>
    <p>${e.intro}</p>
    <a class="demo" href="https://musia.lazying.art/?song=first-pulse"><strong>${e.web} ↗</strong><small>${e.time}</small></a>
  </section>
</main>
${ear(e)}
<section class="buy" aria-labelledby="apps">
  <div class="practice">
    <div class="label">Musia · Mac</div>
    <h2 id="loop">${e.practice}</h2>
    <p>${e.step1}</p><p>${e.step2}</p>
    <a class="mac-preview" href="musia-mac.png">
      <img src="musia-mac.png" width="1280" height="800" loading="lazy" alt="${e.alt}">
      <span>${e.caption} ↗</span>
    </a>
  </div>
  <div class="shops">
    <h2 id="apps">${e.apps}</h2><p>${e.product}</p>
    <a href="https://apps.apple.com/app/id6816265930?mt=12"><b>Mac App Store ↗</b><span>${e.price[0]}</span></a>
    <a href="https://play.google.com/store/apps/details?id=art.lazying.musia"><b>Google Play ↗</b><span>${e.price[1]}</span></a>
    <small>${e.note}</small>
  </div>
</section>
<footer><a href="../products/#musia-app">${e.footer} ↗</a></footer>
</body>
</html>
`);
}

for (const ed of editions) {
  const file = new URL(ed.file,out);
  if (process.argv.includes('--check')) assert.equal(readFileSync(file,'utf8'),render(ed));
  else writeFileSync(file,render(ed));
}
