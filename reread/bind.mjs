export function bindCard(fields, page, draw, describe, incomplete) {
  const tr=(en,tw)=>document.documentElement.lang==='zh-Hant'?tw:en;
  const get=id=>document.getElementById(id);
  const picture=get('picture'),save=get('save'),copy=get('copy'),manual=get('manual');
  const message=get('message'),caption=get('caption'),initial=caption.textContent;
  let note='',version=0;
  function update() {
    const typed=fields.map(input=>input.value.trim());
    const example=!typed.some(Boolean);
    const current=example?fields.map(input=>input.placeholder):typed;
    const complete=current.every(Boolean);
    const ok=draw(current.map(t=>t||'…'));
    note=describe(current);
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
      : !complete ? incomplete : '';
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
}
