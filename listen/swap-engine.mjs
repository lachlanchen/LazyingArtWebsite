// One orientation bit and six independent L / N choices.
// Keep this arrangement stable so a shared link always sounds the same.
export const sets = [
  [['lap','nap'],['lock','knock'],['line','nine']],
  [['low','no'],['life','knife'],['lot','not']]
];
export const practice = ['light','night'];
export function decode(hash) {
  const match=/^#set-(0|[1-9]\d{0,2})$/.exec(hash);
  if (!match || Number(match[1])>=128) return null;
  return Number(match[1]);
}
export function selectSet(code) {
  if (!Number.isInteger(code) || code<0 || code>=128) throw new RangeError('set');
  const a = code >> 6;
  return [...sets[a],...sets[1-a]].map((pair,i)=>({
    pair,
    index:i,
    key:(code>>i)&1
  }));
}
export function swap(code,rnd=Math.random()) {
  if (!Number.isFinite(rnd) || rnd<0 || rnd>=1) throw new RangeError('random');
  const flip = selectSet(code)[0].pair === sets[0][0] ? 64 : 0;
  return flip + Math.floor(rnd*64);
}
export function review(code,answers) {
  if (!Array.isArray(answers) || answers.length!==6) throw new Error('six answers needed');
  const rows=selectSet(code).map(({pair,index,key})=>{
    const guess=answers[index];
    if (!Number.isInteger(guess) || guess<0 || guess>2) throw new RangeError('answer');
    return {pair,key,guess,win:key===guess};
  });
  const blocks=[rows.slice(0,3),rows.slice(3)];
  const scores=blocks.map(block=>({
    matches:block.filter(row=>row.win).length,
    unsure:block.filter(row=>row.guess===2).length
  }));
  return {blocks,scores,focus:(rows.find(row=>!row.win)||rows[3]).pair};
}
