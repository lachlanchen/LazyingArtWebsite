// Build an offline-capable HTML file per locale. No runtime dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url))

const languages = [
  {
    lang: 'en', slug: 'index.html', short: 'EN', plan: '/aimemo-plans/',
    title: 'Save AiMemo notes as TXT or Markdown',
    note: 'AiMemo   /   Take your notes with you', head: 'A copy you can read in ten years.',
    intro: 'A single text file for the whole diary, or a folder of Markdown files with one note per file. Try both with two fictional entries.',
    example: ['The first ferry', 'Twelve photos of the sunrise. The part I want to remember is Dad warming my hands in his coat pockets.', 'Before Sunday', 'Keep the ferry ticket', 'Print a photo for Dad', 'ferry'],
    list: 'Packing list', use: 'Try the two examples. No account needed.', select: 'Choose aimemo-export.json',
    steps: 'Make a copy of your notes', step1: 'On a computer, download the converter below. It’s one HTML file.',
    step2: 'Sign in to AiMemo on the web. Go to Settings → Data → Export my data. Keep that JSON private. It may include account and billing details, messages and attachments.',
    step3: 'Disconnect from the internet. Open the downloaded HTML in a desktop browser. Choose the JSON file and save your reading copy.',
    save: 'Download the offline converter', saveHint: 'File selection is available only in the downloaded copy. This page uses made-up entries.',
    all: 'One TXT file', per: 'Markdown ZIP', clear: 'Forget file', limitNote: 'Up to 16 MiB of JSON and 5,000 notes. Keep the original and check a few dates and edits in the copy.',
    scope: 'What goes into the copy?', details: 'Note titles, text, dates, type, status, tags and checklist text with tick marks. Each Markdown file uses a date and a number for its name. The text is in a code block so you can read links and formatting as typed.',
    exclude: 'This leaves out conversations, Life entries, attachments, account and billing records. Save attachments separately. This is a reading copy. Import support depends on the next app.',
    local: 'Offline converter', localHead: 'Bring your notes along.', localDesc: 'Choose your AiMemo export here. This file works offline. It shows a count and keeps the text off screen. No uploads.',
    privacy: 'Copies are unencrypted and include personal text in your notes. Save them in a private folder. Forgetting a file clears this page. Files already saved stay on your device.',
    web: 'Writing your first entry?', price: 'Type a note on your phone, edit it, then check the change on a second device and in your export. Typing, syncing and exporting are free with an AiMemo web account. AI plans are optional. App stores may charge separately.',
    start: 'Open AiMemo on the web', plans: 'Compare AI plans', read: 'Keep your files private.'
  },
  {
    lang: 'zh-Hans', slug: 'hans.html', short: '简', plan: '/aimemo-plans/zh.html',
    title: '把 AiMemo 笔记导出为 TXT 或 Markdown',
    note: 'AiMemo   /   带走你的笔记', head: '十年之后，<br>翻开今天的日记。',
    intro: '整本日记存成一个 TXT，或者每篇存成一个 Markdown 文件。先用两篇虚构的笔记，试试哪种更顺手。',
    example: ['第一班渡轮', '拍了十二张日出。最想记住的却是，爸爸把我的手揣进了他的大衣口袋。', '周日前要做的事', '收好船票', '给爸爸洗一张照片', '渡轮'],
    list: '清单', use: '两篇示例，免登录。', select: '选择 aimemo-export.json',
    steps: '怎么带走自己的笔记？', step1: '在电脑上下载下面的转换工具。它是一个 HTML 文件。',
    step2: '登录 AiMemo 网页版，依次点「设置 → 数据 → 导出我的数据」。请保管好这个 JSON 文件，里面可能有账号、账单、聊天记录和附件。',
    step3: '断开网络，用电脑浏览器打开刚下载的 HTML。选中 JSON 文件，再保存文字副本。',
    save: '下载离线转换工具', saveHint: '只有下载到电脑的版本才能选文件。这个网页只用虚构的示例。',
    all: '合成一个 TXT', per: '每篇一个 Markdown', clear: '清除本次选择', limitNote: '最多读取 16 MiB 的 JSON 和 5,000 篇笔记。保留原件，抽几篇核对日期和最近的修改。',
    scope: '副本里有什么？', details: '标题、正文、时间、类型、状态、标签和清单，连同每项的勾选状态。Markdown 文件按日期和序号命名，正文放在代码块里，链接和排版符号会保留原样。',
    exclude: '不收录对话、生活记录、附件、账号和账单。附件请另存。文字副本可以直接阅读，能否导入其他软件取决于对方支持的格式。',
    local: '离线转换工具', localHead: '把笔记带在身边。', localDesc: '在这里选择从 AiMemo 导出的文件。可以断网使用，只显示篇数，不展示你的正文，也不上传。',
    privacy: '副本未经加密，笔记里的私人内容也会保留。请存入私人文件夹。清除选择只会清空本页，已保存的文件仍在设备上。',
    web: '想从第一篇开始试？', price: '在手机上写一句话，改一个字。换台设备看一眼，再打开导出的副本，看看那个字还在不在。登录 AiMemo 网页版后，打字记笔记、同步和导出都免费。AI 订阅自选，应用商店下载可能另收费。',
    start: '打开 AiMemo 网页版', plans: '比较 AI 方案（繁体）', read: '请妥善保管。'
  },
  {
    lang: 'zh-Hant', slug: 'zh.html', short: '繁', plan: '/aimemo-plans/zh.html',
    title: '把 AiMemo 筆記匯出成 TXT 或 Markdown',
    note: 'AiMemo   /   帶著筆記走', head: '十年之後，<br>翻開今天的日記。',
    intro: '整本日記存成一個 TXT，或是每篇各存一個 Markdown 檔。用兩篇虛構的筆記，試試哪種讀起來更順手。',
    example: ['第一班渡輪', '拍了十二張日出。最想記住的卻是，爸爸把我的手放進他的大衣口袋。', '週日前想做的事', '收好船票', '洗一張照片給爸爸', '渡輪'],
    list: '清單', use: '兩篇範例，免登入。', select: '選擇 aimemo-export.json',
    steps: '怎麼帶走自己的筆記？', step1: '在電腦下載下方的轉換工具。它是一個 HTML 檔。',
    step2: '登入 AiMemo 網頁版，依序點選「設定 → 資料 → 匯出我的資料」。請保管好這個 JSON 檔案，裡面可能有帳號、帳單、對話和附件。',
    step3: '中斷網路，用電腦瀏覽器開啟下載的 HTML。選取 JSON 檔案，再儲存文字副本。',
    save: '下載離線轉換工具', saveHint: '只有下載到電腦的版本才能選檔。這個網頁只使用虛構的範例。',
    all: '合成一個 TXT', per: '每篇一個 Markdown', clear: '清除本次選擇', limitNote: '最多讀取 16 MiB 的 JSON 和 5,000 篇筆記。請保留原檔，挑幾篇核對日期和最近的修改。',
    scope: '副本裡有什麼？', details: '標題、內文、時間、類型、狀態、標籤和清單，連同每一項的勾選狀態。Markdown 檔用日期和編號命名，內文放在程式碼區塊裡，連結和排版符號會保留原樣。',
    exclude: '不包含對話、生活紀錄、附件、帳號和帳單。附件請另外儲存。文字副本可以直接閱讀，能否匯入其他軟體取決於對方支援的格式。',
    local: '離線轉換工具', localHead: '把筆記帶在身邊。', localDesc: '在這裡選取從 AiMemo 匯出的檔案。可以離線使用，只顯示篇數，不顯示你的內文，也不上傳。',
    privacy: '副本沒有加密，筆記裡的私人內容也會保留。請存在私人資料夾。清除選擇只會清空本頁，已儲存的檔案仍在裝置上。',
    web: '想從第一篇開始試？', price: '在手機上寫一句話，改一個字。換台裝置確認一次，再開啟匯出的副本，看看那個字還在不在。登入 AiMemo 網頁版後，打字記筆記、同步和匯出都免費。AI 訂閱自選，從商店下載可能另計費。',
    start: '開啟 AiMemo 網頁版', plans: '比較 AI 方案', read: '請妥善保管。'
  }
]
const feedback = [
  ['Choose an export of up to 16 MiB with at most 5,000 notes. Very long markup or a copy over 32 MiB may exceed the limit.', 'No notes in this export.', 'Could not read a complete AiMemo export. Check the original JSON file.', 'Reading on this device…', '{n} notes found', 'No copy made', 'Save TXT', 'Save ZIP', 'Ready to save · {n} notes'],
  ['请选择不超过 16 MiB、5,000 篇的文件。标记太长或副本大于 32 MiB 也会超出限制。','文件里没有笔记。','无法读取完整的 AiMemo 导出文件。请检查原始 JSON。','正在本机读取…','共 {n} 篇笔记','未生成副本','保存 TXT','保存 ZIP','可以保存了 · {n} 篇'],
  ['請選擇不超過 16 MiB、5,000 篇的檔案。標記太長或副本大於 32 MiB 也會超出限制。','檔案裡沒有筆記。','無法讀取完整的 AiMemo 匯出檔案。請檢查原始 JSON。','正在本機讀取…','共 {n} 篇筆記','未產生副本','儲存 TXT','儲存 ZIP','可以儲存了 · {n} 篇']
]

const style = `
*{box-sizing:border-box}
:root{background:#f7f5eb;color:#152f39;font:17px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
body{margin:0 auto;padding:20px clamp(16px,4vw,44px) 48px;max-width:1060px}
[hidden]{display:none!important}
header,nav,.bar,.buttons{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
header,.bar{justify-content:space-between}
header{border-bottom:1px solid #b9c6bd;padding-bottom:13px;font-size:.9rem}
header b{letter-spacing:.04em}
a{color:#005e57;text-underline-offset:.18em}
nav a{display:block;min-width:38px;text-align:center;padding:8px 4px}
nav a[aria-current]{background:#e2eae3;border-radius:8px;text-decoration:none}
h1,h2,h3,p{margin:0 0 .6em;text-wrap:pretty}
h1{font:700 clamp(2rem,4.8vw,3.25rem)/1.14 Georgia,"Songti TC",serif;letter-spacing:-.025em;max-width:22ch;margin-top:1em;text-wrap:balance}
h2{font-size:1.32rem;line-height:1.3}
h3{font-size:1.12rem}
p{max-width:67ch}
main{display:grid;gap:32px;grid-template-columns:1.12fr 1fr;align-items:start}
section,aside,.notes{min-width:0}
aside{margin-top:48px}
#sample{background:#fffef8;color:#163443;padding:16px 22px;border:1px solid #d1cabc;border-radius:4px 12px 12px 4px;box-shadow:0 5px #e5e2d1,inset 6px 0 #fabc72;font:1rem/1.6 Georgia,"Songti TC",serif}
#sample h3{margin:.3em 0}
#sample p{line-height:1.55}
#sample article+article{border-top:1px dashed #b3bdb1;margin-top:16px;padding-top:14px}
time{font:600 13px monospace;color:#785739;letter-spacing:.06em}
.bar{margin:24px 0 12px;font-size:.95rem}
button,.button{font:600 .92rem/1.35 system-ui;color:#fffefa;background:#006259;min-height:46px;border:1px solid #006259;border-radius:10px;text-align:center;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:11px 14px;text-decoration:none;max-width:100%}
.buttons button,#clear{background:white;color:#005852;flex:1 auto}
#clear{flex:none;font-size:.85rem}
button:hover,.button:hover{filter:brightness(.91)}
:focus-visible{outline:3px solid #ae4816;outline-offset:3px}
button:disabled{opacity:.55;cursor:auto}
aside,.box{background:#e3ede5;border-radius:18px;padding:clamp(17px,3vw,28px)}
.box{margin-top:22px}
ol{padding-left:1.6em;margin:1em 0}
li::marker{color:#006259;font-weight:bold}
li{padding-left:.25em;margin:.6em 0}
small,.help,#state{display:block;color:#405852;font-size:.88rem;margin:.7em 0;line-height:1.55}
#state:empty{margin:0}
#state:not(:empty){color:#703a14;font-weight:600}
#choose{position:relative;display:inline-flex;align-items:center;padding:10px 12px;min-height:46px;max-width:100%;border:1px solid #005852;border-radius:8px;background:white;color:#005852;cursor:pointer;font-weight:600}
#choose:focus-within{outline:3px solid #ae4816;outline-offset:3px}
#json{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
#online{grid-column:1/-1;margin-top:2px;border-block:1px solid #b9c6bd;padding:26px 0}
#online .buttons{margin-top:18px;gap:20px}
footer{margin:24px 0;font-size:.93rem}
footer p{max-width:80ch}
@media(max-width:780px){
  main{display:block}
  section:has(#private){margin-top:22px}
  aside{margin-top:28px}
  #online{margin-top:24px}
  h1{font-size:2.1rem}
}
@media(max-width:480px){
  :root{font-size:16px}
  header{gap:4px;font-size:.82rem}
  nav{gap:3px}
  nav a{min-width:32px}
  button,.button{padding:10px}
  #sample{padding:12px 18px}
}
`

const hash = s => createHash('sha256').update(s).digest('base64')
const literal = v => JSON.stringify(v).replaceAll('<', '\\u003c')
const core = readFileSync(resolve(here, 'memo-files.mjs'), 'utf8').replace(/^export /gm, '')
const ui = readFileSync(resolve(here, 'memo-copies-ui.js'), 'utf8')
const rendered = resolve(here, '../aimemo-export')
const check = process.argv.includes('--check')
if (!check) mkdirSync(rendered, { recursive: true })
for (const [i, l] of languages.entries()) {
  const [title, content, task, done, pending, tag] = l.example
  const first = {
    title, content, kind:'note', status:'open', tags:[tag], items:[],
    created_at:'2027-01-01T07:10:00+08:00', updated_at:'2027-01-01T07:15:00+08:00', due_at:null
  }
  const next = {
    title:task, content:'', kind:'task', status:'open', tags:[], due_at:null,
    items:[{text:done,completed:true},{text:pending,completed:false}],
    created_at:'2027-01-02T08:00:00+08:00', updated_at:'2027-01-02T08:01:00+08:00'
  }
  const [limit, empty, invalid, loading, count, failed, txt, zip, prepared] = feedback[i]
  const labels = { limit, empty, invalid, loading, count, failed, txt, zip, prepared, sample:l.use }
  const example = {data:{memos:[first,next]}}
  const script = `
(() => {
'use strict'
const example = ${literal(example)}
const labels = ${literal(labels)}
${core}
${ui}
})()
`
  const url = x => 'https://lazying.art/aimemo-export/' + (x === languages[0] ? '' : x.slug)
  const nav = languages.map(x => `<a href="${x.slug}" lang="${x.lang}"${x === l?' aria-current="page"':''}>${x.short}</a>`).join('')
  const alt = languages.map(x => `<link rel="alternate" hreflang="${x.lang}" href="${url(x)}">`).join('\n')
  const html = `<!doctype html>
<html lang="${l.lang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; connect-src 'none'; form-action 'none'; object-src 'none'; img-src data:; style-src 'sha256-${hash(style)}'; script-src 'sha256-${hash(script)}'">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${l.title} · LazyingArt</title>
<meta name="description" content="${l.intro} ${l.saveHint}">
<link rel="icon" href="data:,">
<link rel="canonical" href="${url(l)}">
${alt}
<style>${style}</style>
</head>
<body>
<header><b>${l.note}</b><nav id="langs">${nav}</nav></header>
<main>
<section>
<div id="public">
<h1>${l.head}</h1>
<p>${l.intro}</p>
</div>
<div id="private" hidden>
<h1>${l.localHead}</h1><p>${l.localDesc}</p>
<div class="box"><h2>${l.local}</h2><label id="choose" for="json">${l.select}</label></div>
</div>
<div class="bar"><strong id="where" aria-live="polite">${l.use}</strong><button id="clear" hidden>${l.clear}</button></div>
<div id="sample">
<article><time datetime="2027-01-01">2027.01.01</time>
<h3>${title}</h3><p>${content}</p></article>
<article><time datetime="2027-01-02">2027.01.02</time>
<h3>${task}</h3><p>☑ ${done}<br>☐ ${pending}</p></article>
</div>
<div class="buttons bar"><button id="txt">${l.all}</button><button id="md">${l.per}</button></div>
<div id="state" role="status"></div>
<a class="button" id="download-copy" hidden></a>
</section>
<aside>
<div id="guide">
<h2>${l.steps}</h2>
<ol><li>${l.step1}</li><li>${l.step2} <a href="https://aimemo.lazying.art/">${l.start} ↗</a></li><li>${l.step3}</li></ol>
<a class="button" id="save" href="${l.slug}" download="AiMemo-notes-${l.lang}.html">${l.save} ↓</a>
<small>${l.saveHint}</small>
</div>
<small>${l.limitNote}</small>
<small><strong>${l.read}</strong> ${l.privacy}</small>
</aside>
<section id="online">
<h2>${l.web}</h2>
<p>${l.price}</p>
<div class="buttons"><a class="button" href="https://aimemo.lazying.art/">${l.start} ↗</a><a href="${l.plan}">${l.plans}</a></div>
</section>
</main>
<footer>
<h2>${l.scope}</h2>
<p>${l.details}</p><p>${l.exclude}</p>
<small>AiMemo · LazyingArt</small>
</footer>
<script>${script}</script>
</body>
</html>
`
  const dest = resolve(rendered,l.slug)
  if (check) {
    if (readFileSync(dest,'utf8') !== html) throw new Error('Rebuild ' + l.slug)
  } else {
    writeFileSync(dest, html)
  }
}
