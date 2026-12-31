import {probabilities} from './paths.mjs';

const byId = id => document.getElementById(id);
const chinese = document.documentElement.lang === 'zh-Hans';
const text = (en,zh) => chinese ? zh : en;
const percent = value => value === null ? '—' : Number((100 * value).toFixed(2)) + '%';
const dial = byId('angle');
const choices = document.querySelectorAll('button[data-deg]');

function draw() {
  const degrees = dial.valueAsNumber;
  const odds = probabilities(degrees);
  byId('needle').setAttribute('transform','rotate(' + degrees + ' 80 80)');
  byId('theta').textContent = degrees + '°';
  dial.setAttribute('aria-valuetext',degrees + text(' degrees from up',' 度，以上方为起点'));
  for (const btn of choices) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.deg) === degrees));
  }
  for (const name of ['first','second','neither']) {
    byId(name + '-bar').style.width = odds[name] * 100 + '%';
    byId(name).textContent = percent(odds[name]);
  }
  const total = percent(odds.pass);
  byId('pass').textContent = total;
  const remaining = percent(odds.onToSecond);
  const chance = percent(odds.conditional);
  const explanation = degrees === 0
    ? text('The first arrow points up. Every spin is already up, so the second instrument gets no particles.',
           '第一个箭头朝上。粒子一开始就是向上态，第一关全部通过，第二台仪器收不到粒子。')
    : degrees === 180
      ? text('The first arrow points down. Every particle gives − and stays in the up state. The second arrow points up, so every particle gives +.',
             '第一个箭头朝下。第一关全是 −，粒子仍处于向上态。第二个箭头朝上，所以第二关全是 +。')
      : text(remaining + ' reach the second instrument in the state opposite to the first arrow. Each now has a ' + chance + ' chance of passing there.',
             '有 ' + remaining + ' 进入第二关，状态与第一个箭头相反。这些粒子在第二关测出 + 的概率是 ' + chance + '。');
  byId('explain').textContent = explanation;
  byId('spoken').textContent = text(
    total + ' pass. First ' + percent(odds.first) + ', second ' + percent(odds.second) + ', neither ' + percent(odds.neither) + '.',
    '总通过率 ' + total + '。第一关通过 ' + percent(odds.first) + '，第二关通过 ' + percent(odds.second) + '，两关都没通过 ' + percent(odds.neither) + '。');
}

dial.addEventListener('input',draw);
for (const btn of choices) {
  btn.addEventListener('click', () => {
    dial.value = btn.dataset.deg;
    draw();
  });
}
byId('controls').disabled = false;
draw();
