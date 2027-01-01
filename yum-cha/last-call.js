(() => {
  const bonus=document.querySelector('#result .late');
  if (!bonus) return;
  const lead=bonus.querySelector('.invitation');
  const scenes=[...bonus.querySelectorAll('.amendment')];
  const slips=[...bonus.querySelectorAll('[data-slip]')];
  const ending=bonus.querySelector('.clock-out');
  const tally=ending.querySelector('.tally');
  let at=-1, score=0, answered=false;
  function focus(node) {
    node.focus({preventScroll:true});
    bonus.scrollIntoView({block:'start'});
  }
  function receipt(n) {
    slips.forEach((slip,i)=>{slip.hidden=n!==i;});
  }
  function turn(n) {
    at=n;
    answered=false;
    lead.hidden=true;
    scenes.forEach((scene,i)=>{scene.hidden=i!==at;});
    ending.hidden=at!==scenes.length;
    if(!ending.hidden) {
      receipt(-1);
      tally.textContent=tally.dataset.score.replace('{n}',String(score));
      focus(ending.querySelector('h3'));
      return;
    }
    receipt(at);
    focus(scenes[at].querySelector('h3'));
  }
  function reset() {
    at=-1;
    answered=false;
    score=0;
    lead.hidden=false;
    receipt(-1);
    ending.hidden=true;
    tally.textContent='';
    scenes.forEach(scene=>{
      scene.hidden=true;
      scene.querySelector('details').open=false;
      scene.querySelector('.outcome').hidden=true;
      scene.querySelector('.outcome strong').textContent='';
      scene.querySelectorAll('.choice').forEach(choice=>{
        choice.disabled=false;
        choice.classList.remove('kept','fix');
        choice.removeAttribute('aria-pressed');
      });
    });
  }
  scenes.forEach((scene,i)=>{
    const choices=[...scene.querySelectorAll('.choice')];
    const result=scene.querySelector('.outcome');
    const correct=Number(scene.dataset.solution);
    choices.forEach((choice,j)=>choice.addEventListener('click',()=>{
      if (at!==i || answered) return;
      answered=true;
      if (j===correct) score++;
      choices.forEach((button,k)=>{
        button.disabled=true;
        button.setAttribute('aria-pressed',String(k===j));
        button.classList.toggle('kept',k===correct);
        button.classList.toggle('fix',k===j && j!==correct);
      });
      receipt(at+1);
      result.querySelector('strong').textContent=j===correct?bonus.dataset.win:bonus.dataset.fix;
      result.hidden=false;
      focus(result.querySelector('p'));
    }));
    scene.querySelector('.continue').addEventListener('click',()=>{
      if (at===i && answered) turn(at+1);
    });
  });
  bonus.querySelector('.accept').addEventListener('click',()=>{if(at===-1)turn(0);});
  bonus.querySelector('.reset-changes').addEventListener('click',()=>{reset();turn(0);});
  document.querySelector('#result .again').addEventListener('click',reset);
  reset();
  bonus.hidden=false;
})();
