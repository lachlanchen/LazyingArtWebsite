import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const {lines,ending,editions}=JSON.parse(readFileSync(new URL('table-six.json',import.meta.url)));
const slips=[[0,0],[1,0],[2,0],[2,1]];
const h=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const button=(name,text)=>`<button type="button" class="${name}">${h(text)}</button>`;
const cup=`<svg viewBox="0 0 48 50" width="48" height="50" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true">
  <path d="m30 27 3-20 11-4"/><path d="M10 13h28l-4 33H14Z" fill="#fff9df"/><path fill="#f8ba52" stroke="none" d="M13.5 23H35l-2.4 21H16Z"/>
  <path d="m29 32 4-21M10 18h27"/><path d="M15 24a10 10 0 0 0 20 0Z" fill="#f7ee9d"/><path d="M25 24v10m0-10-7 7m7-7 7 7"/>
  <path class="ice" d="m15 19 6-2 3 6-6 2zm9 0h6v6h-6z" fill="#c7f6fb" stroke-width="1.6"/>
</svg>`;
const bag=`<svg viewBox="0 0 48 50" width="48" height="50" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true">
  <path d="M16 17V9a8 8 0 1 1 16 0v8" transform="translate(0 2)"/>
  <path d="M7 15h34l3 31H4Z" fill="#fbce96"/><path d="M16 15v3m16-3v3"/>
  <g class="lemon"><circle cx="30" cy="31" r="8" fill="#fff6a2"/><path d="M22 31h16m-8-8v16m-6-14 12 12m-12 0 12-12" stroke-width="1.1"/></g>
  <g class="milk"><path d="M12 26h14v6a7 7 0 1 1-14 0Z" fill="#fffdf5"/><path d="M26 28h2a3.5 3.5 0 0 1 0 7h-2M11 39h17"/></g>
</svg>`;

export function tableSix(lang,slug) {
  const a=editions[lang];
  assert.equal(a.turn.length,3);
  assert.equal(a.route.length,3);
  assert.equal(a.cubes.length,2);
  const tickets=slips.map(([bagIndex,iceIndex],i)=>`
    <div class="ticket-contents" data-slip="${i}" hidden>
      <div>${bag}<span>${h(a.bag)}<b>${h(a.route[bagIndex])}</b></span></div>
      <div>${cup}<span>${h(a.ice)}<b>${h(a.cubes[iceIndex])}</b></span></div>
    </div>`).join('');
  const stages=lines.map(([line,jyut,solution],i)=>{
    const [question,first,second,hint,explain]=a.turn[i];
    return `
    <div class="amendment" hidden data-solution="${solution}">
      <div class="change-number">${h(a.round)} · ${i+1} / 3</div>
      <h3 tabindex="-1" lang="yue-Hant">${h(line)}</h3>
      <details class="translation"><summary>${h(a.note)}</summary>
        <span lang="yue-Latn">${h(jyut)}</span><p>${h(hint)}</p>
      </details>
      <p id="ask-${i}">${h(question)}</p>
      <div class="changes" role="group" aria-labelledby="ask-${i}">
        ${button('choice',first)}${button('choice',second)}
      </div>
      <div class="outcome" hidden>
        <p tabindex="-1"><strong></strong> ${h(explain)}</p>
        ${button('continue',(i===2?a.end:a.next)+' →')}
      </div>
    </div>`;
  }).join('');
  return `    <div class="late" hidden data-win="${h(a.win)}" data-fix="${h(a.fix)}">
    <div class="invitation">
      <h3>${h(a.call)}</h3>
      <p>${h(a.desc)}</p>
      ${button('accept',a.start+' →')}
    </div>${tickets}${stages}
    <div class="clock-out" hidden>
      <div class="tally" data-score="${h(a.score)}"></div>
      <h3 tabindex="-1">${h(a.title)}</h3>
      <div class="scene" lang="yue-Hant">${ending.map(l=>`<p>${h(l)}</p>`).join('')}</div>
      ${a.captions.map(c=>`<p>${h(c)}</p>`).join('')}
      <p>${h(a.thanks)}</p>
      <a href="thanks${slug}.html">${h(a.result)} →</a>
      <a href="#contrast">${h(a.out)} ↓</a>
      ${button('reset-changes','↺ '+a.play)}
    </div>
  </div>`;
}
