import { bindCard } from './bind.mjs';
import { fit } from './layout.mjs';

const zh = document.documentElement.lang === 'zh-Hant';
const tr = (en,tw) => zh ? tw : en;
const serif = 'Georgia,"Songti TC","Noto Serif TC","Noto Serif CJK TC",serif';
const mono = '"Courier New",monospace';
const sans = 'system-ui,sans-serif';
const ink = '#142f42', teal = '#11645f', vermilion = '#b73622', paper = '#fff5d9';
const page = document.createElement('canvas');
page.width = 1080; page.height = 1350;
const g = page.getContext('2d',{alpha:false});

function box(x,y,w,h,c) {
  g.fillStyle=c; g.fillRect(x,y,w,h);
}
function ellipse(x,y,w,h,c) {
  g.beginPath(); g.ellipse(x,y,w,h,0,0,Math.PI*2);
  g.fillStyle=c; g.fill();
}
function shape(d,c) {
  g.fillStyle=c; g.fill(new Path2D(d));
}
function text(s,x,y,size,c,family=serif,align='left',weight=700) {
  g.fillStyle=c; g.textAlign=align; g.textBaseline='middle';
  g.font=weight+' '+size+'px '+family;
  g.fillText(s,x,y);
}
function heading(label,y) {
  text(label,150,y,36,teal,sans);
  const end=176+g.measureText(label).width;
  box(end,y,922-end,2,'#509d99');
}
function type(s,y,width,height,top) {
  const measure=(t,n)=>{
    g.font='700 '+n+'px '+serif;
    return g.measureText(t).width;
  };
  // Keep two short sentences on their own lines when they both fit.
  const value = s.replace(/\s+/gu,' ').trim();
  const fitted=fit(value,width,height,top,34,measure);
  if(!fitted) return false;
  const {size}=fitted;
  const sentences=value.match(/[^。！？.!?]+[。！？.!?]?/gu)?.map(t=>t.trim()) || [];
  const lines=fitted.lines.length===2 && sentences.length===2 &&
    sentences.join('').replace(/ /g,'')===value.replace(/ /g,'') &&
    sentences.every(t=>t && measure(t,size)<=width) ? sentences : fitted.lines;
  const dy=size*1.24;
  lines.forEach((line,i)=>text(line,150,y+(i-(lines.length-1)/2)*dy,size,ink));
  return true;
}

function cover() {
  box(0,0,1080,1350,'#104f4e');
  for(let i=0;i<1350;i+=7) box(0,i,1080,1,'#fcebc019');
  for(let j=0;j<1080;j+=9) box(j,0,1,1350,'#0a192a25');
  for(let x=22;x<1080;x+=94) for(let y=25;y<1370;y+=105) {
    g.save();
    g.translate(x,y);
    shape('M0 -8 Q1 -1 7 0 Q1 1 0 8 Q-1 1 -7 0 Q-1 -1 0 -8','#d2ae5c98');
    g.restore();
  }
  box(49,0,8,1350,'#113a39');
  box(58,0,4,1350,'#ffc88251');
  box(97,73,889,1227,'#0a2639a0');
  box(88,63,894,1235,paper);
  box(112,64,2,960,'#cc795759');
  box(119,64,2,960,'#cc795750');
  shape('M826 0 L908 0 L908 214 L867 177 L826 214 Z',vermilion);
  box(834,0,2,201,'#f7b366');
  box(898,0,2,201,'#f7b366');
  for(let i=0;i<3;i++) box(852,57+i*14,30,4,'#ffc67c');
}

function seal() {
  g.save(); g.translate(349,1116); g.rotate(-.083);
  g.strokeStyle=vermilion; g.lineWidth=8;
  g.strokeRect(-207,-89,414,178);
  g.lineWidth=2.5; g.strokeRect(-197,-79,394,158);
  text(tr('KEEP READING','准 予 續 借'),0,-42,zh?33:32,vermilion,zh?sans:mono,'center');
  text('2 0 2 7',0,29,80,vermilion,mono,'center');
  g.restore();
}

// The cat behind the book pocket is drawn in the same three inks as the slip.
function librarian() {
  const cat='#182839', gold='#ffd267';
  shape('M644 1066 Q622 1017 634 955 L636 863 Q638 840 655 855 L733 908 Q777 900 821 908 L895 841 Q911 827 912 849 L918 960 Q939 1013 906 1066 Z',cat);
  shape('M653 880 L704 918 L657 933 Z M893 868 L893 928 L852 914 Z','#c7714e');
  for(const x of [714,840]) {
    ellipse(x,973,35,34,gold);
    ellipse(x-11,973,11,28,cat);
    ellipse(x-17,964,4,5,paper);
  }
  shape('M763 994 Q776 988 791 994 L778 1008 Z','#ff966e');
  g.lineWidth=3; g.strokeStyle=paper;
  g.stroke(new Path2D('M778 1007 Q770 1028 748 1016 M778 1007 Q786 1026 808 1014 M682 1002 l-83 -20 M682 1014 l-89 5 M870 1001 l78 -24 M870 1014 l77 7'));
}

function pocket() {
  box(90,1058,891,16,'#603d2036');
  box(79,1049,915,258,'#eac688');
  box(79,1049,915,7,'#fadfa3');
  g.strokeStyle='#745031'; g.lineWidth=2.5; g.setLineDash([14,10]);
  g.stroke(new Path2D('M96 1069 L96 1290 L977 1290 L977 1069'));
  g.setLineDash([]);
  for(const x of [689,865]) {
    ellipse(x,1062,50,37,'#182839');
    for(const dx of [-12,12]) {
      g.strokeStyle='#d8a669'; g.lineWidth=3; g.beginPath();
      g.moveTo(x+dx,1080); g.lineTo(x+dx,1098); g.stroke();
    }
  }
  text('LazyingArt',925,1197,48,ink,serif,'right');
  text('P O C K E T   L I B R A R Y',922,1246,21,ink,mono,'right');
}

const fields=['title','reason'].map(id=>document.getElementById(id));
function draw([book,reason]) {
  cover();
  text(tr('POCKET BOOK CLUB','口 袋 讀 書 會'),150,137,36,teal,zh?sans:mono);
  text(tr('One more year','跨年續借單'),145,240,zh?96:86,ink);
  box(150,315,770,5,ink);
  box(150,326,770,2,ink);
  heading(tr('BOOK','書名'),388);
  if(!type(book,523,769,192,zh?88:74)) return false;
  heading(tr('REASON FOR RENEWAL','續借理由'),644);
  if(!type(reason,796,769,229,zh?65:60)) return false;
  g.save(); g.translate(0,420); g.scale(1,.6); librarian(); g.restore();
  pocket(); seal();
  return true;
}

if(draw(['',''])) {
  const blank = document.getElementById('blank');
  blank.href = page.toDataURL('image/png');
  blank.hidden = false;
}

bindCard(fields,page,draw,([book,why])=>[
  tr('One book for 2027','跨年續借單 · 2027'),
  book,
  why
].join('\n'),tr('Fill in the title and the reason to save your card.','填上書名和理由，就能存圖。'));
