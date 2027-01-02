"""Render the no-script reading exercise. Supply a bunko-books path to compare the excerpt."""
import hashlib
import json
from html import escape
from pathlib import Path
import sys

TOP = Path(__file__).resolve().parents[1]
read = lambda f: json.loads(f.read_text())
COPY = read(TOP / 'tools/fish-copy.json')
BOOK = read(TOP / 'tools/fish.json')
BASE = 'https://lazying.art/try/'
MENU = [('en', 'en', 'English'), ('zh', 'zh-Hans', '现代中文'), ('ja', 'ja', '日本語')]


def check(path):
    root = path / 'books/zhuangzi'
    meta = read(root / 'meta.json')
    ch = meta['chapters'][16]
    assert len(meta['chapters']) == 33 and ch['file'] == BOOK['chapter']
    assert read(root / 'rights.json')['status'] == 'ship'
    part = root / ch['file']
    assert ch['sha256'] == BOOK['sha256'] == hashlib.sha256(part.read_bytes()).hexdigest()
    rows = read(part)['p']
    assert len(rows) == 42
    for item, source in zip(BOOK['data'], rows[-6:], strict=True):
        def trans(lang):
            words = [''.join(a if isinstance(a, str) else a[0] for a in group[lang]).strip()
                     for group in source['u']]
            return (' ' if lang == 'en' else '').join(words)
        assert item['id'] == source['id']
        assert source['src'] == trans('wenyan') == item['src']
        assert [trans(k) for k in ('en', 'zh_modern', 'ja_modern')] == [item[n] for n, *_ in MENU]


def file(d):
    return 'fish' + d['suffix']


def textlines(d):
    """Keep six parallel paragraphs aligned even with scripting turned off."""
    def line(row, n):
        chunks = ''.join(f'<div class="reading {key}" lang="{lang}">{escape(row[key])}</div>'
                         for key, lang, _ in MENU)
        return f'<li id="line-{n}"><div lang="lzh-Hant">{escape(row["src"])}</div>{chunks}</li>'
    rows = ''.join(line(row, n) for n, row in enumerate(BOOK['data'], 1))
    options = ''.join(
        f'<input id="v-{key}" value="{key}" type="radio" name="version"'
        + (' checked' if d['defaultTab'] == key else '') +
        f'><label lang="{lang}" for="v-{key}">{label}</label>' for key, lang, label in MENU)
    return f"""<section id="dialogue">
  <h2>{d['all']}</h2>
  <p class="muted">{d['small']}</p>
  <fieldset class="versions"><legend>{d['switcher']}</legend>
    {options}
    <ol>{rows}</ol>
  </fieldset>
  </section>"""


def page(d):
    prefix = file(d)
    url = BASE + prefix + '.html'
    nav, alternate = '', ''
    for edition in COPY:
        name = file(edition) + '.html'
        lang = edition['lang']
        here = ' aria-current="page"' if d is edition else ''
        nav += f'<a href="{name}" lang="{lang}" hreflang="{lang}"{here}>{edition["menu"]}</a>'
        alternate += f'<link rel="alternate" hreflang="{lang}" href="{BASE+name}">\n'
    def button(n, key):
        return f'<input id="{key}" type="radio" value="{key}" name="answer"><label for="{key}">{d["labels"][n]}</label>'
    files = ''.join(f'<a class="paper" href="{info["url"]}#page=731">{d["pdf"][k]} ↗</a>'
                    for k, info in enumerate(BOOK['ink'][::-1]))
    dot = '.' if d['lang'] == 'en' else '。'
    title = d['heading'] + ' · ' + d['name'] + ' · Bunko'
    return f"""<!doctype html>
<html lang="{d['lang']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{d['sub']}">
  <link rel="canonical" href="{url}">
  {alternate}<link rel="alternate" hreflang="x-default" href="{BASE}fish.html">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{d['sub']}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{BASE}{prefix}.png">
  <meta property="og:image:alt" content="{d['rain']} {d['heading']}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/logos/apps/bunko.png">
  <link rel="stylesheet" href="fish.css">
</head>
<body>
<header>
  <a class="brand" href="{d['club']}"><img src="/logos/apps/bunko.png" alt="" width="30" height="30"> Bunko</a>
  <nav aria-label="{d['nav']}">{nav}</nav>
</header>
<main>
  <section class="quiz">
    <div class="issue">{d['context']}</div>
    <h1>{d['heading']}</h1>
    <img class="river" src="river.svg" alt="{d['rain']}" width="800" height="244">
    <p class="intro">{d['deck']}</p>
    <div class="quote"><b>{d['speaker']}</b><span lang="lzh-Hant">子非魚，<mark>安</mark>知魚之樂？</span></div>
    <div class="gloss">{d['ask']}</div>
    <fieldset class="answers">
      <legend>{d['move']}</legend>
      {button(0, 'how')}{button(1, 'where')}
      <div class="result" aria-live="polite" aria-atomic="true">
        <div class="hint">{d['tryit']}</div>
        <div class="reveal">
          <div class="tiny">{d['last']}</div>
          <div class="quote" lang="lzh-Hant">我知之濠上也。</div>
          <div class="gloss">{d['line']}</div>
          <p class="how">{d['answers'][0]}</p>
          <p class="where">{d['answers'][1]}</p>
          <strong>{d['closer']}</strong>
        </div>
      </div>
    </fieldset>
    <div class="paths"><a href="#dialogue">{d['toc']} ↓</a><a href="fish.epub" download>{d['dl']} ↓</a><a href="#app">{d['stores']} ↓</a></div>
  </section>
  <aside class="shelf" id="app">
    <div>
      <h2>{d['store']}</h2><p>{d['sales']}</p>
      <div class="shops"><a href="https://apps.apple.com/app/id6815137919">App Store ↗<small>{d['prices'][0]}</small></a>
        <a href="https://play.google.com/store/apps/details?id=art.lazying.bunko">Google Play ↗<small>{d['prices'][1]}</small></a>
      </div>
      <div class="tiny">{d['date']}</div>
    </div>
    <div>
      <h2>{d['eread']}</h2><p>{d['desc']}</p>
      <a class="ebook" href="fish.epub" download>{d['dl']} ↓</a>
      <div class="tiny">{d['download']}</div>
    </div>
    <div class="full"><a href="https://lachlan.lazying.art/Bunko/?book=zhuangzi">{d['read']} ↗</a><span>{d['go']}</span></div>
  </aside>
  {textlines(d)}
  <article id="afternote"><h2>{d['notes']}</h2><p>{d['note']}</p>
    <div class="paths"><a href="https://pages.ucsd.edu/~dkjordan/chin/LaoJuang/JoyOfFish.html">{d['byline']} · David K. Jordan ↗</a>
    <a href="{BOOK['root']+BOOK['chapter']}">{d['orig']} ↗</a></div>
  </article>
  <aside class="paperback" id="eink">
    <h2>{d['kind']}</h2>
    <p>{d['kin1']} <a href="https://www.amazon.com/sendtokindle">{d['cta']} ↗</a>{dot}</p>
    <p>{d['kin2']}</p>
    <div class="paths">{files}</div>
    <div class="paths lower"><a href="https://github.com/lachlanchen/PocketPolyglot">{d['layout']} · PocketPolyglot ↗</a>
    <a href="https://github.com/lachlanchen/LinguaLeaf">LinguaLeaf ↗</a></div>
  </aside>
</main>
<footer><a href="{d['club']}">← {d['index']}</a><a href="/">LazyingArt</a></footer>
</body>
</html>
"""


if __name__ == "__main__":
    if len(sys.argv) > 1:
        check(Path(sys.argv[1]))
    for edition in COPY:
        (TOP / 'try' / (file(edition) + '.html')).write_text(page(edition))
