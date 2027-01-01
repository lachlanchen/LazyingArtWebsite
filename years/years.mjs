// With scripting off the six dates remain readable inside the answer.
export function bindYears(doc) {
  const byId=id=>doc.getElementById(id);
  const context=byId('answer'), result=byId('outcome'), quiz=byId('decision'), days=byId('switch');
  const title=byId('title'), again=byId('again');
  if(!context || !result || !quiz || !days || !title || !again) return;
  const answers=[...quiz.querySelectorAll('button')];
  const options=[...days.querySelectorAll('[data-day]')];
  const frames=[...doc.querySelectorAll('#days figure')];
  if(answers.length!==3 || answers.some(x=>!x.dataset.response) ||
      options.length!==6 || frames.length!==6 ||
      !options.every((b,i)=>b.dataset.day===String(i) && b.getAttribute('aria-controls')===frames[i].id)) return;
  const select=(i)=>{
    options.forEach((button,index)=>{
      button.setAttribute('aria-pressed',String(index===i));
      frames[index].hidden=index!==i;
    });
  };
  const reset=()=>{
    answers.forEach(b=>b.setAttribute('aria-pressed','false'));
    result.textContent=result.dataset.heading;
    select(2);
  };
  answers.forEach(choice=>choice.addEventListener('click',()=>{
    answers.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
    result.textContent=choice.dataset.response;
    select(2);
    context.open=true;
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'start'});
  }));
  options.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  context.addEventListener('toggle',()=>{if(!context.open)reset()});
  again.addEventListener('click',()=>{
    context.open=false;
    reset();
    title.focus({preventScroll:true});
    title.scrollIntoView({block:'start'});
  });
  reset();
  quiz.hidden=again.hidden=days.hidden=false;
}
if (typeof document!=='undefined') bindYears(document);
