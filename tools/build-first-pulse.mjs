import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { openPageLinksInNewTabs } from './page-link-policy.mjs';
import { macLibrary } from './musia-library.mjs';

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

const ring = {
  'en': {
    file: "ring.html",
    headline: "Why does the G string go quiet?",
    title: "Muted G string in a C chord? Try the open-string test | Musia",
    desc: "Pluck the open G before you put your middle finger on the D string. Compare two sounds and try this C chord check on your guitar.",
    label: "Guitar · Open C",
    lead: "Try playing the note before you put your finger next to it.",
    pick: "Pick an open string",
    keys: ["3 · G string","1 · Thin E"],
    lessons: ["Pluck G. Then put your middle finger on D at fret 2.","Pluck the thin E. Then put your index finger on B at fret 1."],
    caption: "From thick E on the left to thin E on the right. The dot shows which finger to add.",
    cut: "Cuts out",
    long: "Rings on",
    state: ["That finger brushed the next string.","Still ringing. The finger landed clear.","Open G alone.","Open high E alone.","Audio unavailable. Try this on your guitar."],
    start: "Listen as the finger lands.",
    synth: "Synthesized examples · No mic",
    now: "Now try it on your guitar.",
    hands: [
      "Leave all six strings open. Count from the thinnest string. Pluck the <b>third string</b> and let it ring. Put just your middle finger on the next thicker string at fret 2.",
      "If G stops right then, the side of your middle finger may be touching it. Lift that finger and try again with a little more arch. Listen for the note to carry on.",
      "<b>Same trick on the thin E.</b> Pluck it first. Add your index finger on B at fret 1. Does that E keep ringing?",
      "Hold D at fret 2 and B at fret 1 together. Add your ring finger on A at fret 3 for C. In standard tuning it’s <code>x32010</code>, thick to thin. Skip the thick E. Pick the other five strings one at a time."
    ],
    follow: "Next exercise · Switch Em to Am →",
    earLink: "Can you hear one more finger? Try Em and E →",
    mainLink: "Does your G string go quiet in C? Hear why →",
    buy: "Look up a chord shape, slow down a phrase and loop the change. Tap mode checks your timing. You listen for muted strings yourself."
  },
  'zh-Hant': {
    file: "ring-zh.html",
    headline: "按 C 和弦，怎麼 G 弦就不響了？",
    title: "按 C 和弦時 G 弦不響？先撥空弦試試｜Musia 吉他練習",
    desc: "先撥第 3 弦，再用中指按第 4 弦的第 2 格。聽聽兩個例子，拿起吉他試試看，哪根手指碰到了隔壁的弦？",
    label: "吉他練習 · C 和弦",
    lead: "把順序倒過來。先撥空弦，再按隔壁那條弦。",
    pick: "選一條空弦",
    keys: ["第 3 弦 · G","第 1 弦 · 高音 E"],
    lessons: ["先撥 G 弦，中指再按 D 弦第 2 格。","先撥最細的 E 弦，食指再按 B 弦第 1 格。"],
    caption: "從左到右，由最粗的 E 弦排到最細的 E 弦。圓點裡的數字是指法。",
    cut: "聲音斷了",
    long: "還在響",
    state: ["手指碰到隔壁的弦，聲音就斷了。","手指按下去，空弦還在響。","先聽 G 空弦。","先聽高音 E 空弦。","暫時無法播放。拿起吉他試試。"],
    start: "聽聽手指按下去的那一刻。",
    synth: "合成音示範 · 不用麥克風",
    now: "換你拿吉他試試。",
    hands: [
      "手先放開，從最細的弦數起。撥一下<b>第 3 弦</b>，趁它還在響，只用中指按住第 4 弦的第 2 格。",
      "如果中指一按，G 弦就沒聲了，可能是指腹碰到了它。放開中指，稍微彎一點再按。這次聽得到尾音嗎？",
      "<b>最細的 E 弦也能這樣試。</b>先撥它，食指再按 B 弦第 1 格。E 弦還有聲音嗎？",
      "中指和食指一起按好，再用無名指按 A 弦第 3 格，C 和弦就按好了。標準調弦下，從粗到細是 <code>x32010</code>。略過最粗的 E 弦，其他五條弦逐條撥一次。"
    ],
    follow: "下一題 · 怎麼從 Em 換到 Am？ →",
    earLink: "多按一條弦，聽得出來嗎？試試 Em 和 E →",
    mainLink: "按 C 和弦，G 弦卻沒聲了？來聽聽 →",
    buy: "在 Musia 裡看和弦指法，放慢速度，反覆練換和弦的那一小段。Tap 模式只看點按的時間，哪條弦沒響要自己聽。"
  },
  'zh-Hans': {
    file: "ring-hans.html",
    headline: "一按 C 和弦，G 弦就哑了？",
    title: "按 C 和弦时 G 弦不响？先拨空弦试试｜Musia 吉他练习",
    desc: "先拨第 3 弦，再用中指按第 4 弦的第 2 品。对比两段声音，拿起吉他找找，是哪根手指碰到了旁边的弦？",
    label: "吉他练习 · C 和弦",
    lead: "把顺序倒过来。先拨空弦，再按旁边那根弦。",
    pick: "选一根空弦",
    keys: ["第 3 弦 · G","第 1 弦 · 高音 E"],
    lessons: ["先拨 G 弦，中指再按 D 弦第 2 品。","先拨最细的 E 弦，食指再按 B 弦第 1 品。"],
    caption: "从左到右，由最粗的 E 弦排到最细的 E 弦。圆点里的数字是指法。",
    cut: "声音断了",
    long: "还在响",
    state: ["手指碰到了旁边的弦，声音就断了。","手指按下去，空弦还在响。","先听 G 空弦。","先听高音 E 空弦。","暂时无法播放。拿起吉他试试。"],
    start: "听听手指按下去的那一刻。",
    synth: "合成音示范 · 不用麦克风",
    now: "换你拿吉他试试。",
    hands: [
      "先松开按弦的手，从最细的弦数起。拨一下<b>第 3 弦</b>，趁它还在响，只用中指按住第 4 弦的第 2 品。",
      "如果中指一按，G 弦就哑了，可能是指腹碰到了它。松开中指，稍微弯一点再按。这次能听见尾音吗？",
      "<b>最细的 E 弦也能这样试。</b>先拨它，食指再按 B 弦第 1 品。E 弦还在响吗？",
      "中指和食指一起按好，再用无名指按 A 弦第 3 品，C 和弦就按好了。标准调弦下，从粗到细是 <code>x32010</code>。跳过最粗的 E 弦，剩下五根弦逐根拨一遍。"
    ],
    follow: "下一题 · 怎么从 Em 换到 Am？ →",
    earLink: "多按一根弦，听得出来吗？试试 Em 和 E →",
    mainLink: "按 C 和弦时 G 弦不响？来听听 →",
    buy: "在 Musia 里查和弦指法，放慢速度，反复练换和弦的那一小段。Tap 模式只看点按的时间，哪根弦没响要自己听。"
  }
};

function openStrings(e) {
  const x = ring[e.lang];
  return `<main>
  <section id="lead">
    <div class="label">${x.label}</div>
    <h1>${x.headline}</h1>
    <p>${x.lead}</p>
  </section>
  <section id="ring" data-drill="G" aria-label="${x.pick}">
    <div class="picks">
      <button type="button" data-string="G" aria-pressed="true">${x.keys[0]}</button>
      <button type="button" data-string="e" aria-pressed="false">${x.keys[1]}</button>
    </div>
    <figure>
      <svg viewBox="0 0 332 218" role="img" aria-label="${x.caption}">
        <rect class="fretted" x="31" y="50" width="270" height="159" rx="7"/>
        <g stroke="#988e79" stroke-width="2.5"><path d="M31 105H301 M31 157H301 M31 209H301"/></g>
        <g class="string">
          <line x1="51" y1="50" x2="51" y2="209" stroke-width="3.00"/>
          <line x1="97" y1="50" x2="97" y2="209" stroke-width="2.65"/>
          <line x1="143" y1="50" x2="143" y2="209" stroke-width="2.30"/>
          <line x1="189" y1="50" x2="189" y2="209" stroke-width="1.95"/>
          <line x1="235" y1="50" x2="235" y2="209" stroke-width="1.60"/>
          <line x1="281" y1="50" x2="281" y2="209" stroke-width="1.25"/>
        </g>
        <g class="wanted">
          <rect x="-17" y="3" width="34" height="207" rx="15"/>
          <path d="M0 52V209"/>
        </g>
        <path stroke="#192f31" stroke-width="7" d="M31 51H301"/>
        <text x="51" y="30">E</text><text x="97" y="30">A</text><text x="143" y="30">D</text><text x="189" y="30">G</text><text x="235" y="30">B</text><text x="281" y="30">e</text>
        <text class="fret" x="15" y="86">1</text><text class="fret" x="15" y="138">2</text><text class="fret" x="15" y="190">3</text>
        <g id="tip" transform="translate(143 132)">
          <g class="touch">
            <path d="M10 0H46" stroke="#a63920" stroke-width="12"/>
            <circle cx="46" r="14"/>
            <path d="M39 -7L53 7M39 7L53 -7" stroke="#90311b" stroke-width="4"/>
          </g>
          <circle r="18"/><text y="6">2</text>
        </g>
      </svg>
      <figcaption>
        <p data-lesson="G">${x.lessons[0]}</p>
        <p data-lesson="e" hidden>${x.lessons[1]}</p>
      </figcaption>
    </figure>
    <div class="track" aria-hidden="true"><i id="elapsed"></i></div>
    <div id="play" class="picks">
      <button type="button" disabled data-result="cut">${x.cut}</button>
      <button type="button" disabled data-result="long">${x.long}</button>
    </div>
    <p role="status" data-cut="${x.state[0]}" data-long="${x.state[1]}" data-g="${x.state[2]}" data-e="${x.state[3]}" data-blocked="${x.state[4]}">${x.start}</p>
    <small>${x.synth}</small>
  </section>
  <section id="hands">
    <h2>${x.now}</h2>
    <p>${x.hands[0]}</p>
    <p>${x.hands[1]}</p>
    <p>${x.hands[2]}</p>
    <p>${x.hands[3]}</p>
    <a href="${path(e)}">${x.follow}</a>
  </section>
</main>`;
}

function lesson(e) {
  const fretText = chord => shapes[chord].frets.map(f => f === -1 ? '×' : f).join(' ');
  return `<main>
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
<aside><a class="more-drill" href="${ring[e.lang].file.replace('ring', 'one')}">${ring[e.lang].earLink}</a></aside>
<aside><a class="more-drill" href="${ring[e.lang].file}">${ring[e.lang].mainLink}</a></aside>`;
}

const practiceLinks = {
  en: ['Guitar practice and apps', 'Low E', 'C chord', '2 vs 3', 'Prices'],
  'zh-Hant': ['吉他練習和下載', '低音 E', 'C 和弦', '二對三', 'App 價格'],
  'zh-Hans': ['吉他练习和下载', '低音 E', 'C 和弦', '二对三', '应用价格']
};

function practiceMenu(e, isRing) {
  const [label, bass, chord, rhythm, prices] = practiceLinks[e.lang];
  const start = isRing ? path(e) : '';
  const entry = (href, title) => href
    ? `<a href="${href}">${title}</a>`
    : `<span aria-current="page">${title}</span>`;
  return `<nav class="practice-menu" aria-label="${label}">
  ${entry(start, 'Em → Am')}
  ${entry(ring[e.lang].file.replace('ring', 'one'), 'Em vs E')}
  ${entry(start + '#bass', bass)}
  ${entry(isRing ? '' : ring[e.lang].file, chord)}
  ${entry(ring[e.lang].file.replace('ring', 'duet'), rhythm)}
  ${entry('#apps', prices)}
</nav>`;
}

function render(e, isRing) {
  const route = ed => isRing ? ring[ed.lang].file : path(ed);
  const absolute = ed => new URL(route(ed),base).href;
  const title = isRing ? ring[e.lang].title : e.title + ' · First Pulse · Musia';
  const description = isRing ? ring[e.lang].desc : e.tip;
  const scripts = isRing
    ? '<link rel="stylesheet" href="ring.css">\n  <script type="module" src="ring.mjs"></script>'
    : '<script type="module" src="beat.mjs"></script>\n  <script type="module" src="compare.mjs"></script>';
  const nav = editions.map(other => `<a hreflang="${other.lang}" lang="${other.lang}" href="${route(other)}"${other===e?' aria-current="page"':''}>${other.label}</a>`).join('');
  return openPageLinksInNewTabs(`<!doctype html>
<html lang="${e.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${absolute(e)}">
  ${editions.map(other => `<link rel="alternate" hreflang="${other.lang}" href="${absolute(other)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${absolute(editions[0])}">
  <meta property="og:title" content="${isRing ? title : e.title + ' · Musia'}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${absolute(e)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://lazying.art/logos/apps/musia.png?v=ribbon-20261006">
  <link rel="icon" href="../logos/apps/musia.png?v=ribbon-20261006">
  <link rel="stylesheet" href="pulse.css">
  ${scripts}
</head>
<body>
<header>
  <a class="brand" href="../#musia-download-title"><img src="../logos/apps/musia.png?v=ribbon-20261006" width="38" height="38" alt="">Musia</a>
  <nav aria-label="${e.language}">${nav}</nav>
</header>
${practiceMenu(e, isRing)}
${isRing ? openStrings(e) : lesson(e)}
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
    <h2 id="apps">${e.apps}</h2><p>${isRing ? ring[e.lang].buy : e.product}</p>
    <p class="mac-library">${macLibrary[e.lang]}</p>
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
  for (const isRing of [false, true]) {
    const file = new URL(isRing ? ring[ed.lang].file : ed.file, out);
    const page = render(ed, isRing);
    if (process.argv.includes('--check')) assert.equal(readFileSync(file,'utf8'),page);
    else writeFileSync(file,page);
  }
}
