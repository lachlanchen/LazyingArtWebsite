// Ideal projective measurements. The second measurement acts only on the
// first minus beam, without any other spin evolution in between.
export function probabilities(degrees) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 180) {
    throw new RangeError('Choose an angle from 0° to 180°.');
  }
  const rad = degrees * Math.PI / 180;
  const onToSecond = degrees === 90 ? 0.5 : Math.sin(rad / 2) ** 2;
  const first = 1 - onToSecond;
  const conditional = onToSecond === 0 ? null : onToSecond;
  const second = onToSecond ** 2;
  const neither = onToSecond * first;
  return {first, onToSecond, conditional, second, neither, pass: 1 - neither};
}
