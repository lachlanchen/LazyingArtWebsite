import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {lanes, speeds} from '../first-pulse/duet.mjs';
import {openPageLinksInNewTabs} from './page-link-policy.mjs';
import { macLibrary } from './musia-library.mjs';
const base = new URL('../first-pulse/',import.meta.url);
const web = 'https://lazying.art/first-pulse/';
const languages = [
  {
    lang: 'en', page: 'duet.html', next: './', nav: 'EN',
    name: 'Tea & buns', head: 'Two buns. Three sips.',
    desc: 'Can you keep two taps on a bun and three on a cup in the same time? Try this free two-against-three rhythm game with both thumbs or the F and J keys.',
    title: 'Tea & buns · Play two against three',
    langMenu: 'Language', game: 'Free rhythm game', jump: 'Get Musia ↓',
    steps: 'Both thumbs, then tea, bun, tea.',
    bun: 'Bun', tea: 'Tea', leftKey: 'Left', rightKey: 'Right',
    bpm: 'Pace', beats: ['Slow','Steady','Fast'], audio: 'Sound', soundOn: 'Play the reference beats',
    status: {
      instruction:'Watch twice, then tap for four rounds.',join:'Your turn when the dots return to the left.',
      ready:'Get ready…', play:'Start', stop:'Stop', stopped:'Stopped', watch:'Watch {n} / 2', go:'Tap {n} / 4',
      end:'{score} / 20', details:'Bun {bun}/8 · Tea {tea}/12 · Extra {extra}',
      silent:'Sound unavailable. Watch the pads.',
      retry:'Again', drum:'Together · tea · bun · tea',
      won:'All twenty! Now try it without looking at your hands.',
      fewer:'Let the gaps stay quiet. Try tapping on the table first.',
      left:'Keep the bun steady. Put one tea tap on either side of the second bun.',
      right:'Try the teacup on its own, then add the bun.'
    },
    label:'Six equal spaces. Tap the bun on one and four, the cup on one, three and five.',
    keys:'Use both thumbs, or F and J on a keyboard. Start each round together.',
    offline:'Try this on a table. Count six even beats. Tap both hands on 1, right on 3, left on 4 and right on 5.',
    practice:'How to play two against three',
    lesson:'Keep two slow taps going with your left hand. Now fit three even taps into the same time with your right. The two hands meet on the first beat of every round.',
    count:'A good tap adds one. Each extra tap takes one away. The first two rounds are for practice. For the closest timing, use your phone speaker or watch in silence.',
    link:'Send the rhythm to a friend', copied:'Game link copied', explain:'How to play',
    appTitle:'Keep the beat through a chord change.',
    app:'For the next step, try First Pulse on Musia for Mac. Loop 0:06 to 0:10. Strum Em twice and Am twice, then go round again. Use Tap mode to practise landing on the beat.',
    extra:'This bun game lives here on the web. Musia has guitar shapes, timing practice and A–B loops. It doesn’t listen to your playing.',
    try:'Try the free Em → Am drill', alt:'Musia on Mac showing the Em chord, the next Am chord, and the loop controls at six seconds.',
    price:['US$2.99','US$2.99'], note:'US prices checked 2 Jan 2027. Separate purchases. Local store prices apply. Streaming needs internet access.'
  },
  {
    lang:'zh-Hant',page:'duet-zh.html',next:'zh.html',nav:'繁',
    name:'兩個包，三啖茶', head:'左手兩下，右手三下。', title:'兩個包，三啖茶 · 左二右三節奏遊戲',
    desc:'左手敲兩下包，右手要在同一段時間敲三下茶。兩隻拇指或鍵盤 F 和 J 都能玩，看看你能否跟完四輪。',
    langMenu:'語言', game:'免費節奏遊戲', jump:'下載 Musia ↓',
    steps:'一起、茶、包、茶，再來一次。', bun:'包', tea:'茶', leftKey:'左手',rightKey:'右手',
    bpm:'速度', beats:['慢','中','快'],audio:'聲音',soundOn:'播放示範節拍',
    status:{
      instruction:'先看兩輪，再跟著敲四輪。',join:'回到第一格時，雙手一起敲。', ready:'準備好…', play:'開始',stop:'停止',stopped:'已停止',
      watch:'先看 {n} / 2', go:'跟著敲 {n} / 4',
      end:'{score} / 20',details:'包 {bun}/8 · 茶 {tea}/12 · 多敲 {extra} 下', silent:'聲音無法播放，可以看亮起的圖案練習。',
      retry:'再來',drum:'一起・茶・包・茶', won:'二十下全中！這次試試不用看雙手。', fewer:'空拍記得留白。先在桌面上敲一輪試試。',
      left:'讓左手穩穩地敲。第二個包的前後，各敲一次茶。',right:'先試試右手只敲茶，穩了再加上包。'
    },
    label:'六格一樣長。第一、四格敲包，第一、三、五格敲茶。',
    keys:'每輪開始時同時按兩張圖。用電腦可以按 F 和 J。',
    offline:'在桌面也能試。平均數六拍，第 1 拍雙手一起，第 3 拍右手，第 4 拍左手，第 5 拍右手。',
    practice:'等點心的時候就能練。',lesson:'左手穩穩地敲兩下，右手要在同一段時間平均敲三下。每一輪的第一拍，雙手都會碰頭。',
    count:'跟上一次加一分，多敲一下扣一分。頭兩輪只供練習。想減少聲音延遲，可以用手機喇叭，或是關掉聲音看圖案。',
    link:'傳給朋友一起敲',copied:'已複製遊戲連結',explain:'怎麼玩',
    appTitle:'換和弦，拍子也跟得上嗎？',
    app:'在 Mac 版 Musia 打開 First Pulse，把 0:06 到 0:10 設成循環。Em 刷兩下，Am 刷兩下，再回到 Em。試試 Tap 模式，看看有沒有踩準拍子。',
    extra:'包和茶的小遊戲在這個網頁玩。Musia 可以查吉他指法、練節奏和設定 A–B 循環。它不會收聽你的演奏。',
    try:'免費試練 Em → Am',alt:'Mac 版 Musia 停在第六秒，顯示 Em 和弦、下一個和弦 Am 和循環按鈕。',
    price:['HK$22 · NT$90','HK$23 · NT$100'],note:'香港及台灣價格查於 2027 年 1 月 2 日。各平台分開買斷，以當地商店為準。串流歌曲需要網路。'
  },
  {
    lang:'zh-Hans',page:'duet-hans.html',next:'hans.html',nav:'简',
    name:'两个包，三口茶',head:'左手两下，右手三下。', title:'两个包，三口茶 · 左二右三节奏游戏',
    desc:'左手敲两下包，右手要在同一段时间敲三下茶。两根拇指或键盘 F 和 J 都能玩，试试能不能跟完四轮。',
    langMenu:'语言', game:'免费节奏游戏',jump:'下载 Musia ↓',
    steps:'一起、茶、包、茶，再来一次。',bun:'包',tea:'茶',leftKey:'左手',rightKey:'右手',
    bpm:'速度',beats:['慢','中','快'],audio:'声音',soundOn:'播放示范节拍',
    status:{
      instruction:'先看两轮，再跟着敲四轮。',join:'回到第一格时，双手一起敲。',ready:'准备好…',play:'开始',stop:'停止',stopped:'已停止',
      watch:'先看 {n} / 2',go:'跟着敲 {n} / 4',end:'{score} / 20', details:'包 {bun}/8 · 茶 {tea}/12 · 多敲 {extra} 下',
      silent:'声音无法播放，可以看亮起的图案练习。',retry:'再来',drum:'一起・茶・包・茶',won:'二十下全中！试试不看双手再来一次。',fewer:'空拍记得留白。先在桌面上敲一轮试试。',
      left:'保持左手的节奏。第二个包的前后，各敲一次茶。',right:'先试试右手只敲茶，稳了再加上包。'
    },
    label:'六格一样长。第一、四格敲包，第一、三、五格敲茶。',
    keys:'每轮开始时同时按两张图。用电脑可以按 F 和 J。',
    offline:'在桌面也能试。均匀数六拍，第 1 拍双手一起，第 3 拍右手，第 4 拍左手，第 5 拍右手。',
    practice:'等点心的时候就能练。',lesson:'左手稳稳地敲两下，右手要在同一段时间均匀敲三下。每一轮的第一拍，双手都会碰头。',
    count:'跟上一次加一分，多敲一下扣一分。头两轮只供练习。想减少声音延迟，可以用手机扬声器，或是关掉声音看图案。',
    link:'发给朋友一起敲',copied:'已复制游戏链接',explain:'怎么玩',
    appTitle:'换和弦，拍子也跟得上吗？',
    app:'在 Mac 版 Musia 打开 First Pulse，把 0:06 到 0:10 设成循环。Em 扫两下，Am 扫两下，再回到 Em。试试 Tap 模式，看看有没有踩准拍子。',
    extra:'包和茶的小游戏在这个网页玩。Musia 可以查吉他指法、练节奏和设置 A–B 循环。它不会收听你的演奏。',
    try:'免费试练 Em → Am',alt:'Mac 版 Musia 停在第六秒，显示 Em 和弦、下一个和弦 Am 和循环按钮。',
    price:['SG · S$3.98','SG · S$3.99'],note:'新加坡价格查于 2027 年 1 月 2 日。各平台单独买断，以当地商店为准。在线播放歌曲需要网络。'
  }
];

function panel(e, lane, key, hand) {
  const size=lanes[lane].length;
  const word=e[lane];
  return `<button class="pad" data-lane="${lane}" type="button" aria-disabled="true" aria-keyshortcuts="${key}">
    <span class="pad-title">${word} × ${size}</span>
    <img src="duet-${lane}.svg" alt="" width="160" height="124" draggable="false">
    <span class="key">${hand} · <kbd>${key}</kbd></span>
  </button>`;
}

function render(e) {
  const state=Object.entries(e.status).map(([key,val])=>'data-'+key+'="'+val+'"').join('\n  ');
  const controls=speeds.map((ms,i)=>`<option value="${ms}"${i===1?' selected':''}>${e.beats[i]}</option>`).join('');
  const divisions=Array.from({length:6},(_,i)=>`<div data-step="${i}">${Object.entries(lanes).map(([name,set])=>`<i class="${set.includes(i)?name:'rest'}"></i>`).join('')}</div>`).join('');
  return openPageLinksInNewTabs(`<!doctype html>
<html lang="${e.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${e.title} · Musia</title>
  <meta name="description" content="${e.desc}">
  <link rel="canonical" href="${web+e.page}">
  ${languages.map(o=>`<link rel="alternate" hreflang="${o.lang}" href="${web+o.page}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${web}duet.html">
  <meta property="og:url" content="${web+e.page}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${e.title}">
  <meta property="og:description" content="${e.desc}">
  <meta property="og:image" content="${web}duet-preview.png">
  <meta property="og:image:alt" content="${e.head}">
  <link rel="icon" href="../logos/apps/musia.png?v=ribbon-20261006">
  <link rel="stylesheet" href="duet.css">
  <script type="module" src="duet.mjs"></script>
</head>
<body>
<header>
  <a class="brand" href="../#musia-download-title"><img src="../logos/apps/musia.png?v=ribbon-20261006" width="29" height="29" alt="">Musia</a>
  <nav aria-label="${e.langMenu}">${languages.map(o=>`<a href="${o.page}" lang="${o.lang}" hreflang="${o.lang}"${o===e?' aria-current="page"':''}>${o.nav}</a>`).join('')}</nav>
</header>
<main>
  <article id="duet" data-phase="idle"
  ${state}>
    <div class="eyebrow"><span>${e.name} · ${e.game}</span><a href="#apps">${e.jump}</a></div>
    <h1>${e.head}</h1>
    <p class="task">${e.steps}</p>
    <fieldset disabled>
      <legend>${e.game}</legend>
      <div class="route" role="img" aria-label="${e.label}">
        <div class="grid" aria-hidden="true">${divisions}</div>
        <div class="track" aria-hidden="true"><b id="marker"></b></div>
      </div>
      <div class="pads">
        ${panel(e,'bun','F',e.leftKey)}
        ${panel(e,'tea','J',e.rightKey)}
      </div>
      <div class="result" role="status" aria-live="polite" aria-atomic="true"><strong id="phase">${e.status.ready}</strong><span id="tally"></span></div>
      <div class="controls">
        <button id="play" type="button">${e.status.play}</button>
        <label><select aria-label="${e.bpm}">${controls}</select></label>
        <label class="sound"><input id="sound" type="checkbox" checked>${e.audio}</label>
      </div>
    </fieldset>
    <div class="summary">
      <p id="tip">${e.status.instruction}</p>
      <p>${e.keys}</p>
      <noscript><p>${e.offline}</p></noscript>
    </div>
    <a id="next" href="#apps">${e.appTitle} ↓</a>
    <div class="tools"><a href="#tips">${e.explain} ↓</a><button type="button" id="copy" hidden data-success="${e.copied}">${e.link}</button><a id="share-url" hidden href="${e.page}">${web+e.page}</a></div>
  </article>
  <section id="tips">
    <h2>${e.practice}</h2>
    <p>${e.lesson}</p><p>${e.offline}</p><p>${e.count}</p>
  </section>
  <section id="apps">
    <h2>${e.appTitle}</h2>
    <p>${e.app}</p>
    <a class="appshot" href="musia-mac.png"><img src="musia-mac.png" loading="lazy" width="1280" height="800" alt="${e.alt}"></a>
    <p>${e.extra}</p>
    <a class="change" href="${e.next}">${e.try} →</a>
    <p class="mac-library">${macLibrary[e.lang]}</p>
    <div class="stores">
      <a href="https://apps.apple.com/app/id6816265930?mt=12">Mac App Store ↗<b>${e.price[0]}</b></a>
      <a href="https://play.google.com/store/apps/details?id=art.lazying.musia">Google Play ↗<b>${e.price[1]}</b></a>
    </div>
    <small>${e.note}</small>
  </section>
</main>
<footer><a href="../products/#musia-app">Musia · LazyingArt ↗</a></footer>
</body>
</html>
`);
}

for (const item of languages) {
  const f = new URL(item.page,base);
  if (process.argv.includes('--check')) assert.equal(readFileSync(f,'utf8'),render(item));
  else writeFileSync(f,render(item));
}
