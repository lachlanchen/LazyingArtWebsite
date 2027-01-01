// One digit per round. Three positions × two possible singletons.
export const first = 60;
export const count = 6 ** 3;
const words = [
  [['light', 'L', 'en-light'], ['night', 'N', 'en-night']],
  [['藍', 'lán', 'zh-lan'], ['南', 'nán', 'zh-nan']],
  [['理', 'lei5', 'yue-lei'], ['你', 'nei5', 'yue-nei']]
];
export function setNumber(param) {
  return typeof param === 'string' && /^[1-9][0-9]{0,2}$/.test(param) && Number(param) <= count
    ? Number(param) : first;
}
export function another(current, random = Math.random()) {
  return (current + Math.floor(random * (count - 1))) % count + 1;
}
export function deck(id, lang) {
  if (!Number.isInteger(id) || id < 1 || id > count) throw new RangeError('Invalid listening set');
  return words.map((pair, i) => {
    const digit = Math.floor((id - 1) / 6 ** i) % 6;
    const odd = digit % 3;
    const key = 'ABC'[odd];
    const clips = [0, 1, 2].map(n => {
      const [text, cue, audio] = pair[Number((n === odd) === (digit >= 3))];
      return { text: text === '藍' && lang === 'zh-Hans' ? '蓝' : text, cue, audio };
    });
    return { odd, key, clips };
  });
}
