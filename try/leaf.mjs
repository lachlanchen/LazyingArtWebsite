import {colours} from './leaf-colours.mjs';

const byId=id=>document.getElementById(id);
const blend=byId('blend');
const message=byId('message');
const sheet=byId('sheet');
const toggle=byId('toggle');
const copy=byId('copy');

function show() {
  const amount=blend.valueAsNumber;
  const [l,r]=colours[amount];
  sheet.style.setProperty('--left',l);
  sheet.style.setProperty('--right',r);
  const state=amount===0?'day':amount===100?'night':'mix';
  sheet.setAttribute('aria-label',sheet.dataset[state]);
  byId('left').textContent=l;
  byId('right').textContent=r;
  byId('mix').textContent=amount+'%';
  blend.setAttribute('aria-valuetext',amount+'%');
  toggle.textContent=toggle.dataset[amount===100?'again':'go'];
  const line=amount===0?'base':amount===100?'diff':l===r?'same':'mix';
  if (message.textContent!==message.dataset[line]) message.textContent=message.dataset[line];
}
blend.addEventListener('input',show);
toggle.addEventListener('click',()=>{
  blend.value=blend.valueAsNumber===100?'0':'100';
  show();
});
show();
byId('panel').hidden=false;
byId('hint').hidden=true;
copy.addEventListener('click',async()=>{
  const url=document.querySelector('link[rel="canonical"]').href;
  try {
    await navigator.clipboard.writeText(url);
    copy.textContent=copy.dataset.done;
  } catch {
    const box=byId('fallback');
    box.hidden=false;
    box.value=url;
    box.focus();
    box.select();
  }
});
copy.hidden=false;

document.querySelector('a[href="#sources"]').addEventListener('click',()=>{
  byId('sources').open=true;
});
if(location.hash==='#sources') byId('sources').open=true;
