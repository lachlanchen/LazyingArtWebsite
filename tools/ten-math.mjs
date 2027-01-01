// Pairs are [manual, AI-assisted]. The outcome is the highest applicable
// severity. Rows retain times for waiting listings even though they're not ready.
export const classes = ['clean', 'wording', 'removed', 'corrected', 'open'];

export const example = [
  [['9','50','wording'],['5','32','corrected']],
  [['11','02','clean'],['10','31','removed']],
  [['8','50','clean'],['9','02','wording']],
  [['8','15','corrected'],['3','54','open']]
];

export function entry([minutes, seconds, outcome]) {
  const blank = minutes === '' && seconds === '';
  if (blank && !outcome) return {state:'blank'};
  const time = 60 * Number(minutes) + Number(seconds);
  if (!/^\d{0,3}$/.test(minutes) || !/^\d{0,2}$/.test(seconds)
      || Number(minutes)>599 || Number(seconds)>59 || (!blank && !time)) {
    return {state:'invalid'};
  }
  if (blank || !classes.includes(outcome)) return {state:'partial'};
  return {state:'logged',time,outcome};
}

export function measure(pairs) {
  const columns = [0,1].map(()=>({time:0, logged:0, removed:0, facts:0, open:0}));
  let matched = 0, incomplete = 0;
  const ledger = pairs.map(pair=>{
    const entries = pair.map(entry);
    const usable = entries.every(e=>e.state==='logged' && e.outcome!=='open');
    if (usable) matched++;
    entries.forEach((e,i)=>{
      if (e.state!=='logged') {
        if (e.state!=='blank') incomplete++;
        return;
      }
      columns[i].logged++;
      if (e.outcome==='open') columns[i].open++;
      if (e.outcome==='removed') columns[i].removed++;
      if (e.outcome==='corrected') columns[i].facts++;
      if (usable) columns[i].time+=e.time;
    });
    return {entries,usable};
  });
  return {columns,ledger,matched,incomplete,difference:columns[0].time-columns[1].time};
}

export function clock(total) {
  return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
}

// No copied text or unparsed input is exported. One line per logged listing.
export function csv(result, demo) {
  const rows = [['sheet','pair','method','seconds','outcome','timed_comparison']];
  result.ledger.forEach(({entries,usable},n)=>entries.forEach((e,i)=>{
    if(e.state==='logged')rows.push([demo?'example':'personal',n+1,i?'AI draft':'by hand',e.time,e.outcome,usable?1:0]);
  }));
  return rows.map(r=>r.join(',')).join('\r\n')+'\r\n';
}

// Only reopen this worksheet's personal export. Rebuilding the CSV checks
// order, duplicate rows, the header and every timed_comparison flag.
export function reopen(raw) {
  if (typeof raw!=='string' || raw.length>2048) return null;
  const text=raw.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\n$/,'');
  const rows=text.split('\n');
  if (rows.length<2 || rows.length>21) return null;
  const pairs=Array.from({length:10},()=>[ ['','',''], ['','',''] ]);
  let count=0;
  for (const line of rows.slice(1)) {
    const [type,no,method,secs,outcome]=line.split(',');
    const index=['by hand','AI draft'].indexOf(method);
    if (type!=='personal' || !/^(?:[1-9]|10)$/.test(no) || index<0 ||
        !/^[1-9]\d{0,4}$/.test(secs) || Number(secs)>35999 ||
        !classes.includes(outcome)) return null;
    pairs[Number(no)-1][index]=[...clock(Number(secs)).split(':'),outcome];
    count=Math.max(count,Number(no));
  }
  const restored=pairs.slice(0,count);
  return csv(measure(restored),false).replace(/\r\n/g,'\n') === text+'\n' ? restored : null;
}
