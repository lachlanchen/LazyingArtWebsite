import { fit } from './layout.mjs';
import { landscape } from './scene.mjs';

const zh=document.documentElement.lang==='zh-Hant';
const tr=(en,tw)=>zh?tw:en;
const get=id=>document.getElementById(id);
const fields=['title','then','now'].map(get);
const names=fields.map(field=>field.parentNode.firstChild.textContent);
const picture=get('picture'),save=get('save'),copy=get('copy'),manual=get('manual');
const message=get('message'),caption=get('caption'),initial=caption.textContent;
const page=document.createElement('canvas');
page.width=1080;page.height=1350;
const g=page.getContext('2d',{alpha:false});
const ink='#103a3b',brick='#a33b27',paper='#fff1cf';
const serif='Georgia,"Songti TC","Noto Serif TC","Noto Serif CJK TC",serif';
const plain='system-ui,sans-serif';
const font=(size,family,weight)=>weight+' '+size+'px '+family;
function line(words,x,y,size,color,style=plain,weight=600,align='left') {
  g.fillStyle=color;
  g.textBaseline='middle';
  g.textAlign=align;
  g.font=font(size,style,weight);
  g.fillText(words,x,y);
}

function block(content,y,max,area,width,weight,colour=ink) {
  const fitted=fit(content,width,area,max,34,(s,size)=>{
    g.font=font(size,serif,weight);
    return g.measureText(s).width;
  });
  if(!fitted)return false;
  const {lines,size}=fitted;
  const dy=size*1.24, first=y-(lines.length-1)*dy/2;
  lines.forEach((s,i)=>line(s,540,first+i*dy,size,colour,serif,weight,'center'));
  return true;
}

function draw([book,then,now]) {
  g.fillStyle=paper;g.fillRect(0,0,1080,1350);
  landscape(g);
  g.fillStyle=ink;g.fillRect(0,407,1080,212);
  if(!block(book,514,84,196,952,700,paper))return false;
  for(const [note,label,y] of [[then,names[1],677],[now,names[2],975]]) {
    line(label.toLocaleUpperCase(),540,y,36,brick,plain,700,'center');
    g.fillStyle='#cb916e';
    g.fillRect(78,y-1,285,2);g.fillRect(717,y-1,285,2);
    if(!block(note,y+138,62,228,916,600))return false;
  }
  g.fillStyle=ink;g.fillRect(0,1250,1080,100);
  line(tr('ON A SECOND READING','再讀一遍'),75,1299,31,paper,plain,600);
  line('LazyingArt',1006,1303,42,paper,serif,700,'right');
  return true;
}

let note='',version=0;
function update() {
  const typed=fields.map(input=>input.value.trim());
  const example=!typed.some(Boolean);
  const current=example?fields.map(input=>input.placeholder):typed;
  const complete=current.every(Boolean);
  const ok=draw(current.map(t=>t||'…'));
  note=[current[0],...current.slice(1).map((t,i)=>names[i+1]+' — '+t)].join('\n');
  if(ok){
    picture.src=page.toDataURL('image/png');
    picture.alt=note;
  }else{
    picture.removeAttribute('src');
    picture.alt=tr('Card too long','字數過多');
  }
  caption.textContent=example ? initial : tr('Your reading card','你的讀書卡');
  copy.disabled=!complete;
  save.setAttribute('aria-disabled',String(!complete||!ok));
  if(complete&&ok) save.href=picture.src;
  else save.removeAttribute('href');
  message.textContent=!ok ? tr('Shorten the longest line to fit the picture.','有句話太長了，縮短一點就可以存圖。')
    : !complete ? tr('Fill in all three lines before saving.','填好三欄就可以儲存。') : '';
  manual.hidden=true;manual.value='';
  version++;
}

copy.addEventListener('click',async()=>{
  const before=version;
  try{
    await navigator.clipboard.writeText(note);
    if(version===before)message.textContent=tr('Copied. Paste it into your notes.','已複製。貼到筆記裡就能保存。');
  }catch{
    if(version!==before)return;
    message.textContent=tr('Select and copy the text below.','請選取下方文字並複製。');
    manual.value=note;manual.hidden=false;
    manual.focus();manual.select();
  }
});

update();
fields.forEach(input=>input.addEventListener('input',update));
get('editor').hidden=false;
get('fallback').hidden=true;
