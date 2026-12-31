// Measure with the same font used to draw the card. Always preserve whole graphemes.
const graphemes = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
const closing = /^[，。！：、？…）」』》’”?!.,;:]/u;
const opening = /[（「『《‘“]$/u;
export function wrap(s, width, measure) {
  const units = graphemes ? [...graphemes.segment(s)].map(x => x.segment) : Array.from(s);
  const lines = [];
  while (units.length) {
    while (units.length && /^\s+$/u.test(units[0])) units.shift();
    if (!units.length) break;
    let end = 0, split = 0;
    while (end < units.length && measure(units.slice(0, end + 1).join('')) <= width) {
      end++;
      if (/\s/u.test(units[end - 1]) || /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(units[end - 1])) {
        split = end;
      }
    }
    if (!end) return null;
    if (end < units.length) {
      if (split > 0 && !/^\s/u.test(units[end])) end = split;
      while (end > 1 && (closing.test(units[end]) || opening.test(units[end - 1]))) end--;
    }
    const line = units.splice(0, end).join('').trim();
    if (line) lines.push(line);
  }
  return lines;
}

export function fit(s, width, height, start, min, measure) {
  for (let size = start; size >= min; size -= 2) {
    const lines = wrap(s, width, t => measure(t, size));
    if (lines && lines.length * size * 1.24 <= height) return {lines,size};
  }
  return null;
}
