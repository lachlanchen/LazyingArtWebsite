// Shared plucked-string voice. MIDI pitches run from the thickest string
// to the thinnest. Offset counts silent attack slots at the start.
export function strum(tones, rate, gain, offset = 0) {
  const out = new Float32Array(Math.round(2.16 * rate));
  const gap = Math.round(.036 * rate);
  for (const [i, note] of tones.entries()) {
    const hz = 440 * 2 ** ((note - 69) / 12);
    const begin = (i + offset) * gap;
    for (let partial = 1; partial <= 11 && partial * hz < rate / 2; partial++) {
      const omega = 2 * Math.PI * hz * partial / rate;
      let amp = gain * Math.sin(partial * .69) / partial ** 1.32;
      const decay = Math.exp(-(1.76 + .81 * partial) / rate);
      for (let j = begin; j < out.length; j++) {
        out[j] += amp * Math.sin((j - begin) * omega);
        amp *= decay;
      }
    }
  }
  for (let j = 0; j < out.length; j++) {
    out[j] *= Math.min(1, j / (.004 * rate), (out.length - 1 - j) / (.18 * rate));
  }
  return out;
}
