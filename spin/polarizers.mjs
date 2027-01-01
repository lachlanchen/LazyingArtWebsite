// Fractions of intensity AFTER the first ideal linear polarizer.
export function readings(degrees, present) {
  if (!Number.isFinite(degrees) || degrees < 0 || degrees > 90) throw new RangeError('0°–90°');
  if (typeof present !== 'boolean') throw new TypeError('Expected a filter position.');
  if (!present || degrees === 0) return {middle:1, end:0};
  if (degrees === 90) return {middle:0, end:0};
  const theta = degrees * Math.PI / 180;
  const middle = Math.cos(theta) ** 2;
  return {middle, end:middle * Math.sin(theta) ** 2};
}

export function meter(fraction) {
  return Number((fraction * 100).toFixed(2)) + '%';
}

export function mount(root) {
  const get = id => root.querySelector('#' + id);
  const insert = get('insert'), angle = get('angle'), out = get('out');
  let present = false;
  function show() {
    const degrees = angle.valueAsNumber;
    const {middle, end} = readings(degrees, present);
    root.dataset.present = String(present);
    get('axis').setAttribute('transform', 'rotate(' + degrees + ' 180 68)');
    get('after').textContent = meter(middle);
    get('final').textContent = meter(end);
    get('rotation').textContent = degrees + '°';
    angle.setAttribute('aria-valuetext', degrees + '°');
    // The pictured glow is a visual cue. Only the meters give intensities.
    get('path2').style.opacity = String(Math.sqrt(middle));
    get('path3').style.opacity = String(Math.sqrt(end));
    insert.textContent = insert.dataset[present ? 'remove' : 'insert'];
    for (const b of root.querySelectorAll('[data-deg]')) {
      b.setAttribute('aria-pressed',String(present && Number(b.dataset.deg) === degrees));
    }
    out.textContent = present ? out.dataset.reading.replace('{angle}', degrees)
      .replace('{middle}', meter(middle)).replace('{end}', meter(end)) : out.dataset.empty;
  }
  insert.addEventListener('click', () => {present = !present; show();});
  angle.addEventListener('input', () => {present = true; show();});
  for (const b of root.querySelectorAll('[data-deg]')) {
    b.addEventListener('click', () => {angle.value = b.dataset.deg; present = true; show();});
  }
  show();
  get('panel').hidden = false;
}

if (typeof document !== 'undefined') mount(document.getElementById('bench'));
