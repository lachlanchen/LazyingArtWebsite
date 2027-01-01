import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = (name) => readFileSync(new URL('../listen/' + name, import.meta.url), 'utf8');
const ui = read('round-apps.mjs');

test('the three app choices re-use only the local storefront anchors and prices', () => {
  assert.doesNotMatch(ui, /https?:\/\/|storage|navigator|XMLHttp|innerHTML|cookie|\.click\(|\.submit\(|fetch\(|location/i);
  for (const file of ['index','hans','zh']) {
    const html = read(file+'.html');
    const panel = html.split('id="round-result"')[1].split('<noscript>')[0];
    assert.match(panel,/id="result"[\s\S]*id="next"[\s\S]*id="recap" hidden[\s\S]*id="copy-round"[\s\S]*id="round-apps" role="group" aria-label="[^"]+" hidden/);
    assert.match(panel,/class="round-options">\s*<a href="#get">[^<]+<\/a>\s*<a class="starter">[^<]*(Free|免费|免費)/i);
    assert.doesNotMatch(panel,/\bhttps?:/);
    for (const file of ['round-apps.mjs','round-apps.css']) assert.equal(html.split('"'+file+'"').length,2);
    const offer = html.split('id="get"')[1].split('id="other"')[0];
    const link = /<a class="(buy|trial)" href="(https:[^"]+)">([\s\S]*?)<\/a>/g;
    const links = [...offer.matchAll(link)];
    assert.deepEqual(links.map(m=>m[2]),[
      'https://apps.apple.com/app/id6808872450',
      'https://play.google.com/store/apps/details?id=art.lazying.landn.pro',
      'https://play.google.com/store/apps/details?id=art.lazying.landn'
    ]);
    assert.match(links[0][3],/App Store/);
    assert.match(links[1][3],/Pro[\s\S]*Google Play/);
    for(const m of links.slice(0,2))assert.match(m[3],/HK\$|US\$/);
  }
});

function mount(change) {
  const anchor=(href,price)=>({href,price,protocol:new URL(href).protocol,cloneNode(deep){
    assert.equal(deep,true);
    return {href:this.href,price:this.price};
  }});
  const row={copies:[],append(a){this.copies.push(a);}};
  const state={
    jump:{hidden:false}, price:{hidden:false},starter:{},row,
    source:[anchor('https://apple.example/full','HK$8 · NT$30'),anchor('https://play.example/full','HK$8 · NT$34')],
    trial:anchor('https://play.example/free',null),
    ui:{hidden:true,querySelector:k=>({'.starter':state.starter,'.round-editions':state.row})[k]}
  };
  change?.(state);
  const document={
    getElementById:id=>id==='round-apps'?state.ui:null,
    querySelectorAll:k=>k==='#get .row > a.buy[href]' ? state.source : [],
    querySelector:k=>({'#recap > .peek-cta':state.jump, '#recap > .peek-price':state.price,'#get > a.trial[href]':state.trial})[k]
  };
  runInNewContext(ui,{document});
  return state;
}
test('result and original offer use identical prices, independent links, and a separate Android starter',()=>{
  const {jump,price,starter,trial,source,ui,row}=mount();
  assert.ok(jump.hidden && price.hidden && !ui.hidden);
  assert.equal(starter.href,trial.href);
  assert.equal(row.copies.length,2);
  for(const [i,l] of row.copies.entries()){
    assert.notEqual(l,source[i]);
    assert.equal(l.href, source[i].href);
    assert.equal(l.price,source[i].price);
    assert.notEqual(starter.href,l.href);
  }
});
test('older pages, incomplete and duplicate lists retain the original preview jump',()=>{
  for(const change of [
    x=>x.ui=null,x=>x.trial=null,x=>x.starter=null,x=>x.source.pop(),x=>x.source.reverse().pop(),
    x=>x.source.push(x.trial),x=>x.source[0]=x.source[1],x=>x.trial=x.source[1],
    x=>x.source[0].protocol='http:',x=>x.trial.protocol='http:'
  ]){
    const {jump,price,starter,ui,row}=mount(change);
    assert.ok(!jump.hidden && !price.hidden);
    assert.ok(!ui||ui.hidden);
    assert.equal(row.copies.length,0);
    assert.ok(!starter?.href);
  }
});
