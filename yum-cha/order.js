(() => {
  const form = document.querySelector('.bill form');
  const result = document.querySelector('#result');
  const heading = result.querySelector('summary');
  const fields = [...form.querySelectorAll('fieldset')];
  const answers = [...result.querySelectorAll('li span')];
  const back = result.querySelector('.again');
  const write = (el,text) => { el.textContent = text; };
  // Retain normal radio and keyboard controls. No form is sent anywhere.
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    let n=0;
    fields.forEach((field,i) => {
      const ok = field.querySelector('input:checked').value === field.dataset.correct;
      const a = answers[i];
      write(a,ok ? result.dataset.pass : result.dataset.miss);
      a.classList.toggle('miss',!ok);
      if (ok) n++;
    });
    write(heading,result.dataset.grade.replace('{n}',String(n)));
    form.hidden=true;
    result.hidden=false;
    result.open=true;
    heading.focus({preventScroll:true});
    result.scrollIntoView({block:'start'});
  });
  function reset() {
    result.open=false;
    result.hidden=true;
    form.reset();
    form.hidden=false;
    back.hidden=false;
  }
  back.addEventListener('click',()=>{
    reset();
    document.querySelector('.counter').scrollIntoView({block:'start'});
    form.querySelector('input').focus({preventScroll:true});
  });
  reset();
  // Two independent, level pitch cues. Relative height only, no voice recording.
  const Ctx=window.AudioContext || window.webkitAudioContext;
  const selectors = [...document.querySelectorAll('.tones button')];
  const note=document.querySelector('.cue'), warning=document.querySelector('.muted');
  function enable(flag) {
    warning.hidden=flag;
    note.hidden=!flag;
    for (const b of selectors) b.disabled=!flag;
  }
  if (!Ctx) return;
  let audio, voice, latest=0;
  const stop=()=>{
    if (voice) {
      voice.gain.gain.cancelScheduledValues(audio.currentTime);
      voice.gain.gain.setTargetAtTime(0,audio.currentTime,.004);
      voice.osc.stop(audio.currentTime+.02);
      voice=null;
    }
  };
  selectors.forEach((button,idx)=>button.addEventListener('click',async()=>{
    const number=++latest;
    try {
      if(!audio || audio.state==='closed') audio=new Ctx();
      if (audio.state!=='running') await audio.resume();
      if(number!==latest || document.hidden) return;
      if(audio.state!=='running') throw new Error('Playback unavailable');
      stop();
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      osc.frequency.value=idx===0?212:162;
      osc.type='sine';
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.10,t+.025);
      gain.gain.setValueAtTime(.10,t+.39);
      gain.gain.linearRampToValueAtTime(0,t+.47);
      osc.connect(gain);gain.connect(audio.destination);
      voice={osc,gain};
      osc.onended=()=>{
        if(voice?.osc===osc) voice=null;
        osc.disconnect();gain.disconnect();
      };
      osc.start(t);osc.stop(t+.48);
    } catch {enable(false);}
  }));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {latest++;stop();}
  });
  window.addEventListener('pagehide',()=>{
    latest++;
    if(audio && audio.state!=='closed') audio.close().catch(()=>{});
    voice=audio=null;
  });
  enable(true);
})();
