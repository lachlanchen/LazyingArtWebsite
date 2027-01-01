// Original vector controls, shared by the table and its link card.
export const defs = `<svg class="symbols" aria-hidden="true" focusable="false" width="0" height="0">
 <defs>
  <radialGradient id="skin" cx="42%" cy="29%" r="72%">
   <stop stop-color="#fffdf0"/><stop offset=".55" stop-color="#ffe6c7"/><stop offset="1" stop-color="#ed9770"/>
  </radialGradient>
  <linearGradient id="bamboo" x2=".3" y2="1">
   <stop stop-color="#ffe3a2"/><stop offset="1" stop-color="#e49c48"/>
  </linearGradient>
  <pattern id="slats" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(39)">
   <path d="M0 2H12M2 3v9" stroke="#92501f" stroke-width="2.6"/>
  </pattern>
  <symbol id="har" viewBox="0 0 76 61">
   <ellipse fill="#452410" opacity=".18" cx="38" cy="50" rx="30" ry="8"/>
   <path d="M4 37Q7 24 18 17L25 9 31 10Q35 2 43 8 51 4 54 13 67 13 65 24Q77 31 72 40Q67 56 41 55 11 57 4 37Z" fill="url(#skin)" stroke="#9e4d26" stroke-width="2.2" stroke-linejoin="round"/>
   <path d="M17 38Q20 23 42 22 60 24 61 34T41 47Q24 48 17 38Z" fill="#ff8b61" opacity=".46"/>
   <path d="M13 28Q26 23 42 23 54 21 66 28" fill="none" stroke="#fffbea" opacity=".9" stroke-width="5.3"/>
   <path d="M18 17Q13 25 16 33M30 11Q23 22 26 32M42 9Q33 18 38 30M54 14Q45 17 49 32M64 23Q59 22 60 31" stroke-width="2.8" fill="none" stroke="#e49563" stroke-linecap="round"/>
   <path d="M16 41Q23 49 37 49" fill="none" stroke="#fff9e1" stroke-width="3.8" stroke-linecap="round"/>
  </symbol>
  <symbol id="basket" viewBox="0 0 204 208">
   <circle cx="102" cy="106" r="99" fill="#96511d"/>
   <circle cx="102" cy="100" r="97" fill="url(#bamboo)" stroke="#643819" stroke-width="3"/>
   <circle cx="102" cy="100" r="85" fill="#ab6728" stroke="#87491c" stroke-width="2"/>
   <circle cx="102" cy="102" r="81" fill="url(#slats)"/>
   <circle cx="102" cy="103" r="76" fill="#fbf0ce" stroke="#fee2a0" stroke-dasharray="5 7" stroke-width="5"/>
   <g fill="none" stroke="#96571e" stroke-width="3">
    <path d="M24 44l8 7m-5-13 9 8M170 149l10 7m-13-2 9 7"/>
    <path d="M9 105a90 90 0 0 0 52 77" stroke="#fff1bb"/>
   </g>
   <use href="#har" x="34" y="42" width="73" height="59" transform="rotate(-34 70 72)"/>
   <use href="#har" x="104" y="45" width="73" height="59" transform="rotate(47 139 76)"/>
   <use href="#har" x="35" y="101" width="73" height="59" transform="rotate(17 71 132)"/>
   <use href="#har" x="102" y="109" width="73" height="59" transform="rotate(-32 138 136)"/>
  </symbol>
 </defs>
</svg>`;

export const dish = (what='basket') => `<svg class="${what}" viewBox="0 0 ${what==='basket'?'204 208':'76 61'}" aria-hidden="true" focusable="false"><use href="#${what}"/></svg>`;

// Numeric, language-neutral preview. Capture this HTML at 1200 x 630, device scale 1.
export function card(){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>4 · 4 or 5 · 3?</title>
<style>
html,body{overflow:hidden}
*{box-sizing:border-box}body{margin:0;background:#0b5149;width:1200px;height:630px;color:#ffefc9;font:800 46px system-ui;display:flex;align-items:center;justify-content:center;gap:74px}
.symbols{position:absolute}article{width:501px;position:relative;height:566px}
.basket{width:346px;position:absolute;transform:rotate(-9deg);filter:drop-shadow(0 12px 0 #073932)}
.basket+.basket{transform:rotate(15deg);bottom:0;right:0}
section{background:#fff8e9;color:#12372f;text-align:center;width:460px;border-radius:29px;box-shadow:0 13px #053e34;transform:rotate(3deg);padding:34px 27px}
b{font-size:122px;line-height:1.17;display:block}i{display:inline-block;font:900 65px/93px system-ui;background:#ae3826;color:#fff8e9;border-radius:100%;width:93px}
small{display:block;border-top:4px dashed #c2aa83;font-size:34px;letter-spacing:4px;margin-top:20px;padding-top:14px}
</style><body>${defs}<article>${dish()}${dish()}</article><section><b>4 · 4</b><i>?</i><b>5 · 3</b><small>LazyingArt</small></section></body></html>`;
}
