import { preview } from './puzzle-preview.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const editions = [{
  file:'odd.html', name:'EN', lang:'en', practice:'./', club:'/try/',
  title:'Missed the last train?', game:'Find the odd word',
  story:'Three letters get you home. Each round plays one word twice and another just once. Pick the one you hear once.',
  intro:'You’ll hear one word twice and another word once. Pick the one that sounds different.',
  audio:'Synthetic voice · No mic', hint:'Which one sounds different?', round:'Round',
  play:'Play all three', replay:'Hear them again', next:'Next round', shuffle:'New mix',
  wait:'Loading audio…', stop:'Stop', listen:'Listen…', choose:'Choose A, B or C.',
  fail:'Audio stopped. Tap play to try again or choose “Try one word at a time” below.',
  yes:'Right!', answer:'Answer', yours:'You picked', correct:'Correct', reveal:'CAB! Your ride home.',
  summary:'Answer key', mix:'Mix', go:'Copy this puzzle', copied:'Link copied.',
  compare:'Try one word at a time', labels:['English', 'Mandarin', 'Cantonese'],
  tips:['Listen for the first sound in light and night.', 'Both lán and nán rise. Listen to how they start.', 'Both clips use tone 5. Many speakers pronounce these initials alike.'],
  app:'We make L & N. These six clips come from the app. Try more word pairs there and play back your own voice.',
  price:'US$0.99', playPrice:'US$0.99', paid:'Paid downloads · US prices', free:'Try the free Android edition first',
  foot:'Optional in-app unlock. If you already unlocked it, keep that edition.',
  home:'Pocket Book Club', back:'Single words', js:'For the quiz, turn on JavaScript. Or listen to the individual clips below.'
},{
  file:'odd-zh.html', name:'繁體', lang:'zh-Hant', practice:'zh.html', club:'/try/zh.html',
  title:'趕唔切尾班車？', game:'邊個讀音唔同？',
  story:'每輪聽三個詞，揀出讀音唔同嗰個。將三個字母拼埋，就知點返屋企。',
  intro:'每輪聽三個詞，其中兩個一樣。揀出讀音唔同嗰個。', audio:'合成語音 · 唔使用咪',
  hint:'邊個讀音唔同？', round:'回合', play:'聽三個詞', replay:'再聽一次', next:'下一題', shuffle:'重新洗牌',
  wait:'載入緊…', stop:'停止', listen:'留心聽…', choose:'揀 A、B 定 C？',
  fail:'播放中斷。再撳一次，或者去下面逐個聽。',
  yes:'啱呀！', answer:'答案', yours:'你揀咗', correct:'答啱', reveal:'CAB！搭的士返屋企。',
  summary:'三題答案', mix:'題組', go:'複製呢組題目嘅連結', copied:'複製咗連結。',
  compare:'逐個詞練習', labels:['英文', '普通話', '粵語'],
  tips:['留意 light 同 night 嘅開頭。', '藍 lán 同南 nán 都係第二聲，分別喺開頭。', '兩個字都係第五聲。好多人平時會將兩個聲母讀成一樣。'],
  app:'我哋做嘅 L & N 有呢六段示範錄音。想試多幾組？用 App 仲可以錄低自己把聲，播返嚟聽。',
  price:'HK$8 · NT$30', playPrice:'HK$8 · NT$34', paid:'付費下載 · 香港及台灣價格', free:'Android 可以先試免費版',
  foot:'可選擇喺 App 內解鎖。已經解鎖就繼續用原本嗰個版本。', home:'口袋讀書會', back:'單字練習',
  js:'遊戲需要 JavaScript。亦可以去下面逐個詞聽。'
},{
  file:'odd-hans.html', name:'简体', lang:'zh-Hans', practice:'hans.html', club:'/try/hans.html',
  title:'没赶上末班车？', game:'听听哪个词不同',
  story:'每轮听三个词，挑出读音不同的那个。把三轮答案的英文字母拼起来，就知道怎么回家了。',
  intro:'每轮听三个词，其中两个相同。挑出读音不同的那个。', audio:'合成语音 · 不用麦克风',
  hint:'哪个词听起来不同？', round:'轮次', play:'听三个词', replay:'再听一次', next:'下一轮', shuffle:'换一组',
  wait:'加载音频…', stop:'停止', listen:'仔细听…', choose:'选 A、B 还是 C？',
  fail:'播放中断。请再试一次，或在下方逐个播放。',
  yes:'答对了！', answer:'答案', yours:'你的选择', correct:'答对', reveal:'CAB！打车回家。',
  summary:'三轮答案', mix:'题组', go:'复制这组题目的链接', copied:'链接已复制。',
  compare:'逐个词练习', labels:['英语','普通话','粤语'],
  tips:['听 light 和 night 的开头。','蓝 lán 和南 nán 都是第二声，听开头的声母。','两个字都是第五声。日常交谈中，不少人会把这两个声母读得一样。'],
  app:'这六段示范音频来自我们做的 L & N。想多练几组，还可以在应用里录下自己的声音，回放对照。',
  price:'中国大陆 ¥8 · US$0.99 · S$0.98', playPrice:'US$0.99 · S$1.48', paid:'付费下载 · 人民币价格仅指中国大陆 App Store。2027 年 1 月 1 日查价，以当地商店为准。', free:'Android 可以先试免费版',
  foot:'可选应用内解锁。已经解锁的话，继续用原来的版本就好。', home:'口袋读书会', back:'单词练习',
  js:'游戏需要 JavaScript。也可以在下方逐个听。'
}];
const base = 'https://lazying.art/listen/';
function page(c) {
  const data = ['game','intro','play','replay','listen','yes','wait','stop','choose','fail','answer',
    'yours','correct','summary','reveal','copied'].map(k => `data-${k}="${c[k]}"`).join(' ');
  const choices = ['A','B','C'].map(l => `        <button type="button" class="pad" disabled>
          <span class="led" aria-hidden="true"></span>
          <strong>${l}</strong><span class="word"></span><small></small>
        </button>`).join('\n');
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=6808872450">
  <title>${c.game} · L &amp; N · LazyingArt</title>
  <meta name="description" content="${c.intro}">
  <meta property="og:title" content="${c.game} · L &amp; N">
  <meta property="og:description" content="${c.intro}">
  ${preview('odd', c.lang)}
  <meta property="og:url" content="${base}${c.file}">
  <link rel="canonical" href="${base}${c.file}">
${editions.map(v=>`  <link rel="alternate" hreflang="${v.lang}" href="${base}${v.file}">`).join('\n')}
  <link rel="icon" href="ln.png">
  <link rel="stylesheet" href="odd.css">
</head>
<body>
  <header><a href="/" class="brand">LazyingArt</a>
    <nav>${editions.filter(v=>v!==c).map(v=>`<a href="${v.file}" lang="${v.lang}" hreflang="${v.lang}">${v.name}</a>`).join('')}</nav>
  </header>
  <main>
    <h1>${c.title}</h1>
    <p id="story">${c.story}</p>
    <noscript>${c.js}</noscript>
    <section id="deck" hidden ${data} aria-labelledby="question">
      <div class="line"><span id="round">${c.round} <b id="num"></b> / 3</span>
      <div class="ticket" role="group" aria-label="${c.summary}"><b>·</b><b>·</b><b>·</b></div></div>
      <h2 id="question">${c.hint}</h2>
      <p class="languages">${c.labels.map((l,i)=>`<span data-lang="${i}">${l}</span>`).join('')}</p>
      <div class="players">
${choices}
      </div>
      <div class="actions"><button id="play" type="button">${c.play}</button><button id="next" type="button" hidden>${c.next}</button></div>
      <div id="live" role="status" aria-atomic="true">
        <p id="status">${c.audio}</p><p id="hint"></p>
      </div>
      <button id="mix" type="button" hidden>${c.shuffle}</button>
      <div hidden>${c.tips.map(t=>`<p class="tip">${t}</p>`).join('')}</div>
    </section>
    <div class="invite">
      <button id="copy" type="button" hidden>${c.go}</button>
      <span>${c.mix} <b id="mix-id">060</b></span>
      <a href="${c.practice}">${c.compare} ↗</a>
    </div>
    <div id="copied" role="status"></div>
    <input id="share" type="text" aria-label="${c.go}" hidden readonly>
    <section class="app" aria-labelledby="app">
      <div class="icon"><img src="ln.png" width="48" height="48" alt=""><h2 id="app">L &amp; N</h2></div>
      <p>${c.app}</p>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6808872450">L &amp; N · App Store <span>${c.price}</span></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.landn.pro">L &amp; N Pro · Google Play <span>${c.playPrice}</span></a>
      </div>
      <small>${c.paid}</small>
      <a class="free" href="https://play.google.com/store/apps/details?id=art.lazying.landn">${c.free} ↗</a>
      <small>${c.foot}</small>
    </section>
  </main>
  <footer><a href="${c.club}">${c.home}</a><a href="${c.practice}">${c.back}</a><span>${c.audio}</span></footer>
  <script type="module" src="odd-player.mjs"></script>
</body>
</html>
`;
}
for (const c of editions) {
  const file = new URL('../listen/'+c.file, import.meta.url);
  if (!process.argv.includes('--check')) writeFileSync(file, page(c));
  else if (readFileSync(file, 'utf8') !== page(c)) throw new Error('Rebuild '+c.file);
}
