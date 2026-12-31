import { bindCard } from './bind.mjs';
import { fit } from './layout.mjs';
import { landscape } from './scene.mjs';

const zh=document.documentElement.lang==='zh-Hant';
const tr=(en,tw)=>zh?tw:en;
const get=id=>document.getElementById(id);
const fields=['title','then','now'].map(get);
const names=fields.map(field=>field.parentNode.firstChild.textContent);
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

bindCard(fields, page, draw,
  current=>[current[0],...current.slice(1).map((t,i)=>names[i+1]+' — '+t)].join('\n'),
  tr('Fill in all three lines before saving.','填好三欄就可以儲存。'));
