// Local civil dates in Hong Kong, inclusive. Each pair links to the HKO
// conversion tables for the opening New Year's Day and the next one.
const goatYears = [
  ['2027-02-06','2028-01-25'],
  ['2015-02-19','2016-02-07'],
  ['2003-02-01','2004-01-21'],
  ['1991-02-15','1992-02-03'],
  ['1979-01-28','1980-02-15'],
  ['1967-02-09','1968-01-29'],
  ['1955-01-24','1956-02-11'],
  ['1943-02-05','1944-01-24']
];

export const labels = {
  en: {
    jump:'Born in 1991? Look up eight Years of the Goat ↓',
    heading:'Two minutes apart, two different animals?',
    scene:'Imagine twins born in Hong Kong on either side of midnight. Lunar New Year fell on 15 February in 1991.',
    elder:'Horse', younger:'Goat',
    note:'Their grandmother says they’re both Goats. She’s reading the BaZi year pillar. LazyOracle changes it at the start of spring, which fell on 4 February. Both charts show 辛未.',
    language:'Why does your mug say Sheep?',
    gloss:'Cover the first character in each word. Both leave you with 羊 (yáng). The name of the year is 羊年. It leaves the horns and the fleece to the illustrator.',
    list:'Eight Years of the Goat',
    help:'Both dates count. Before the first date it was still the Year of the Horse. The day after the last date begins the Year of the Monkey. Tap a date for the Hong Kong Observatory table (PDF, in English).',
    cols:['First day','Last day'],
    puzzle:'Try the 2027 puzzle ↑',
    app:'Keep a notebook on Android',
    extra:'LazyOracle saves a calculation alongside your own notes. Export your notes as text. The optional web report is sold separately.',
    cost:'Google Play · US$0.99 ↗', tax:'US price checked 2 January 2027. Local prices apply.'
  },
  'zh-Hant': {
    jump:'1991 年出世就屬羊？八個羊年逐個睇 ↓',
    heading:'孖女差兩分鐘，生肖都唔同？',
    scene:'假設喺香港，家姐趕得切喺情人節出世，阿妹遲咗兩分鐘。1991 年嘅年初一，啱啱好係 2 月 15 號。',
    elder:'馬', younger:'羊',
    note:'阿嫲話兩個都屬羊，原來佢睇緊八字年柱。LazyOracle 用立春分年。嗰年 2 月 4 號已經立咗春，兩個年柱都係辛未。',
    language:'點解英文有時寫 Sheep，有時寫 Goat？',
    gloss:'用手指遮住前面個字，兩邊剩低嘅都係「羊」。日曆淨係寫「羊年」，畫邊款就睇畫師喇。',
    list:'八個羊年對照表',
    help:'頭尾兩日都計。左邊日期嘅前一日仲係馬年，右邊日期嘅下一日已經係猴年。撳日期可以睇香港天文台嘅公曆農曆對照表（英文 PDF）。',
    cols:['年初一','年尾最後一日'],
    puzzle:'返去估 2027 年嗰題 ↑',
    app:'用 Android 寫低自己嘅筆記',
    extra:'LazyOracle 可以保留原來張盤，俾你另加筆記，再匯出做文字。網頁版嘅自選詳細報告另外收費。',
    cost:'Google Play · HK$8 ／ NT$33 ↗', tax:'2027 年 1 月 2 日查價，以當地商店為準。'
  },
  'zh-Hans': {
    jump:'1991 年出生就属羊？查一查八个羊年 ↓',
    heading:'双胞胎只差两分钟，生肖却不同？',
    scene:'假设一对双胞胎在香港出生，姐姐赶上了情人节，妹妹晚了两分钟。1991 年的正月初一刚好是 2 月 15 日。',
    elder:'马', younger:'羊',
    note:'奶奶说两人都属羊，原来她看的是八字年柱。LazyOracle 按立春换年。那年 2 月 4 日就立春了，两人的年柱都是辛未。',
    language:'英语里为什么有时说 Sheep，有时说 Goat？',
    gloss:'遮住第一个字，两边都只剩下“羊”。日历只写“羊年”，画哪种羊就看画师了。',
    list:'八个羊年对照表',
    help:'首尾两天都算。左边日期的前一天还是马年，右边日期的后一天已经是猴年。点击日期查看香港天文台的公历农历对照表（英文 PDF）。',
    cols:['正月初一','除夕'],
    puzzle:'回去猜 2027 年的题 ↑',
    app:'在 Android 上写下自己的笔记',
    extra:'LazyOracle 可以保留原来的排盘，让你另加笔记并导出为文本。网页版的可选详细报告单独收费。',
    cost:'Google Play · 新加坡 S$1.48 ↗', tax:'2027 年 1 月 2 日查价，以当地商店为准。'
  }
};

function civil(iso,en) {
  const [year,month,day]=iso.split('-').map(Number);
  return en ? `${day} ${month === 1 ? 'Jan' : 'Feb'} ${year}` : `${year} 年 ${month} 月 ${day} 日`;
}
export function lookup(lang) {
  const en=lang==='en', l=labels[lang];
  const pdf=iso=>`https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/${iso.slice(0,4)}e.pdf`;
  const bound=iso=>`<td><a href="${pdf(iso)}" target="_blank" rel="noopener noreferrer"><time datetime="${iso}">${civil(iso,en)}</time></a></td>`;
  const entry=([a,b])=>`<tr${a.startsWith('1991')?' class="twins"':''}>${bound(a)}${bound(b)}</tr>`;
  const name=(d,t,id,label)=>`<div class="prop ${id==='horse'?'wall':'chart'}">
        <span><time datetime="1991-02-${d}T${t}:00+08:00">${en?d+' Feb':'2 月 '+d+' 日'}<br><strong>${t}</strong></time></span>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 100"><use href="#${id}"></use></svg>
        ${label}
      </div>`;
  return `<section id="yang" aria-labelledby="twins">
    <p class="place">1991 · ${en?'Hong Kong':'香港'}</p>
    <h2 id="twins">${l.heading}</h2>
    <p>${l.scene}</p>
    <div class="pair">
      ${name('14','23:59','horse',l.elder)}
      ${name('15','00:01','goat',l.younger)}
    </div>
    <p>${l.note}</p>
    <details>
      <summary>${l.list}</summary>
      <p class="fine" id="calendar-key">${l.help}</p>
      <table aria-label="${l.list}" aria-describedby="calendar-key">
        <thead><tr>${l.cols.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
        <tbody>
          ${goatYears.map(entry).join('\n          ')}
        </tbody>
      </table>
    </details>
    <h3>${l.language}</h3>
    <div class="names">
      <span><b lang="zh">${lang==='zh-Hans'?'绵':'綿'}<em>羊</em></b> sheep</span>
      <span><b lang="zh">山<em>羊</em></b> goat</span>
    </div>
    <p>${l.gloss}</p>
    <a class="back" href="#title">${l.puzzle}</a>
  </section>`;
}
