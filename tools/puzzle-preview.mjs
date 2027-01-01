import {copy as postcards} from '../listen/postcard-copy.mjs';
import {editions as tables} from './eight-copy.mjs';
const text = {
  en: {
    kana: 'シ, ン, ツ and ソ above four blank spaces in the Japanese words for Lawson and T-shirt.',
    light: 'Three polarizers at 0°, 45° and 90°. The intensity after the first two reads 100%, then 50%. The last reading is hidden.',
    odd: 'Three listening tickets labelled A, B and C. Which word sounds different?',
    copy: 'Copy the puzzle link', done: 'Link copied. Your answers stay here.',
    manual: 'Select and copy this link.',
  },
  'zh-Hant': {
    kana: 'シ、ン、ツ、ソ四個片假名，下方是「ロー□□」和「T□ャ□」的四個空格。',
    light: '三片偏光片分別轉到 0°、45° 和 90°。第一片後的光強當作 100%，第二片後剩 50%，第三片後是問號。',
    odd: 'A、B、C 三張聽力票，哪個讀音不一樣？',
    copy: '複製題目連結', done: '已複製連結，答案留在這裡。', manual: '請選取並複製下方連結。',
  },
  'zh-Hans': {
    kana: 'シ、ン、ツ、ソ四个片假名，下方是「ロー□□」和「T□ャ□」的四个空格。',
    light: '三片偏振片分别转到 0°、45° 和 90°。第一片后的光强算作 100%，第二片后剩 50%，第三片后是问号。',
    odd: 'A、B、C 三张听力票，哪个读音不一样？',
    copy: '复制题目链接', done: '已复制链接，答案留在这里。', manual: '请选择并复制下方链接。',
  }
};

export function preview(kind, lang) {
  const alt = kind==='eight' ? tables.find(c => c.lang === lang)?.share :
    kind==='postcard' ? postcards[lang].art : text[lang][kind];
  if (!['light','kana','odd','postcard','eight'].includes(kind) || !alt) throw new Error('Missing puzzle description');
  return `<meta property="og:type" content="website">
  <meta property="og:image" content="https://lazying.art/media/puzzles/${kind}.png">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">`;
}

// The audio game keeps its own copy control so the mix number travels with the link.
export function puzzleLink(lang) {
  const c = text[lang];
  return `<div class="puzzle-link" hidden>
    <button type="button" data-success="${c.done}" data-manual="${c.manual}">${c.copy}</button>
    <span role="status"></span>
    <input type="text" readonly hidden aria-label="${c.copy}">
  </div>`;
}
