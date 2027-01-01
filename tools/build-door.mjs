// node tools/build-door.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const copy=JSON.parse(readFileSync(new URL('tools/door-copy.json',root),'utf8'));
const name=d=>'door'+d.suffix;
const url=d=>'https://lazying.art/listen/'+name(d)+'.html';
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const attr=(key,v)=>' '+key+'="'+esc(v)+'"';
const bubble=(body,who='')=>'<p lang="yue-Hant" class="bubble '+who+'">'+body+'</p>';
const turns=[
 ['你係咪仲喺屋企？',true],
 ['唔喺呀，我喺樓下喇。',false],
 ['你喺邊度呀？',true],
 ['你屋企樓下囉。着紅衫嗰個係我。',false],
 ['我都喺樓下喎。',true],
 ['你屋企樓下。',true]
];
function note(i,d){
  const f=['係咪','仲','喺','屋企'];
  const words=['hai6 mai6','zung6','hai2','uk1 kei2'];
  return i!==0?'':'<div class="chunks">'+f.map((a,j)=>'<span><b lang="yue-Hant">'+a+'</b><i>'+words[j]+'</i>'+esc(d.questions[0][j+3])+'</span>').join('')+'</div>';
}
function question(d,i,ask,shape,options,correct){
  const q=d.questions[i];
  const ans=[turns[0][0],turns[2][0],'着紅衫嗰個係我。'][i];
  const profile=i===2?d.other:d.you;
  return [
    '    <article class="round" data-step="'+(i+1)+'" hidden>',
    '      <div class="meta">'+d.progress+' '+(i+1)+' / 3<span>'+profile+' · 09:1'+(2+i)+'</span></div>',
    i===0?'      <p class="prompt">'+esc(d.intro)+'</p>':'      '+bubble(i===1?turns[1][0]:'你屋企樓下囉。')+'<p class="prompt">'+esc(q[0])+'</p>',
    shape?'      '+bubble(shape,'draft'):'',
    '      <fieldset><legend>'+ask+'</legend><div class="buttons">'+options.map((option,j)=>'<button type="button" lang="yue-Hant" class="pick"'+(j===correct?' data-match="yes"':'')+'>'+option+'</button>').join('')+'</div></fieldset>',
    '      <div aria-live="polite" aria-atomic="true"><p class="wrong" hidden><strong>'+d.try+'</strong> '+esc(q[2])+'</p></div>',
    '      <div class="explain" hidden><h2 tabindex="-1">'+d.hit+' <span lang="yue-Hant">'+ans+'</span></h2>',
    '        '+note(i,d)+'<p>'+esc(q[1])+'</p>',
    '        <button type="button" class="next">'+(i===2?d.last:d.next)+' →</button></div>',
    '    </article>'
  ].filter(Boolean).join('\n');
}
const pitch=(id,char,sound,meaning,guide,curve)=>'<div class="tone"><div><span lang="yue-Hant">'+char+'</span> <b>'+sound+'</b></div><svg viewBox="0 0 118 52" aria-hidden="true"><path class="guide" d="M6 10H112 M6 26H112 M6 42H112"/><path d="M8 '+(id===2?'30':'40')+' '+curve+'"/></svg><strong>'+meaning+'</strong><small>'+guide+'</small></div>';
const source=word=>'<a lang="yue-Hant" href="https://words.hk/zidin/'+encodeURIComponent(word)+'">'+word+'</a>';
function render(d){
  const copylink='<button class="copy" data-copied="'+esc(d.copied)+'" type="button" hidden>'+d.share+'</button>';
  const doors=turns.map(([s,y],i)=>'<li class="'+(y?'mine':'theirs')+'"><span>'+(y?d.you:d.other)+'</span>'+bubble(s)+'<small>'+esc([...d.convo,d.end1,d.end2][i])+'</small></li>').join('\n');
  const text=[
   '<!doctype html>','<html lang="'+d.lang+'">','<head>',
   '  <meta charset="utf-8">','  <meta name="viewport" content="width=device-width,initial-scale=1">',
   '  <meta name="apple-itunes-app" content="app-id=6819458905">',
   '  <title>'+esc(d.title)+' · LazyingArt</title>',
   '  <meta name="description"'+attr('content',d.description)+'>',
   '  <link rel="canonical" href="'+url(d)+'">',
   ...copy.map(a=>'  <link rel="alternate" hreflang="'+a.lang+'" href="'+url(a)+'">'),
   '  <link rel="alternate" hreflang="x-default" href="'+url(copy[0])+'">',
   ...Object.entries({'og:type':'website','og:site_name':'LazyingArt','og:url':url(d),'og:title':d.title,'og:description':d.description,'og:image':url(d).replace('.html','.png'),'og:image:alt':d.alt,'og:image:width':'1200','og:image:height':'630'}).map(([k,v])=>'  <meta property="'+k+'"'+attr('content',v)+'>'),
   '  <meta name="twitter:card" content="summary_large_image">',
   '  <link rel="stylesheet" href="door.css">','  <script defer src="door.js"></script>','</head>','<body>',
   '<header><a href="/">LazyingArt</a><nav>'+copy.map(x=>'<a lang="'+x.lang+'" hreflang="'+x.lang+'"'+(x===d?' aria-current="page"':'')+' href="'+name(x)+'.html">'+x.name+'</a>').join('')+'</nav></header>',
   '<main>',
   '  <section class="play" aria-labelledby="title">',
   '    <div class="eyebrow">'+d.by+'</div><h1 id="title">'+esc(d.headline)+'</h1>',
   '    <div id="steps" hidden>',
   question(d,0,d.pick,'你<span>＿</span>咪仲<span>＿</span>屋企？',['係　喺','喺　係'],0),
   question(d,1,d.reply,'',['你係邊個呀？','你喺邊度呀？'],1),
   question(d,2,d.choose,'着紅衫嗰個<span>＿</span>我。',['喺','係'],1),
   '    </div>',
   '    <div class="ending" id="end" hidden>',
   '      <h2 tabindex="-1">'+d.lead+'</h2>',
   '      '+bubble('你屋企樓下囉。','reply')+bubble(turns[4][0],'answer')+bubble(turns[5][0],'answer'),
   '      <p>'+d.see+'</p><button type="button" id="restart">↺ '+d.restart+'</button>',
   '    </div>',
   '    <div id="plain"><p>'+esc(d.intro)+'</p>'+bubble('你＿咪仲＿屋企？','draft')+'<p lang="yue-Hant">① 係　喺　　 ② 喺　係</p></div>',
   '    <div class="tools" hidden>'+copylink+'<span role="status" class="copy-status"></span><label hidden>'+d.failed+'<input readonly value="'+url(d)+'"></label></div>',
   '    <details id="messages"><summary>'+d.reveal+'</summary><ol>'+doors+'</ol><p>'+d.hint+'</p></details>',
   '  </section>',
   '  <section class="offer"><h2>'+d.practice+'</h2>',
   '    <figure aria-label="'+esc(d.sketch)+'"><div class="tones">'+pitch(6,'係','hai6',d.pos[0],d.six,'L110 40')+pitch(2,'喺','hai2',d.pos[1],d.two,'Q61 22 110 7')+'</div><figcaption>'+d.tonedetail+'</figcaption></figure>',
   '    <h3><img src="/logos/apps/clearpair-cantonese.webp" alt="" width="41" height="41">ClearPair</h3>',
   '    <p>'+esc(d.product)+'</p><small>'+esc(d.details)+'</small>',
   '    <div class="stores"><a href="https://apps.apple.com/app/id6819458905">App Store<span>'+d.apple+'</span></a>',
   '      <a href="https://play.google.com/store/apps/details?id=art.lazying.clearpair.cantonese">Google Play<span>'+d.android+'</span></a></div>',
   '    <a class="back" href="'+(d.suffix?d.suffix.slice(1)+'.html':'./')+'#yue-1">'+d.back+' →</a>',
   '  </section>',
   '  <footer>'+d.links+' · '+['係','喺','係咪','仲','屋企'].map(source).join(' ')+'</footer>',
   '</main>','</body>','</html>',''
  ];
  return text.join('\n');
}
for(const d of copy){
  const f=new URL('listen/'+name(d)+'.html',root);
  const html=render(d);
  if(process.argv.includes('--check')) assert.equal(readFileSync(f,'utf8'),html);
  else writeFileSync(f,html);
}
