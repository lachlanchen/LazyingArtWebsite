import assert from 'node:assert/strict';
import fs from 'node:fs';

// Natsume Sōseki, Sanshirō, chapter 1, paragraph 5, sentences 1–5.
// https://github.com/lachlanchen/bunko-books/tree/main/books/sanshiro
// English and Simplified Chinese from the Bunko reading edition.
// Traditional Chinese converted for this exercise. No runtime book fetches.
const lines = [
  ['「ごめんなさい」と[言|い]った。', '“I’m sorry,” he said.', '「對不起。」他說。', '“对不起。”他说。'],
  ['[女|おんな]は「いいえ」と[答|こた]えた。', '“Not at all,” the woman replied.', '女人答道：「沒關係。」', '女人答道：“没关系。”'],
  ['まだ[顔|かお]をふいている。', 'She was still wiping her face.', '她還在擦臉。', '她还在擦脸。'],
  ['[三四郎|さんしろう]はしかたなしに[黙|だま]ってしまった。', 'Sanshirō had no choice but to fall silent.', '三四郎無可奈何，只好沉默下來。', '三四郎无可奈何，只好沉默下来。'],
  ['[女|おんな]も[黙|だま]ってしまった。', 'The woman fell silent too.', '女人也不說話了。', '女人也不说话了。'],
];
const words = [
  {
    lang:'en', name:'English', file:'train.html', club:'./', kana:'kana.html',
    title:'What does いいえ mean on this train?', label:'Japanese reading practice',
    heading:'What did she mean by <span lang="ja">いいえ</span>?',
    context:'Sanshirō throws an empty lunch box out of the train window. The wind blows the lid back. A woman nearby starts wiping her forehead.',
    by:'Natsume Sōseki · Sanshirō', step:'Tap a sentence to see the English. Tap again to hide it.', ruby:'Furigana',
    description:'Read five Japanese sentences from Sanshirō with optional furigana. Uncover the English one line at a time.',
    look:'What まだ and も give away', note:'He’s apologizing. “No” might sound like she’s turning him down. “Not at all” lets him off the hook. But that little まだ (“still”) leaves him watching her wipe her face. Then も (“too”) makes the silence mutual.',
    note2:'Try it out loud. How long would you pause between her reply and the next sentence?',
    disclosure:'Chapter 1, paragraph 5. Bunko’s readings and AI translation may contain errors. We built the tap-to-reveal exercise for this page.',
    more:'Read chapter 1 for free', step2:'Open 一 and look for ごめんなさい in paragraph 5. Who breaks the silence?',
    on:'Take the book offline', feature:'In our Bunko app, open Sanshirō and choose “Download for offline”. You can read just the Japanese or put English and Chinese beneath it.',
    price:['US$0.99','US$0.99'], fine:'Paid downloads · US prices checked 1 January 2027. Local prices vary. Reading the downloaded book needs no account or subscription.',
    shot:'See the book in Bunko', alt:'The Bunko book page for Sanshirō with its three language options and Download for offline button.', source:'Bunko · Google Play screenshot',
    link:'Another reading puzzle', nav:'Language', next:'Four katakana at a convenience store'
  },
  {
    lang:'zh-Hant', name:'繁體', file:'train-zh.html', club:'zh.html', kana:'kana-zh.html',
    title:'火車上的一句「いいえ」怎麼翻？', label:'日文閱讀練習',
    heading:'她說的「<span lang="ja">いいえ</span>」該怎麼翻？',
    context:'三四郎把空便當盒往車窗外一扔，蓋子被風吹了回來。隔座的女乘客正拿著手帕擦額頭。',
    by:'夏目漱石《三四郎》', step:'先讀日文。點一句看翻譯，再點一次收起來。', ruby:'顯示假名',
    description:'讀夏目漱石《三四郎》裡的五句日文。可以切換假名標音，也可以逐句揭開翻譯。',
    look:'再讀一次，留意「まだ」和「も」', note:'人家在道歉，回一句「哪裡的話」或「沒關係」都說得通。偏偏下一句裡有個「まだ」。嘴上說沒關係，手卻還在擦臉。末句的「も」更妙，連她也不說話了。',
    note2:'如果請你來配音，說完「沒關係」，你會讓聽眾等幾秒才聽到下一句？',
    disclosure:'節選自第一章第五段。標音和 AI 譯文取自 Bunko，譯文轉為繁體，可能有誤。點句子揭曉翻譯是這一頁的免費練習玩法。',
    more:'免費讀第一章', step2:'點「一」，在第五段找「ごめんなさい」。接下來是誰先打破沉默？',
    on:'把書帶上車，離線讀', feature:'在我們的 Bunko App 裡打開《三四郎》，就能下載全書。可以只讀日文，也可以在下方對照英文、中文。',
    price:['NT$30 · HK$8','NT$33 · HK$8'], fine:'付費下載。台灣及香港商店價格查於 2027 年 1 月 1 日，以當地商店為準。閱讀已下載的書不需帳號或訂閱。',
    shot:'看看 App 裡的《三四郎》', alt:'Bunko 的《三四郎》書頁，列出三種語言，並有離線下載按鈕。',source:'Bunko · Google Play 商店截圖',
    link:'再猜一本書',nav:'頁面語言',next:'去便利商店找四個片假名'
  },
  {
    lang:'zh-Hans', name:'简体', file:'train-hans.html', club:'hans.html', kana:'kana-hans.html',
    title:'火车上的一句“いいえ”怎么翻？', label:'日语阅读练习',
    heading:'她说的“<span lang="ja">いいえ</span>”该怎么翻？',
    context:'三四郎把空饭盒往车窗外一扔，盖子被风吹了回来。隔座的女乘客正拿着手帕擦额头。',
    by:'夏目漱石《三四郎》', step:'先读日文。点一句看翻译，再点一次收起来。', ruby:'显示假名',
    description:'读夏目漱石《三四郎》里的五句日文。可以开关假名标音，也可以逐句揭开翻译。',
    look:'再读一遍，留意“まだ”和“も”', note:'人家在道歉，回一句“哪儿的话”或“没关系”都说得通。偏偏下一句里有个“まだ”。嘴上说没关系，手却还在擦脸。末句的“も”更妙，连她也不说话了。',
    note2:'如果请你来配音，说完“没关系”，你会让听众等几秒才听到下一句？',
    disclosure:'节选自第一章第五段。标音和 AI 译文取自 Bunko，可能有误。点句子看翻译是这一页的免费练习玩法。',
    more:'免费读第一章',step2:'点“一”，在第五段找“ごめんなさい”。接下来是谁先打破沉默？',
    on:'把书带上车，离线读',feature:'在我们的 Bunko 应用里打开《三四郎》，就能下载全书。可以只读日文，也可以在下方对照英文和中文。',
    price:['S$0.98','S$1.48'], fine:'付费下载。新加坡商店价格查于 2027 年 1 月 1 日，当天在中国大陆 App Store 未查到这款应用。阅读已下载的书不需要账号或订阅。',
    shot:'看看应用里的《三四郎》', alt:'Bunko 的《三四郎》书页，列出三种语言，并有离线下载按钮。',source:'Bunko · Google Play 商店截图',
    link:'再猜一本书',nav:'页面语言',next:'去便利店找四个片假名'
  }
];
const base='https://lazying.art/try/';
const ruby = text => text.replace(/\[([^|]+)\|([^\]]+)\]/gu, '<ruby>$1<rt>$2</rt></ruby>');
for (const [i,c] of words.entries()) {
  const text = `<!doctype html>
<html lang="${c.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${c.title} · ${c.label} · LazyingArt</title>
  <meta name="description" content="${c.description}">
  <link rel="canonical" href="${base}${c.file}">
${words.map(w=>'  <link rel="alternate" hreflang="'+w.lang+'" href="'+base+w.file+'">').join('\n')}
  <meta property="og:type" content="article">
  <meta property="og:url" content="${base}${c.file}">
  <meta property="og:title" content="${c.title}">
  <meta property="og:description" content="${c.description}">
  <meta property="og:image" content="https://lazying.art/logos/apps/bunko.png">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="stylesheet" href="train.css">
</head>
<body>
  <header><a href="/" class="brand">LazyingArt</a>
    <nav aria-label="${c.nav}">${words.filter(w=>w!==c).map(w=>'<a href="'+w.file+'" lang="'+w.lang+'">'+w.name+'</a>').join('')}</nav>
  </header>
  <main>
    <section aria-labelledby="question">
      <div class="line"><span>${c.by}</span><span class="terminal" lang="ja">名古屋</span></div>
      <h1 id="question">${c.heading}</h1>
      <p class="intro">${c.context}</p>
      <div class="paper">
        <div class="ticket"><b lang="ja">三四郎</b><span>${c.label}</span><strong aria-hidden="true">¶05</strong></div>
        <div class="guide">${c.step}</div>
        <input type="checkbox" id="kana" checked><label for="kana">${c.ruby}</label>
        <div class="sentences">
${lines.map(([jp,...translations],n)=>`          <details>
            <summary lang="ja"><b aria-hidden="true">0${n+1}</b><span>${ruby(jp)}</span></summary>
            <p>${translations[i]}</p>
          </details>`).join('\n')}
        </div>
      </div>
      <details class="notes">
        <summary>${c.look}</summary>
        <p>${c.note}</p><p>${c.note2}</p>
      </details>
      <p class="fine">${c.disclosure}</p>
      <a class="start" href="https://lachlan.lazying.art/Bunko/?book=sanshiro">${c.more} ↗</a>
      <p>${c.step2}</p>
    </section>
    <section id="app" aria-labelledby="offline">
      <h2 id="offline"><img src="/logos/apps/bunko.png" alt="" width="46" height="46">${c.on}</h2>
      <p>${c.feature}</p>
      <div class="stores">
        <a href="https://apps.apple.com/app/id6815137919">App Store ↗<strong>${c.price[0]}</strong></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<strong>${c.price[1]}</strong></a>
      </div>
      <p class="fine">${c.fine}</p>
      <details class="screen">
        <summary>${c.shot}</summary>
        <figure>
          <img src="sanshiro-bunko.png" width="333" height="592" loading="lazy" alt="${c.alt}">
          <figcaption>${c.source}</figcaption>
        </figure>
      </details>
    </section>
  </main>
  <footer>
    <a href="${c.club}">${c.link} →</a>
    <a href="/listen/${c.kana}">${c.next} →</a>
  </footer>
</body>
</html>
`;
  const dest=new URL('../try/'+c.file,import.meta.url);
  if(process.argv.includes('--check')) assert.equal(fs.readFileSync(dest,'utf8'),text);
  else fs.writeFileSync(dest,text);
}
