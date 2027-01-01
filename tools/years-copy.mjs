// Hong Kong, at local noon on each date. Keep each language usable without the script.
export const words = [
 {
  lang: 'en', file:'', label:'English', hko:'en',
  title:'One day, two animals', tagline:'Hong Kong · 5 Feb 2027 · Noon',
  intro:'A film crew has two props for the same scene. The wall calendar says Horse. A BaZi chart says Goat. Which prop would you send back?',
  alt:'Red horse and jade goat seals for the same day in Hong Kong, 5 February 2027.',
  labels:['Calendar','BaZi chart'], animals:['Dragon','Snake','Horse','Goat'],
  options:['Calendar','Chart','Keep both'], jump:'Check the props', play:'Make your call',
  feedback:[
   'Keep both. The calendar shows the last day of the Horse.',
   'Keep both. The chart changed at the start of spring.',
   'Roll camera. Both props fit the scene.'
  ],
  reveal:'Two ways to mark the year',
  why:'The Hong Kong Observatory changes the year name at midnight on Lunar New Year’s Day. LazyOracle uses the solar term Lìchūn (立春) for the BaZi year pillar. The two dates move relative to each other.',
  gap:'Lìchūn falls on 4 February at 09:46 in Hong Kong. Lunar New Year starts on 6 February. The two markers are 38 hours and 14 minutes apart.',
  action:'Change the filming date', at:'Hong Kong · noon',
  dates:['3 Feb','4 Feb','5 Feb','6 Feb','2 Feb','4 Feb'],
  clues:[
    'Both show the Horse. Spring starts tomorrow.',
    'Spring has arrived. The year pillar changes first.',
    'New Year’s Eve. One last day with two animals.',
    'New Year’s Day. The calendar catches up.',
    'The order flipped in 2025. Lunar New Year came on 29 January, ahead of spring on 3 February.',
    'Both now show the Snake. This time the chart caught up.'
  ],
  twist:'Which changed first in 2025?', reset:'Back to the question',
  caveat:'These are noon examples. For times close to a change, check how a chart handles local solar time.',
  app:'How to read the year pillar',
  reading:'We made LazyOracle. On the free web chart, find Year on the right. The top character is the heavenly stem, the lower one the earthly branch. Look at that second character on the two props. 午 means Horse and 未 means Goat. You can do this part without entering a birthday.',
  trial:'Open LazyOracle · BaZi ↗',
  limits:'For cultural interest and reflection. LazyOracle stores the birth details you enter on your device. An optional AI report costs US$4.99 on the web, once per report. It sends birth details, including longitude, and any question you add to Tianji Cloud. Export it before clearing app data.',
  view:'Other editions', next:'Next puzzle · Share eight dumplings',
  docs:'Check the dates at the Hong Kong Observatory', ref:['When the year changes','February 2027','January 2025','February 2025']
 },
 {
  lang:'zh-Hant', file:'zh.html', label:'繁體', hko:'tc',
  title:'同一日，兩個生肖？',tagline:'香港 · 2027 年 2 月 5 日 · 中午',
  intro:'拍緊賀歲片。牆上本日曆印住「馬年」，枱上張八字命盤就寫「羊年」。導演叫停。你係道具師，換邊件？',
  alt:'香港，2027 年 2 月 5 日。丙午的紅馬印，丁未的青羊印。',
  labels:['牆上日曆','八字年柱'], animals:['龍','蛇','馬','羊'],
  options:['換日曆','換命盤','兩樣都留'],jump:'睇答案',play:'你會點揀？',
  feedback:[
    '兩樣都留得。跟香港天文台嘅農曆，馬年今日先到最後一日。',
    '兩樣都留得。張命盤用立春換年柱，已經過咗交界。',
    '開機！兩件道具都啱。'
  ],
  reveal:'日曆同年柱幾時換年？',
  why:'香港天文台編農曆，正月初一零時先換年嘅干支。LazyOracle 排八字就跟節氣，用立春換年柱。年年都係呢兩個關口，先後次序可以掉轉。',
  gap:'2027 年香港時間 2 月 4 日朝早 9:46 立春，2 月 6 日先係年初一。兩個時間相差 38 小時 14 分鐘。',
  action:'改一改拍攝日期',at:'香港 · 中午',
  dates:['2 月 3 日','2 月 4 日','2 月 5 日','2 月 6 日','2 月 2 日','2 月 4 日'],
  clues:[
    '兩邊都係馬。聽日先立春。','已經立春，年柱先轉做丁未。','年廿九，今晚食團年飯。聽日兩邊先至一樣。','年初一，日曆都轉做丁未。','2025 年就掉轉。1 月 29 日先過年，2 月 3 日先立春。','今次到年柱追上日曆。兩邊都係蛇。'
  ],twist:'倒帶返 2025 年，邊個先？',reset:'返去再估',
  caveat:'例子全部揀香港中午。接近交界嘅時刻，要留意排盤有冇按當地太陽時調整。',
  app:'八字張盤咁多格，睇邊格？',
  reading:'我哋做嘅 LazyOracle 網頁版可以免費排盤。揀「八字」，睇最右邊嘅年柱。上面係天干，下面係地支。見到午就係馬，未就係羊。想試吓認字，用上面兩張圖就得，唔使畀生日。',
  trial:'開 LazyOracle 睇八字 ↗',
  limits:'只供文化參考。喺 LazyOracle 輸入嘅出生資料會儲喺裝置，要求雲端解讀會傳送相關資料。網頁版另有自選 AI 詳細報告，每份 US$4.99，一次付款。出生資料（包括經度）同自填問題會傳到天機雲端。清除應用程式資料前，記得先匯出報告。',
  view:'其他版本',next:'下一題 · 兩個人點分八隻蝦餃？',
  docs:'香港天文台資料',ref:['今夕是何年？','2027 年 2 月','2025 年 1 月','2025 年 2 月']
 },
 {
  lang:'zh-Hans', file:'hans.html', label:'简体', hko:'tc',
  title:'同一天，两个生肖？',tagline:'香港 · 2027 年 2 月 5 日 · 中午',
  intro:'贺岁片拍到一半，导演喊停。墙上的日历写着马年，桌上命盘的八字年柱却是羊年。你是道具师，会换掉哪一件？',
  alt:'香港，2027 年 2 月 5 日。丙午的红马印，丁未的青羊印。',
  labels:['墙上日历','八字年柱'], animals:['龙','蛇','马','羊'],
  options:['换日历','换命盘','都留下'],jump:'看答案',play:'你怎么选？',
  feedback:['两件都能留。按香港天文台的农历，今天正是马年的最后一天。','两件都能留。以立春为界，年柱已经换了。','开拍！两件道具都能留。'],
  reveal:'日历和年柱各在什么时候换年？',
  why:'香港天文台编制的农历以正月初一零时为界，更换纪年的干支。LazyOracle 排八字用的是节气，立春就换年柱。这两个日子谁先谁后，每年都可能不同。',
  gap:'2027 年香港时间 2 月 4 日上午 9:46 立春，2 月 6 日才到正月初一。两者相隔 38 小时 14 分钟。',
  action:'换个日子拍',at:'香港 · 中午',
  dates:['2 月 3 日','2 月 4 日','2 月 5 日','2 月 6 日','2 月 2 日','2 月 4 日'],
  clues:[
    '两边都是马。明天才立春。','已经立春，年柱先换成丁未。','除夕。明天，两件道具上的生肖就一样了。','正月初一，日历也换成丁未。','2025 年正好相反。1 月 29 日过年，2 月 3 日才立春。','年柱追上了日历。两边都是蛇。'
  ],twist:'倒回 2025 年，哪个先换？',reset:'回去再猜',
  caveat:'例子都选在香港中午。时刻如果接近交界，还要看排盘时有没有按当地太阳时调整。',
  app:'八字盘上，看哪两个字？',
  reading:'我们做的 LazyOracle 网页版可以免费排盘。选「八字」，看最右边的年柱。上面是天干，下面是地支。午对应马，未对应羊。只想认认字，用上面的两张图就行，不用填生日。',
  trial:'打开 LazyOracle 看八字 ↗',
  limits:'仅供文化参考。LazyOracle 把你输入的出生资料保存在设备上，请求云端解读时会发送相关资料。网页另有可选的 AI 详细报告，每份 US$4.99，一次付清。出生资料（包括经度）和自填问题会发送到天机云端。清除应用数据前，请先导出报告。',
  view:'其他版本',next:'下一题 · 两个人怎么分八个虾饺？',
  docs:'香港天文台资料',ref:['今夕是何年？','2027 年 2 月','2025 年 1 月','2025 年 2 月']
 }
];
