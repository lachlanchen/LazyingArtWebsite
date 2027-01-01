// The target sounds never change places in the example sentence.
export const glyphs = Object.freeze([
  {sign:'ソ', sound:'so', move:'↙', dots:['M21 19 Q27 25 32 39'], sweep:'M78 16 Q70 57 30 81'},
  {sign:'ン', sound:'n', move:'↗', dots:['M16 24 Q26 26 37 34'], sweep:'M19 79 Q61 72 84 28'},
  {sign:'シ', sound:'shi', move:'↗', dots:['M23 16 Q33 18 43 24','M12 41 Q22 43 32 50'], sweep:'M24 82 Q61 73 85 32'},
  {sign:'ツ', sound:'tsu', move:'↙', dots:['M13 25 Q20 34 24 45','M39 16 Q44 25 48 36'], sweep:'M83 21 Q75 62 35 83'}
].map(row=>Object.freeze({...row, dots:Object.freeze(row.dots)})));

export function start(rnd = Math.random) {
  return { order:glyphs.map((_, i) => {
    const lo = i < 2 ? 0 : 2;
    // Move the buttons between rounds rather than let a player learn a pattern.
    return rnd() < 0.5 ? [lo,lo+1] : [lo+1,lo];
  }), given:[], phase:'choose' };
}

export function turn(state, choice) {
  const n=state.given.length;
  if (state.phase==='choose' && state.order[n]?.includes(choice)) {
    return {...state,given:[...state.given,choice],phase:'check'};
  }
  if (choice==='next' && state.phase==='check') {
    return {...state,phase:n===glyphs.length?'finish':'choose'};
  }
  return state;
}

export const score = state => state.given.filter((v,i)=>v===i).length;
