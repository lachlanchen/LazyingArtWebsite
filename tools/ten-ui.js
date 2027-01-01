const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const panels = all('[data-pair]');
const fields = panels.map(panel=>Array.from(panel.querySelectorAll('.fields'),row=>Array.from(row.querySelectorAll('input,select'))));
let limit = 1, preview=false, backup=[];
function values(){
  return fields.map(pair=>pair.map(row=>row.map(el=>el.value)));
}
function fillSheet(state){
  fields.forEach((pair,i)=>pair.forEach((row,j)=>row.forEach((el,k)=>{el.value=state[i]?.[j]?.[k]??'';})));
}
function emptySheet(){
  return !preview && fields.every(pair=>pair.every(row=>row.every(el=>el.value==='')));
}
function render() {
  const active = preview?example.length:limit;
  const result = measure(values());
  const {matched,incomplete,difference,ledger,columns} = result;
  const logged = columns[0].logged+columns[1].logged;
  $('#sheet').classList.toggle('example',preview);
  $('#sample').textContent = preview?words.back:words.sample;
  $('#sample').setAttribute('aria-pressed',String(preview));
  $('#sheet-name').textContent = preview?words.sampleNote:words.current;
  $('#head').textContent = matched
    ? (difference ? (difference>0?words.faster:words.slower)+'  '+clock(Math.abs(difference)) : words.parity)
    : words.start;
  $('#matches').textContent = (preview?words.preview+' · ':'')+words.count+' · '+matched;
  $('.return').hidden=!preview;
  const max = Math.max(1,...columns.map(c=>c.time));
  for (const [i,col] of columns.entries()) {
    $('#time'+i).textContent = matched?clock(col.time):'—';
    $('#bar'+i).style.width = col.time/max*100+'%';
    for (const counter of ['logged','removed','facts','open']) $('#'+counter+i).textContent = col[counter];
  }
  $('#partial').textContent = incomplete?words.left+' · '+incomplete:'';
  $('#export').disabled = !logged || incomplete>0;
  $('#resume').disabled = !emptySheet();
  $('#add').hidden = $('#more').hidden = preview || active===panels.length;
  for (const [i,panel] of panels.entries()) {
    panel.classList.toggle('later',i>=active);
    const {entries,usable} = ledger[i];
    const waiting=entries.some(e=>e.outcome==='open');
    const flag=panel.querySelector('.flag');
    flag.textContent = usable?words.counted:waiting?words.wait:entries.some(e=>e.state!=='blank')?words.partial:'';
    flag.classList.toggle('ready',usable);
    flag.classList.toggle('waiting',waiting);
    fields[i].forEach((row,j)=>{
      const invalid=entries[j].state==='invalid';
      const partial=entries[j].state==='partial';
      row.forEach((el,k)=>{
        el.disabled=preview;
        if(k<2)el.setAttribute('aria-invalid',String(invalid));
        el.classList.toggle('missing',partial && (k===2?!el.value:!row[0].value&&!row[1].value));
      });
      panel.querySelectorAll('.invalid')[j].hidden=!invalid;
    });
  }
  const summary=[preview?words.sampleNote:words.current];
  if (logged) {
    summary.push(words.count+' '+matched);
    if (matched) summary.push(words.sums+' ('+words.wall+')');
    if (matched) columns.forEach((col,i)=>summary.push(words.names[i]+' '+clock(col.time)));
    summary.push(words.totals);
    columns.forEach((c,i)=>summary.push([words.names[i],words.checked+' '+c.logged,words.removed+' '+c.removed,words.corrections+' '+c.facts,words.pending+' '+c.open].join(' · ')));
    summary.push(words.scope);
    if(incomplete)summary.push($('#partial').textContent);
  }
  summary.push('',words.prompt);
  $('#message').textContent=summary.join('\n');
  $('#copied').textContent='';
  return result;
}
function jump(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}
$('#add').onclick=()=>{
  if(preview||limit===10)return;
  renderMore(limit+1);
};
function renderMore(n) {
  const first=panels[limit];
  limit=n;
  render();
  jump(first);
}
$('#more').onclick=()=>{if(!preview&&limit<10)renderMore(10);};
$('#sample').onclick=()=>{
  if (!preview) backup=values();
  preview=!preview;
  $('#restored').textContent='';
  fillSheet(preview?example:backup);
  render();
  if(preview && window.matchMedia('(max-width:720px)').matches)jump($('#summary'));
  if(!preview)jump($('#sample'));
};
$('#return').onclick=()=>{ if(preview)$('#sample').click(); };
function updateSheet(){
  $('#restored').textContent='';
  render();
}
$('#sheet').addEventListener('input',updateSheet);
$('#sheet').addEventListener('change',updateSheet);
const saved=$('#saved');
$('#resume').onclick=()=>{if(emptySheet())saved.click();};
saved.onchange=async()=>{
  const file=saved.files[0];
  saved.value='';
  if(!file)return;
  const status=$('#restored');
  if(!emptySheet()){status.textContent=words.occupied;return;}
  let rows=null;
  try {
    if(file.size<=2048)rows=reopen(await file.text());
  } catch { /* Unreadable files leave the sheet untouched. */ }
  if(!emptySheet()){status.textContent=words.occupied;return;}
  if(!rows){status.textContent=words.wrong;return;}
  limit=Math.max(limit,rows.length);
  fillSheet(rows);
  render();
  status.textContent=words.loaded;
  const pending=rows.findIndex(pair=>pair.some(row=>row[2]==='open'));
  jump(panels[Math.max(0,pending)]);
};
$('#export').onclick=()=>{
  const result=render();
  if ($('#export').disabled)return;
  const a=document.createElement('a');
  a.download=(preview?'example-':'')+'listing-times.csv';
  a.href=URL.createObjectURL(new Blob([csv(result,preview)],{type:'text/csv;charset=utf-8'}));
  document.body.appendChild(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#print').onclick=()=>window.print();
$('#copy').onclick=async()=>{
  const message=$('#message');
  try {
    await navigator.clipboard.writeText(message.textContent);
    $('#copied').textContent=words.copied;
  } catch {
    const range=document.createRange();
    range.selectNodeContents(message);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#copied').textContent=words.fallback;
  }
};
render();
document.documentElement.classList.add('js');
