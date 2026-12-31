const zh = document.documentElement.lang === 'zh-Hant';
const days = document.querySelector('#days');
const replies = document.querySelector('#replies');
const months = document.querySelector('#months');
const result = document.querySelector('#result');
const rows = Array.from(document.querySelectorAll('tbody tr'));
const limits = [30, 300, 1200, Infinity];

function toCents(label) {
  const amount = /^\$(\d+)(?:\.(\d{2}))?$/.exec(label);
  if (!amount) throw new Error('Check the listed USD price');
  return 100 * Number(amount[1]) + Number(amount[2] || 0);
}
function costs(index, count) {
  if (index === 0) return zh ? '免費方案就夠了。' : 'Free covers this estimate.';
  const [name, , monthly, annual] = Array.from(rows[index].cells, cell => cell.textContent);
  const total = toCents(monthly) * count;
  const difference = total - toCents(annual);
  const dollars = cents => '$' + (cents / 100).toFixed(2);
  const saving = dollars(Math.abs(difference));
  if (zh) {
    const cheaper = difference > 0 ? '年繳' : '月繳';
    const comparison = difference === 0 ? '兩者費用相同。' : cheaper + '省下 ' + saving + '。';
    return name + ' 每月 ' + monthly + '，繳 ' + count + ' 次共 ' + dollars(total)
      + '。年繳一次付清 ' + annual + '。\n' + comparison;
  }
  const cheaper = difference > 0 ? 'annually' : 'monthly';
  const comparison = difference === 0 ? 'Both cost the same.' : 'Paying ' + cheaper + ' saves ' + saving + '.';
  return name + ' covers this estimate.\n' + count + ' × ' + monthly
    + ' = ' + dollars(total) + '.\nA year up front costs ' + annual + '.\n' + comparison;
}
function estimate() {
  const valid = [days, replies, months].every(field =>
    field.validity.valid && Number.isInteger(field.valueAsNumber));
  const total = days.valueAsNumber * replies.valueAsNumber;
  const index = valid ? limits.findIndex(limit => total <= limit) : -1;
  rows.forEach((row, n) => row.classList.toggle('match', n === index));
  if (index === -1) {
    result.textContent = zh
      ? '請輸入整數，天數為 0 至 31，每天回覆次數為 0 至 10,000，月數為 1 至 12。'
      : 'Enter whole numbers for days (0–31), replies per day (0–10,000) and months (1–12).';
    return;
  }
  const estimateText = zh
    ? '每月預計用到 ' + total.toLocaleString('zh-Hant') + ' 次 AI 回覆。'
    : total.toLocaleString('en-US') + (total === 1 ? ' reply' : ' replies') + ' this month. ';
  result.textContent = estimateText + costs(index, months.valueAsNumber);
}
document.addEventListener('input', estimate);
estimate();
