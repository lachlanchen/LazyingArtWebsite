import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { notes, voice, bindBass } from '../first-pulse/compare.mjs';

test('x02210 and 002210 differ by the low E only, even when transposed', () => {
  for (const up of [0, 12]) for (const low of [false, true]) {
    const expected = [40,45,52,57,60,64].slice(low ? 0 : 1).map(n => n + up);
    assert.deepEqual(notes(low, false, up>0), expected);
    assert.deepEqual(notes(low, true, up>0), expected.slice(0,1));
  }
});

test('all eight strums and isolated notes start and end cleanly with headroom', () => {
  for (const rate of [44100, 48000]) for (const up of [true,false]) {
    for (const low of [true, false]) for (const alone of [true,false]) {
      const pcm = voice(low, alone, up, rate);
      assert.equal(pcm.length, rate * 2.16);
      assert.equal(Math.abs(pcm[0]), 0);
      assert.equal(Math.abs(pcm.at(-1)), 0);
      const peak = pcm.reduce((max,y)=>Math.max(max, Math.abs(y)),0);
      assert.ok(peak > .2 && peak < .8);
      if (!alone) continue;
      // Verify the pitch from upward crossings, without using the renderer's formula.
      const str = pcm.slice(rate*.45,rate*1.45);
      const count = str.reduce((n,y,i) => n + (i>0 && str[i-1]<0 && y>=0 ? 1 : 0), 0);
      assert.ok(Math.abs(count-(low ? 82.41 : 110)*(up?2:1)) <= 1, count);
    }
  }
});

function env() {
  const el = () => ({dataset:{},disabled:true, addEventListener(name,callback) {this[name] = callback;}});
  const hint={textContent:'listen',dataset:{blocked:'use guitar'}};
  const view = el();
  view.defaultView = el();
  const controls = {button:[el(),el()],input:[el(),el()]};
  const root = {ownerDocument:view,querySelector:()=>hint,querySelectorAll:sel=>controls[sel]};
  const live=new Set(), pending=[];
  class Context {
    sampleRate=44100;
    state='suspended';
    resume(){return new Promise((resolve,reject)=>pending.push({resolve,reject}));}
    createBuffer(){ return {getChannelData:()=>new Float32Array(100000)}; }
    createBufferSource(){
      return {
        connect(){}, start(){assert.equal(live.size,0);live.add(this);},
        disconnect(){this.gone=true;}, stop(){live.delete(this);}
      };
    }
  }
  return {Context,live,pending,root,view,hint,...controls};
}

test('the last tap owns playback, even if the first resume arrives late', async()=>{
  const {Context,live,pending,root,view,button:[a,b],input}=env();
  bindBass(root, Context);
  assert.ok(!a.disabled && !b.disabled);
  assert.equal(live.size,0);
  const x=a.click(),y=b.click();
  pending[1].resolve();await y;
  pending[0].resolve();await x;
  assert.equal(b.dataset.playing,'true');
  assert.equal(live.size,1);
  const old=[...live][0], late=old.onended;
  const z=a.click();
  assert.equal(old.gone,true);
  pending[2].resolve();await z;
  late();
  assert.equal(live.size,1);
  input[0].change();
  assert.equal(live.size,0);
  const leaving=b.click();
  view.defaultView.pagehide();
  pending[3].resolve();await leaving;
  assert.equal(live.size,0);
  const active=b.click();
  pending[4].resolve();await active;
  view.hidden=true;
  view.visibilitychange();
  assert.equal(live.size,0);
});

test('missing or refused audio keeps the fret numbers and falls back to a silent exercise', async()=>{
  const {Context,live,pending,root,hint,button:[a]}=env();
  bindBass(root, undefined);
  assert.ok(a.disabled);
  assert.equal(hint.textContent,'use guitar');
  bindBass(root, Context);
  const tap=a.click();
  pending[0].reject(Error('refused'));await tap;
  assert.equal(hint.textContent,'use guitar');
  assert.equal(live.size,0);
  for (const file of ['index','zh','hans']) {
    const html=readFileSync(new URL('../first-pulse/'+file+'.html',import.meta.url),'utf8');
    for (const tip of ['id="bass"', '×</strong>02210','0</strong>02210','E A E A C E','Am/E']) assert.ok(html.includes(tip));
  }
});
