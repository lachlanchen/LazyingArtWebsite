// Position is in metres, time in seconds. At t = 0 the velocity is ±2 m/s.
// The ideal spring is fixed to the left of the track. The screen scale is
// 204 SVG units per metre; tyres roll without slipping.
export const scale = 204;
export const radius = 17;
export function frame(time, initialSign) {
  if (!Number.isFinite(time) || (initialSign !== -1 && initialSign !== 1))
    throw new RangeError('Supply a time and a direction of +1 or -1.');
  const x = initialSign * Math.sin(2 * time);
  const velocity = 2 * initialSign * Math.cos(2 * time);
  return {time, x, velocity, force: -4*x, pixels: scale*x, rotation: scale*x/radius*180/Math.PI};
}

// Short fixed end leads, with a continuous smooth helix between them.
export function coil(pixels) {
  const end = 296 + pixels, lead = 48, pitch = (end - 12 - lead) / 12;
  const path = ['M34 120H48'];
  for (let i=0; i<12; i++) {
    const x = lead + pitch*i;
    const p = (n, y) => (x+n*pitch).toFixed(2)+' '+y;
    path.push('C'+p(.14,96)+' '+p(.36,96)+' '+p(.5,120)
              +'S'+p(.86,144)+' '+p(1,120));
  }
  return path.join('')+'H'+end.toFixed(2);
}
