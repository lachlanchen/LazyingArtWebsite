const zh = document.documentElement.lang === 'zh-Hant';
const days=document.querySelector('#days'), replies=document.querySelector('#replies');
const rows=Array.from(document.querySelectorAll('tbody tr'));
function estimate(){
  const total=days.valueAsNumber*replies.valueAsNumber;
  const i=days.validity.valid && replies.validity.valid ? [30,300,1200,Infinity].findIndex(limit=>total<=limit) : -1;
  rows.forEach((row,j)=>row.classList.toggle('match',j===i));
  const result=document.querySelector('#result');
  if(i<0){result.textContent=zh?'請輸入整數，天數為 0 至 31，每天回覆次數為 0 至 10,000。':'Enter whole numbers from 0 to 31 days and 0 to 10,000 replies.';return}
  const [name,,monthly,annual]=Array.from(rows[i].cells,cell=>cell.textContent);
  const saving=(12*Number(monthly.slice(1))-Number(annual.slice(1))).toFixed(2);
  if(zh){
    result.textContent='這個月預計用到 '+total.toLocaleString('zh-Hant')+' 次 AI 回覆。'+(i===0?'免費方案就夠了。':name+' 每月 '+monthly+' 即可涵蓋。若全年使用，年繳 '+annual+' 比連續月繳 12 次省下 $'+saving+'。');
    return;
  }
  result.textContent=total.toLocaleString('en-US')+' replies this month. '+(i===0?'Free covers this estimate.':name+' covers this estimate for '+monthly+' a month. A full year at '+annual+' saves $'+saving+' compared with 12 monthly payments.');
}
document.addEventListener('input',estimate);
estimate();
