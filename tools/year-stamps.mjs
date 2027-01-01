// Four original stamp designs. Coordinates are in a 100 × 100 seal.
const symbols = {
  horse: `
    <path d="M17 82Q16 74 24 67L14 69C17 58 18 53 26 49L14 51C28 22 38 26 50 25L54 10Q62 15 63 23L73 15L70 34L86 61Q88 69 79 74L70 72L55 60L62 86L18 85Z"/>
    <g fill="var(--paper)">
      <path d="M34 80Q48 67 41 51Q38 45 43 37Q36 43 36 52Q37 65 27 77Z"/>
      <path d="M48 34Q51 29 57 29L56 21L60 31Q55 31 48 34M44 79L49 73L48 60L54 79Z"/>
      <path d="M56 42Q62 35 68 43Q61 51 56 42Z"/>
      <ellipse cx="77" cy="62" rx="2.5" ry="3.5" transform="rotate(-33 77 62)"/>
    </g>
    <circle cx="62" cy="42" r="2.5"/><path d="M24 44Q33 33 44 31M48 46Q47 54 55 60M70 63L81 55" class="cut"/>`,
  goat: `
    <path d="M27 43Q16 46 14 52Q16 60 27 61L29 67L33 81L41 74L50 88L58 75L65 82L72 61Q84 60 87 52Q82 45 73 43L68 35L31 35Z"/>
    <path d="M46 35C38 8 10 15 11 38Q14 53 30 48L28 40C19 41 20 29 27 30Q33 30 34 41ZM54 35C62 8 90 15 89 38Q86 53 70 48L72 40C81 41 80 29 73 30Q67 30 66 41Z"/>
    <path d="M30 46Q32 28 50 31Q68 28 70 46L58 68Q50 81 42 68Z" fill="var(--paper)"/>
    <path d="M36 50Q42 44 44 53Q39 57 36 50M64 50Q58 44 56 53Q61 57 64 50M45 62Q50 60 55 62L50 66Z"/>
    <path d="M50 64V68M46 69L50 67L54 69" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>
    <path class="cut" d="M24 48L31 51M76 48L69 51M19 23L23 27M31 22L29 26M13 35L17 34M81 23L77 27M69 22L71 26M87 35L83 34M36 42L43 38L50 43L57 38L64 42" />`,
  dragon: `
    <path d="M20 80L28 67L13 74L21 54L11 59L21 38L15 30L37 30L35 21L29 11L41 15L45 25L52 29L65 30L67 40L81 39L88 50L80 60L57 55L57 61L76 65L68 73L51 71L61 87L44 78L45 89L35 76Z"/>
    <path d="M56 30Q63 16 74 14L67 26L79 22Q78 29 66 35Z"/>
    <path d="M42 36Q50 34 60 44Q42 53 42 36Z" fill="var(--paper)"/><circle cx="51" cy="41" r="3"/>
    <circle cx="76" cy="46" r="2.6" fill="var(--paper)"/>
    <path class="cut" d="M21 34L36 39L24 47M33 55Q34 66 42 70M50 53L56 55L51 61"/>
    <path fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" d="M75 50Q98 61 81 76Q76 80 73 78"/>`,
  snake: `
    <path d="M60 65C38 53 44 37 52 33Q65 35 75 26Q71 9 53 13Q38 14 30 27C17 50 45 65 30 68L23 74L72 78Z"/>
    <path d="M43 62Q16 60 16 73Q17 88 50 87Q92 88 84 70Q81 55 65 52Q75 57 65 64Z"/>
    <circle cx="60" cy="22" r="3" fill="var(--paper)"/>
    <path class="cut" d="M34 34Q25 50 45 65M47 37L39 34M47 44L39 43M51 52L42 51M53 59L46 59M30 68Q39 63 63 65Q75 65 72 73Q68 82 28 77"/>
    <path d="M67 31Q78 41 84 33M79 36L86 40" stroke-width="3.6" stroke-linecap="round" fill="none" stroke="currentColor"/>`
};

export function stamp(kind) {
  if (!Object.hasOwn(symbols,kind)) throw new Error('Unknown seal');
  return `<svg class="stamp" viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="currentColor">
    <rect x="4" y="4" width="92" height="92" rx="15" stroke="currentColor" stroke-width="4" fill="none"/>
    <path d="M9 19Q10 9 19 9M9 81Q10 91 19 91M91 19Q90 9 81 9M91 81Q90 91 81 91" class="rim"/>
    ${symbols[kind]}
  </svg>`;
}
export function card() {
  return `<!doctype html><html lang="en"><meta charset="UTF-8"><title>5 FEB 2027</title>
  <style>
  *{box-sizing:border-box}
  body{background:#471618;margin:0;width:1200px;height:630px;display:grid;place-content:center;gap:30px;color:#ffd798;font:700 38px system-ui;--paper:#ffefd3}
  main{display:flex;gap:54px;align-items:center;justify-content:center}
  header,footer{letter-spacing:.18em;text-align:center}
  section{width:308px;height:388px;display:grid;place-items:center;background:var(--paper);border-radius:7px;box-shadow:0 9px #20070e;padding:24px;color:#b42e17;transform:rotate(-6deg)}
  section:last-child{transform:rotate(6deg);color:#07534b}
  svg{width:224px}
  .cut,.rim{stroke:var(--paper);fill:none;stroke-width:2.6;stroke-linecap:round}
  .rim{stroke:currentColor;stroke-width:1.5}
  b{font:italic 155px Georgia}
  span{font:700 62px system-ui;letter-spacing:.12em}
  footer{font-size:25px}
  </style><header>HONG KONG · 05 FEB 2027</header>
  <main><section>${stamp('horse')}<span>丙午</span></section><b>?</b><section>${stamp('goat')}<span>丁未</span></section></main>
  <footer>LAZYINGART</footer></html>`;
}
