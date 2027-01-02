import {readFileSync, writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';

// Shared by the screen, cut-outs and pronunciation key.
const art = [
  `<svg viewBox="0 0 120 95" aria-hidden="true">
    <rect x="6" y="7" width="108" height="81" rx="19" fill="#4fb8fa"/>
    <circle cx="85" cy="31" r="13" fill="#ffe47b"/>
    <path fill="#fffdf3" d="M24 51a11 11 0 0 1 3-21 17 17 0 0 1 32-1 11 11 0 1 1 5 22Z"/>
    <path d="M46 66h38m-5 8h16" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,
  `<svg viewBox="0 0 120 95" aria-hidden="true">
    <ellipse cx="60" cy="85" rx="37" ry="5" fill="#efd6ac"/>
    <path fill="#428265" d="M51 33C63 24 56 18 55 10l10-3c4 12-2 16 2 25"/>
    <path d="M64 22c10-10 16 0 21-7 1-6-7-6-6-1" fill="none" stroke="#428265" stroke-width="3"/>
    <g stroke="#8f401b" stroke-width="2.5" fill="#ff9437">
      <ellipse cx="38" cy="54" rx="25" ry="28"/><ellipse cx="82" cy="54" rx="25" ry="28"/>
      <ellipse cx="60" cy="54" rx="32" ry="30" fill="#ffab36"/>
      <ellipse cx="60" cy="54" rx="14" ry="30" fill="#ffca60"/>
    </g>
  </svg>`,
  `<svg viewBox="0 0 120 95" aria-hidden="true">
    <g transform="rotate(-26 60 47)" stroke="#382d30" stroke-width="3.3">
      <circle cx="60" cy="47" r="39" fill="#e16b35"/>
      <path d="M21 47h78M60 8v78M36 17q36 30 0 60M84 17q-36 30 0 60" fill="none"/>
    </g>
  </svg>`
];
const href = 'https://lazying.art/listen/';
function render(simple) {
  const file = simple ? 'sky-hans' : 'sky';
  const home = simple ? 'hans.html' : 'zh.html';
  const alt = simple ? 'sky' : 'sky-hans';
  const lang = simple ? 'zh-Hans' : 'zh-Hant';
  const t = (tw,cn) => simple ? cn : tw;
  const title = t('聽一個音，可以揀幾張圖？','听一个音，可以选几张图？');
  const script = t('繁體','简体');
  const words = [
    [t('藍天','蓝天'),'blue sky','laam4 tin1','lán tiān'],
    ['南瓜','pumpkin','naam4 gwaa1','nán guā'],
    [t('籃球','篮球'),'basketball','laam4 kau4','lán qiú']
  ];
  const cards = words.map(([name,en,yue,zh],i)=>`
      <button type="button" class="choice" data-cue="${i===1?'n':'l'}" aria-pressed="false" aria-label="${name} · ${en}" disabled>
        ${art[i]}<span class="dot" aria-hidden="true"></span>
        <small lang="en">${en}</small>
        <span class="name" hidden>${name}<small data-yue="${yue}" data-zh="${zh}">${yue}</small></span>
      </button>`).join('');
  const key = words.map(([name,en,yue,zh]) => `
       <li><strong>${name}</strong><span lang="en">${en}</span><span>${yue}</span><span>${zh}</span></li>`).join('');
  const how = t('輪流做老師。大人只講第一個音，小朋友揀晒啱嘅圖。調轉角色，大人故意揀漏一張，等小朋友教返你！','轮流当老师。大人只读第一个音，孩子选出所有符合的图。交换角色，大人故意少选一张，请孩子教你！');
  const explain = t('「藍」同「籃」用粵語讀 laam4，用普通話讀 lán。想知要揀邊張，可以問「跟住嗰個字係咩？」','“蓝”和“篮”在粤语里都读 laam4，在普通话里都读 lán。想知道该选哪张，可以问“下一个字是什么？”');
  const writing = t('配好圖卡同字卡，讀出成個詞語，再揀一個字抄落空格。','配好图卡和字卡，读出整个词，再选一个字写在空格里。');
  const pdf = t('下載一頁圖卡','下载一页图卡');
  const language = t('廣東話','粤语');
  const mandarin = t('普通話','普通话');
  const role = t('家長玩法','家长玩法');
  const two = t('有兩張！','有两张！');
  const footer = t('有啲人講廣東話會將 n 同 l 讀成同一個音。呢度用分開讀嘅例子，無需畀屋企人打分。','有些人说粤语时会把 n 和 l 读成同一个音。这里用分开读的例子，不用给家人打分。');
  const short = t('廣東話、普通話都玩得。三張圖卡，三張字卡，一頁印好。','粤语、普通话都能玩。三张图卡，三张字卡，一页印好。');
  const tops = t('用手指遮住「藍」同「籃」嘅字頭，仲分唔分到？放手睇吓，邊個係竹字頭？','用手指挡住“蓝”和“篮”的上半部分，还能分得清吗？松开手，哪个是竹字头？');
  const label = t('揭曉','揭晓');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=6808872450">
  <title>${title} · One sound, how many pictures? · L &amp; N</title>
  <meta name="description" content="${short} Play a free listening game in Cantonese and Mandarin with six printable cards.">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${short}">
  <meta property="og:image" content="${href}sky-cards.png">
  <meta property="og:url" content="${href}${file}.html">
  <meta property="og:type" content="website">
  <link rel="canonical" href="${href}${file}.html">
  <link rel="alternate" hreflang="zh-Hant" href="${href}sky.html">
  <link rel="alternate" hreflang="zh-Hans" href="${href}sky-hans.html">
  <link rel="alternate" hreflang="x-default" href="${href}sky.html">
  <link rel="stylesheet" href="sky.css">
  <link rel="icon" href="ln.png">
  <script src="sky.js" defer></script>
</head>
<body>
<main>
  <header>
    <a href="${home}"><img src="ln.png" width="30" height="30" alt="">L &amp; N</a>
    <a href="${alt}.html" lang="${simple?'zh-Hant':'zh-Hans'}">${t('简体','繁體')} ↗</a>
  </header>
  <h1>${title}</h1>
  <p class="sub" lang="en">One sound, how many pictures?</p>
  <div id="play" hidden>
    <div class="toggles" role="group" aria-label="${t('語言','语言')} · Language">
      <button data-lang="yue" type="button" aria-pressed="${!simple}">${language}<small lang="en">Cantonese</small></button>
      <button data-lang="zh" type="button" aria-pressed="${simple}">${mandarin}<small lang="en">Mandarin</small></button>
    </div>
    <audio preload="none" id="word"></audio>
    <div class="row">
      <button type="button" id="hear"><span aria-hidden="true">▶</span> ${t('聽一聽','听一听')} · Play</button>
      <button type="button" id="next" disabled data-check="${label} · Check" data-next="${t('換一個音','换一个音')} · Next">${label} · Check</button>
    </div>
    <div class="cards">${cards}
    </div>
    <p class="msg" role="status" aria-live="polite" aria-atomic="true">
      <span id="line">${t('聽完，揀晒所有啱嘅圖。','听完，选出所有符合的图。')}</span>
      <small id="hint" lang="en">Tap every picture that starts with that sound.</small>
    </p>
    <template id="single"><span>${t('南瓜！試吓講成個詞。','南瓜！试试读出整个词。')}</span><small>Pumpkin! Can you say both syllables?</small></template>
    <template id="double"><span>${two} ${words[0][0]} · ${words[2][0]}</span><small>Two matches! Blue sky and basketball.</small></template>
    <template id="fail"><span>${t('播唔到？打開下面嘅單字錄音。','无法播放？打开下面的单字录音。')}</span><small>Try the audio links in the key below.</small></template>
    <template id="more"><span>${t("啱咗一張，仲有一張！","选对了一张，还有一张！")}</span><small>One down. Can you find the other?</small></template>
    <template id="nope"><span>${t('再聽一次，留意開頭。','再听一次，留意开头。')}</span><small>Listen again for the first sound.</small></template>
    <p class="fine">${t('合成語音 · 唔使開咪','合成语音 · 无需麦克风')}<small lang="en">Synthetic voices · No mic or login</small></p>
  </div>
  <a id="sheet" href="${file}.pdf">${pdf}<small lang="en">Six cut-out cards · Free PDF</small></a>
  <a class="preview-jump" href="#adults">${t("家長睇示範同價錢","家长看演示和价格")} · <span lang="en">L &amp; N app preview &amp; prices ↓</span></a>
  <section class="teach">
    <h2>${role} <small lang="en">For families</small></h2>
    <p>${how}</p>
    <p lang="en">Start with the sky and pumpkin. Say the first syllable of either word and let your child pick a picture. Add the basketball. Swap roles and deliberately miss one card. Let your child explain.</p>
    <p>${writing}</p>
    <p>${tops}</p>
    <p lang="en">Match the words to the pictures, read them aloud and copy one character. Cover the tops of the two L characters with a finger. Which one has bamboo on top?</p>
    <p>${t('對住鏡講兩次「南」，普通話 nán，廣東話 naam4。邊次讀到尾會合埋嘴唇？再試「藍」字。','对着镜子念两次“南”，普通话 nán，粤语 naam4。哪一次收尾时双唇会合上？再试试“蓝”字。')}</p>
    <p lang="en">Try 南 in a mirror. Say nán in Mandarin and naam4 in Cantonese. Watch your lips meet for the final m. Now try ${t('藍','蓝')}.</p>
    <details id="key">
      <summary>${t('答案同讀音','答案和读音')} · Answer key</summary>
      <p>${explain}</p>
      <p lang="en">Blue and basket sound alike. Ask for the next syllable.</p>
      <ul><li><b>${script}</b><b>English</b><b>${language}</b><b>${mandarin}</b></li>${key}</ul>
      <p>${footer}</p>
      <p lang="en">Some Cantonese speakers merge n and l. Listen for the distinction in these clips. Family pronunciations can vary.</p>
      <p>${t('L &amp; N 合成示範用「男」讀 naam4，同「南」同音。','L &amp; N 的示范用“男”读 naam4，与“南”同音。')}</p>
      <p lang="en">The Cantonese sample for 南 uses 男, also pronounced naam4. All four synthetic clips are from L &amp; N.</p>
      <div class="audio-row">
       <a href="words/yue-laam.mp3">▷ laam4</a><a href="words/yue-naam.mp3">▷ naam4</a>
       <a href="words/zh-lan.mp3">▷ lán</a><a href="words/zh-nan.mp3">▷ nán</a>
      </div>
      <p class="refs"><a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/pho-rel.php?s1=l&amp;s2=aam&amp;s3=4">${t('藍、籃','蓝、篮')} ↗</a> · <a href="https://humanum.arts.cuhk.edu.hk/Lexis/lexi-can/pho-rel.php?s1=n&amp;s2=aam&amp;s3=4">南、男 ↗</a> · ${t('中大《粵語審音配詞字庫》','中大《粤语审音配词字库》')}</p>
    </details>
  </section>
  <aside id="adults" aria-labelledby="preview-name">
    <h2 id="preview-name">L &amp; N <small lang="en">For adults</small></h2>
    <p>${t('圖卡同遊戲免費。想練多幾對字？我哋整嘅 L &amp; N app 可以錄低自己把聲，再播返嚟聽。','图卡和网页游戏免费。我们做的 L &amp; N 应用提供更多词对，还能录下自己的声音再播放。')}</p>
    <p lang="en">The cards and game are free. Our L &amp; N app adds more word pairs and voice recording. ${t('Prices checked January 2, 2027. Your store shows the local price.', 'US prices for both stores, plus the mainland China App Store price. Checked January 1, 2027.')}</p>
    <div class="buy">
      <a href="https://apps.apple.com/app/id6808872450">L &amp; N ${t('<small>App Store</small><small>HK$8 · NT$30</small><small>US$0.99</small>', '<small>App Store</small><small>中国大陆 ¥8</small><small>US$0.99</small>')}</a>
      <a href="https://play.google.com/store/apps/details?id=art.lazying.landn.pro">L &amp; N Pro <small>Google Play</small>${t('<small>HK$8 · NT$34</small>', '')}<small>US$0.99</small></a>
    </div>
    <a href="https://play.google.com/store/apps/details?id=art.lazying.landn">${t('Android 免費版 · 可另購解鎖','Android 免费版 · 可另购解锁')}<small lang="en">Free Android edition · Optional in-app unlock</small></a>
    <figure class="recording">
      <img loading="lazy" width="222" height="480" src="sample-voice.jpg" alt="${t('粵語練習畫面有「你」nei5、示範音同錄音掣。','粤语练习页面显示「你」nei5、示范音和录音键。')}">
      <figcaption>
        <b>${t('你點讀「你」？','“你”怎么读？')}</b>
        <p>${t('用 app 錄低「你」字，同示範音輪住播。聽吓開頭個音係咪一樣。','在应用里录下“你”字，和示范音交替播放。听听开头是否一样。')}</p>
        <p lang="en">In the app, record 你. Play the example, then your voice. How does the first sound compare?</p>
        <small lang="en">App Store preview · AI-assisted background</small>
      </figcaption>
    </figure>
  </aside>
  <footer><a href="/">LazyingArt</a><a href="${home}">L &amp; N</a></footer>
</main>
<article class="paper">
  <header>
    <div><strong>L &amp; N　·　${t('親子圖卡','亲子图卡')}</strong>
    <h1>${title}</h1>
    <p lang="en">One sound, how many pictures?</p></div>
    <img src="${file}-qr.svg" width="96" height="96" alt="Play online">
  </header>
  <p class="url">${href.slice(8)}${file}.html</p>
  <p>${how}</p>
  <p lang="en">Cut out the six cards. Start with the sky and pumpkin. Say only the first syllable. Add the basketball and switch roles. What can you ask when two pictures fit?</p>
  <div class="cut">${art.map((svg,i)=>'<div role="img" aria-label="'+words[i][0]+'">'+svg+'</div>').join('')}${[1,2,0].map(i=>'<div>'+words[i][0]+'</div>').join('')}</div>
  <h2>${t('寫一寫','写一写')} <small lang="en">Try one character</small></h2>
  <p>${writing}</p>
  <div class="grids">${words.map(([w])=>'<div><b>'+w[0]+'</b><b></b></div>').join('')}</div>
  <ul><li><b>${script}</b><b>English</b><b>${language}</b><b>${mandarin}</b></li>${key}</ul>
  <p>${explain}</p>
  <p lang="en">The first syllable of “blue sky” and “basketball” sounds the same. Ask for the next one!</p>
  <div class="tip">
    <p>${tops}</p>
    <p lang="en">Cover the tops of ${words[0][0][0]} and ${words[2][0][0]}. Now lift your finger. Which one has bamboo ⺮ on top?</p>
  </div>
</article>
</body>
</html>
`;
}
for (const simple of [false,true]) {
  const path = new URL('../listen/sky'+(simple?'-hans':'')+'.html', import.meta.url);
  if (process.argv.includes('--check')) assert.equal(readFileSync(path,'utf8'),render(simple));
  else writeFileSync(path,render(simple));
}
const buttonArt = art[1].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') + '\n';
const pumpkin = new URL('../listen/sky-pumpkin.svg', import.meta.url);
if (process.argv.includes('--check')) assert.equal(readFileSync(pumpkin, 'utf8'), buttonArt);
else writeFileSync(pumpkin, buttonArt);
