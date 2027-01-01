export const subjects = ['공', '궁'];
export const backgrounds = ['논', '눈'];
export const orders = [3, 1, 2, 0];

export function change(scene, key) {
  if (!Number.isInteger(scene) || scene < 0 || scene > 3) throw new RangeError('scene');
  const subject = subjects.indexOf(key), backdrop = backgrounds.indexOf(key);
  if (subject >= 0) return subject * 2 + (scene % 2);
  if (backdrop >= 0) return scene - (scene % 2) + backdrop;
  throw new RangeError('stamp');
}

function start(board) {
  const print = board.querySelector('figure');
  const labels = [...board.querySelectorAll('figcaption span')];
  const keys = [...board.querySelectorAll('button[data-key]')];
  const confirm = board.querySelector('.advance');
  const step = board.querySelector('.step');
  const prompt = board.querySelector('h2');
  const done = board.querySelector('.complete');
  const set = board.querySelector('.switches');
  const hint = board.querySelector('.hint');
  const status = board.querySelector('[role="status"]');
  let scene = 0, pos = 0;

  function update(announce) {
    print.dataset.scene = String(scene);
    labels.forEach((label, i) => {label.hidden = scene !== i;});
    for (const button of keys) {
      button.setAttribute('aria-pressed', String(change(scene, button.dataset.key) === scene));
    }
    const won = scene === orders[pos];
    const finished = pos === orders.length;
    set.hidden = hint.hidden = finished;
    done.hidden = !finished;
    confirm.hidden = !won;
    confirm.textContent = pos === orders.length - 1 ? confirm.dataset.last : confirm.dataset.next;
    step.textContent = finished ? step.dataset.done : String(pos + 1) + ' / ' + orders.length;
    prompt.textContent = finished ? prompt.dataset.finish : prompt.dataset['order' + orders[pos]];
    status.textContent = announce ? labels[scene].textContent + (won ? ' ' + status.dataset.hit : '') : '';
  }
  for (const key of keys) {
    key.addEventListener('click', () => {
      scene = change(scene, key.dataset.key);
      update(true);
    });
  }
  confirm.addEventListener('click', () => {
    if (scene !== orders[pos]) return;
    pos++;
    update(false);
    prompt.focus();
  });
  board.querySelector('.reset').addEventListener('click', () => {
    scene = pos = 0;
    update(false);
    prompt.focus();
  });
  update(false);
  board.hidden = false;
}

if (typeof document !== 'undefined') start(document.getElementById('press'));
