import fs from 'node:fs';
import assert from 'node:assert/strict';
import {openPageLinksInNewTabs} from './page-link-policy.mjs';
import {downloadsFor, apkButton} from './android-downloads.mjs';
import {windowsFor, windowsButton} from './windows-downloads.mjs';

const root = new URL('../', import.meta.url);
const catalog = JSON.parse(fs.readFileSync(new URL('products/catalog.json', root), 'utf8'));
const ubuntuReleases = JSON.parse(fs.readFileSync(new URL('downloads/ubuntu/releases.json', root), 'utf8')).apps;
const guides = JSON.parse(fs.readFileSync(new URL('products/guides.json', root), 'utf8'));
for (const guide of guides) {
  const url = new URL(guide.url);
  assert.equal(url.origin, 'https://blog.lazying.art');
  assert.equal(url.search, '');
  assert.equal(url.hash, '');
}
const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const windowsLink = item => item.windowsDownload ? `<a class="store-button windows-download" data-windows-download="${escape(item.id)}" href="${escape(item.windowsDownload)}" download target="_blank" rel="noopener noreferrer"><span><strong>Windows EXE · Preview</strong><small>x64 · Portable · Unsigned</small></span></a><a class="store-button windows-details" href="/downloads/echomind-windows.html">Windows preview details</a>` : '';
function ubuntuButton(item) {
  const release = ubuntuReleases[item.id];
  if (!release && !item.ubuntuDownload && !item.linuxDownloadGuide) return '';
  assert.ok(release && new URL(release.download).protocol === 'https:' && release.bytes > 0);
  if (item.linuxDownloadGuide) {
    return `<a class="store-button linux-download" data-linux-download="${escape(item.id)}" data-ubuntu-download="${escape(item.id)}" href="${escape(item.linuxDownloadGuide)}"><span><strong>Ubuntu .deb · Preview</strong><small>24.04 LTS · x64 · ${escape(release.version)}</small></span></a>`;
  }
  if (!item.ubuntuDownload) {
    return `<a class="store-button linux-download" data-ubuntu-download="${escape(item.id)}" href="/downloads/ubuntu/#${escape(item.id)}" aria-label="Download ${escape(item.name)} for Ubuntu"><span><strong>Ubuntu</strong><small>24.04 LTS · .deb</small></span></a>`;
  }
  return `<a class="store-button linux-download" data-ubuntu-download="${escape(item.id)}" href="${escape(release.download)}" download><span><strong>Ubuntu .deb</strong><small>24.04 LTS · x64 · ${Math.round(release.bytes / 1e6)} MB</small></span></a>`;
}
const desktopLinks = item => windowsLink(item) + ubuntuButton(item);
// Store artwork is supplied by the shared stylesheet; device labels stay text.
const stores = {
  'mac-app-store': {
    name: 'Mac App Store', device: 'Mac', host: 'apps.apple.com',
    icon: ''
  },
  'app-store': {
    name: 'App Store', device: 'iPhone · iPad · Apple Watch', host: 'apps.apple.com',
    icon: ''
  },
  'google-play': {
    name: 'Google Play', device: 'Android', host: 'play.google.com',
    icon: ''
  }
};
const storeLinks = (item) => item.storeLinks?.length || item.webApp || downloadsFor(item.id).length ? `
      <div class="store-links" role="group" aria-label="${escape(item.name)} app downloads">${(item.storeLinks || []).map(link => {
        const store = stores[link.store];
        const label = store.name + (link.edition ? ` ${link.edition}` : '');
        return `<a class="store-button" data-store="${escape(link.store)}" href="${escape(link.url)}" aria-label="${escape(item.name)} on the ${escape(label)}">${store.icon}<span><strong>${escape(label)}</strong><small>${escape(link.device || store.device)}</small></span></a>`;
      }).join('')}${desktopLinks(item)}${downloadsFor(item.id).map(app => apkButton(app)).join('')}${item.windowsDownload ? '' : windowsFor(item.id).map(app => windowsButton(app)).join('')}${item.webApp ? `<a class="store-button web-app-button" data-web-app href="${escape(item.webApp)}" aria-label="${escape(item.name)} ${item.webPreview ? 'web preview' : 'web app'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span><strong>${item.webPreview ? 'Web preview' : 'Web app'}</strong><small>Open in your browser</small></span></a>` : ''}</div>` : '';
const canonical = 'https://lazying.art/products/';
const description = 'Discover LazyingArt apps, multilingual books, learning resources, creative tools, and open-source projects. Try L & N, read a book, or explore a practical workflow.';
const publisherLinks = '<a href="https://apps.apple.com/developer/lazyingart-llc/id1867662412" target="_blank" rel="noopener noreferrer">App Store <span aria-hidden="true">↗</span></a><a href="https://play.google.com/store/apps/developer?id=LazyingArt+LLC" target="_blank" rel="noopener noreferrer">Google Play <span aria-hidden="true">↗</span></a><a href="/downloads/">Android downloads</a><a href="/downloads/windows/">Windows downloads</a><a href="/downloads/ubuntu/">Ubuntu downloads</a>';
assert.equal(new Set(catalog.items.map(item => item.id)).size, catalog.items.length);
for (const item of catalog.items) {
  if (item.linuxDownloadGuide) {
    assert.equal(item.id, 'echomind');
    assert.equal(item.linuxDownloadGuide, '/downloads/echomind-linux.html');
    assert.ok(fs.existsSync(new URL(item.linuxDownloadGuide.slice(1), root)));
  }
  if (item.windowsDownload) {
    assert.equal(item.id, 'echomind');
    assert.match(item.windowsDownload, /^\/downloads\/EchoMind-[a-z0-9.-]+-win-x64\.exe$/);
    assert.ok(fs.existsSync(new URL(item.windowsDownload.slice(1), root)));
  }
  assert.ok(catalog.groups.some(group => group.id === item.group));
  if (item.film) {
    assert.match(item.film.src, /^\/media\/apps\/[a-z0-9-]+\/[a-z0-9-]+\.mp4$/);
    assert.match(item.film.poster, /^\/media\/apps\/[a-z0-9-]+\/[a-z0-9-]+\.jpg$/);
    for (const path of [item.film.src, item.film.poster]) assert.ok(fs.existsSync(new URL(path.slice(1), root)));
    assert.ok(item.film.title && item.film.caption);
  }
  assert.equal(new URL(item.url).protocol, 'https:');
  if (item.icon) {
    assert.match(item.icon, /^[a-z0-9-]+\.(png|jpg|webp)$/);
    assert.ok(fs.existsSync(new URL(`logos/apps/${item.icon}`, root)));
  }
  if (item.webApp) {
    const web = new URL(item.webApp);
    assert.equal(web.protocol, 'https:');
    assert.ok(web.hostname.endsWith('.lazying.art') || ['agent.onlyideas.art', 'westory.onlyideas.art'].includes(web.hostname));
    assert.equal(web.username + web.password + web.port + web.search + web.hash, '');
  }
  if (item.repository) assert.match(item.repository, /^https:\/\/github\.com\/(?:lachlanchen|lazyingart)\/[A-Za-z0-9_.-]+$/);
  if (item.referenceLinks) {
    assert.ok(Array.isArray(item.referenceLinks));
    for (const link of item.referenceLinks) {
      assert.ok(typeof link.label === 'string' && link.label.trim());
      const url = new URL(link.url);
      assert.equal(url.origin, 'https://etherscan.io');
      assert.match(url.pathname, /^\/token\/0x[a-fA-F0-9]{40}$/);
      assert.equal(url.username + url.password + url.search + url.hash, '');
    }
  }
  if (item.storyUrl) {
    const story = new URL(item.storyUrl);
    assert.equal(story.origin, 'https://blog.lazying.art');
    assert.equal(story.search + story.hash, '');
    assert.notEqual(item.storyUrl, item.url, 'The primary action already links this introduction');
  }
  if (item.storeLinks) {
    if (item.releaseNote) {
      assert.equal(typeof item.releaseNote, 'string');
      assert.ok(item.storeLinks?.some(link => link.store === item.releaseStore), 'Match the release highlight to a live listing');
      assert.ok(item.releaseNote.length <= 240, 'Keep release highlights concise and platform-specific');
    }
    assert.ok(Array.isArray(item.storeLinks));
    assert.equal(new Set(item.storeLinks.map(link => link.url)).size, item.storeLinks.length);
    assert.equal(new Set(item.storeLinks.map(link => `${link.store}:${link.edition || ''}`)).size, item.storeLinks.length);
    for (const link of item.storeLinks) {
      assert.ok(Object.hasOwn(stores, link.store), 'Use a supported public app store');
      if (link.edition) assert.ok(link.store === 'google-play' && link.edition === 'Pro', 'Only the verified Android Pro edition has a separate label');
      const url = new URL(link.url);
      assert.equal(url.protocol, 'https:');
      assert.equal(url.hostname, stores[link.store].host);
      assert.equal(url.username + url.password + url.port + url.hash, '');
      if (link.store === 'app-store' || link.store === 'mac-app-store') {
        assert.match(url.pathname, /^\/(?:[a-z]{2}\/)?app\/[^/]+\/id\d+$/);
        if (link.store === 'mac-app-store') assert.ok(['?platform=mac', '?mt=12'].includes(url.search), 'Use an explicit Mac listing');
        else assert.ok(['', '?platform=iphone'].includes(url.search), 'Use the default or explicit iPhone listing');
      } else {
        assert.equal(url.pathname, '/store/apps/details');
        assert.deepEqual([...url.searchParams.keys()], ['id']);
        assert.match(url.searchParams.get('id'), /^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/i);
      }
    }
  }
}
const schema = {
  '@context': 'https://schema.org', '@type': 'CollectionPage',
  name: catalog.title, url: canonical, description,
  publisher: {'@type':'Organization', name:'LazyingArt', url:'https://lazying.art/'},
  mainEntity: {'@type':'ItemList', itemListElement: catalog.items.map((item, i) => ({
    '@type':'ListItem', position:i+1, item:{'@type':'WebPage', name:item.name, url:item.url, description:item.description}
  }))}
};
const appDesign = {
  onlyideas: ['onlyideas.png', 'mint', 'Follow your curiosity.'],
  bunko: ['bunko.png', 'peach', 'Old books. New ways in.'],
  landn: ['landn.png', 'blue', 'Hear it. Say it. Try again.'],
  lazyedit: ['lazyedit.webp', 'pink', 'Your video. Your private Studio.'],
  'musia-app': ['musia.png?v=ribbon-20261006', 'pink', 'Make time for music.'],
  aimemo: ['aimemo.jpg', 'yellow', 'Keep the thought.'],
  echomind: ['echomind.png', 'lavender', 'A conversation across languages.'],
  shigame: ['shi.jpg', 'peach', 'History is full of choices.'],
  lazyoracle: ['lazyoracle.png', 'lavender', 'A moment to reflect.'],
  'lightmind-agent': ['lightmind.jpg', 'blue', 'A companion for your glasses.'],
  clearpair: ['clearpair.png', 'mint', 'Eight courses. One app.'],
  'clearpair-handf': ['clearpair-handf.webp', 'peach', 'H or F? Start with the sound.'],
  'clearpair-landr': ['clearpair-landr.webp', 'blue', 'A little practice with L and R.'],
  'clearpair-english': ['clearpair-english.webp', 'mint', 'Stay with the tricky sounds.'],
  'clearpair-chinese': ['clearpair-chinese.webp', 'yellow', 'Make time for Mandarin.'],
  'clearpair-cantonese': ['clearpair-cantonese.webp', 'lavender', 'Listen a little closer.'],
  'clearpair-korean': ['clearpair-korean.webp', 'peach', 'Get to know Hangul.'],
  'clearpair-arabic': ['clearpair-arabic.webp', 'mint', 'A dot can make a difference.'],
  'clearpair-japanese': ['clearpair-japanese.webp', 'pink', 'One kana. One sound.'],
  westory: ['westory.png', 'blue', 'A world we make together.'],
  westicker: ['westicker.png?v=aya-lala-v2', 'pink', 'A little more you in every reply.'],
  weblog: ['weblog.png', 'mint', 'Your ideas. Your WordPress.'],
  'lazyingart-coin': ['lazyingart-coin.png', 'lavender', 'Your community companion.']
};
const categoryLabels = {learn: 'Learn', build: 'Build', create: 'Create', play: 'Play', research: 'Research', about: 'About'};
const apps = Object.keys(appDesign).map(id => {
  const item = catalog.items.find(item => item.id === id);
  assert.ok(item?.storeLinks?.length || item?.webApp || item?.preview === true, `App spotlight requires a verified destination or an explicit preview: ${id}`);
  if (item.preview) assert.ok(!item.storeLinks?.length && !item.webApp && !item.repository, 'Internal previews must not imply a public release');
  assert.ok(fs.existsSync(new URL(`logos/apps/${appDesign[id][0].split('?')[0]}`, root)));
  return item;
});
// Icon shortcuts follow the owner's sequence independently of the product cards.
const heroApps = ['echomind', 'aimemo', 'bunko', 'onlyideas', 'lazyedit', 'musia-app', 'westory', 'westicker', 'weblog']
  .map(id => apps.find(item => item.id === id));
const card = item => {
  const design = appDesign[item.id];
  const spotlight = item.id === 'onlyideas';
  const group = catalog.groups.find(group => group.id === item.group);
  const projectMark = item.icon ? `<img class="app-icon" src="../logos/apps/${escape(item.icon)}" alt="" width="80" height="80" loading="lazy">` : `<span class="project-mark" aria-hidden="true">${escape(item.name.slice(0, 1))}</span>`;
  const primaryLink = item.preview || item.webApp === item.url || item.storeLinks?.some(link => link.url === item.url) ? '' : `<a href="${escape(item.url)}">${escape(item.action)} <span aria-hidden="true">↗</span></a>`;
  const exercise = {
    landn: ['listen/', 'Play three words'],
    'musia-app': ['first-pulse/', 'Try the Em to Am change'],
    clearpair: ['listen/#other', 'Compare the eight courses'],
    bunko: ['one-star-books/', 'Guess the book'],
    aimemo: ['aimemo-plans/', 'Compare AI plans'],
    lazyoracle: ['years/', 'Solve the calendar puzzle'],
  }[item.id];
  const practiceLink = exercise ? `<a class="source-link" href="../${exercise[0]}">${exercise[1]}</a>` : '';
  const secondaryLinks = `${primaryLink}${practiceLink}${item.storyUrl ? `<a class="source-link" href="${escape(item.storyUrl)}">Read the story</a>` : ''}${item.repository ? `<a class="source-link" href="${escape(item.repository)}">Source: ${escape(item.repository.split('/').at(-1))}</a>` : ''}${(item.referenceLinks || []).map(link => `<a class="source-link" href="${escape(link.url)}">${escape(link.label)}</a>`).join('')}`;
  return `<article id="${escape(item.id)}" class="product-card ${design ? `app-card tone-${design[1]}` : 'project-card'}${spotlight ? ' spotlight' : ''}${item.film ? ' has-film' : ''}" data-product data-category="${escape(item.group)}"${design ? ' data-app' : ''}>
      <div class="card-content">
        <div class="card-top">${design ? `<img class="app-icon" src="../logos/apps/${design[0]}" alt="" width="80" height="80" loading="lazy">` : projectMark}<span class="card-label">${design ? (item.id === 'lightmind-agent' ? 'Companion brand' : 'LazyingArt app') : escape(group.name)}</span><span class="card-spark" aria-hidden="true">↗</span></div>
        ${design ? `<p class="card-tagline">${escape(design[2])}</p>` : ''}
        <h3>${escape(item.name)}</h3>
        <p class="work-kind">${escape(item.kind)}</p>
        <p class="card-description">${escape(item.description)}</p>${item.releaseNote ? `\n        <p class="work-kind release-note" data-release-store="${escape(item.releaseStore)}">${escape(item.releaseNote)}</p>` : ''}
        ${storeLinks(item)}
        ${secondaryLinks ? `<div class="link-row">${secondaryLinks}</div>` : ''}
      </div>${item.film ? `<figure class="product-film"><video controls playsinline preload="none" width="1080" height="1920" poster="${escape(item.film.poster)}" aria-label="${escape(item.film.title)}" aria-describedby="${escape(item.id)}-film-caption"><source src="${escape(item.film.src)}" type="video/mp4"><a href="${escape(item.film.src)}">Watch ${escape(item.name)}</a></video><figcaption id="${escape(item.id)}-film-caption"><strong>${escape(item.film.title)}</strong><span>${escape(item.film.caption)}</span></figcaption></figure>` : ''}${spotlight ? `<div class="spotlight-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="icon-plinth"><img src="../logos/apps/onlyideas.png" alt="" width="180" height="180" loading="lazy"></div><span class="art-chip chip-one">Equations &amp; figures</span><span class="art-chip chip-two">Parallel text</span><span class="art-caption">A little space for big ideas.</span></div>` : ''}
    </article>`;
};
const sections = catalog.groups.map(group => `<section class="work-section" id="${escape(group.id)}" data-section aria-labelledby="${escape(group.id)}-title">
  <div class="work-heading"><h2 id="${escape(group.id)}-title">${escape(group.name)}</h2><p>${escape(group.intro)}</p></div>
  <div class="work-grid">${catalog.items.filter(item => item.group === group.id && !appDesign[item.id]).map(card).join('\n')}</div>
</section>`).join('\n');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fcf9f4">
  <title>Apps, Books &amp; Open-Source Tools · LazyingArt</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="LazyingArt">
  <meta property="og:title" content="Apps, Books &amp; Open-Source Tools · LazyingArt">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://lazying.art/logos/banner.png">
  <meta property="og:image:alt" content="LazyingArt">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://lazying.art/logos/banner.png">
  <link rel="icon" href="../favicon.ico" sizes="any">
  <link rel="stylesheet" href="styles.css?v=20270102-device">
  <link rel="stylesheet" href="/store-links.css?v=20261031-downloads"><script type="module" src="/store-downloads.mjs?v=20261031"></script>
  <script src="directory.js?v=20270102-device" defer></script>
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to products</a>
  <header class="site-header">
    <a class="brand" href="../"><img src="/logos/panda-v1/logo-256.png" alt="" width="56" height="56"><span><strong>LazyingArt</strong><small>The art of lazying.</small></span></a>
    <nav aria-label="Primary navigation"><a href="../">Home</a><a href="./" aria-current="page">Discover</a><a href="https://platform.lazying.art/">Apps &amp; shop</a><a href="https://blog.lazying.art/">Stories</a></nav>
    <button class="motion-toggle" type="button" data-motion-toggle aria-pressed="false" hidden>Motion: on</button>
  </header>
  <main id="main">
    <section class="directory-hero" aria-labelledby="hero-title">
      <div class="hero-copy"><p class="eyebrow"><span aria-hidden="true">✳</span> Small tools. A little more life.</p><h1 id="hero-title">Make room for<br><em>the good stuff.</em></h1><p class="lead">A book you finally get into. A sound you learn to say. A song you play just for yourself. Tools for the things worth making time for.</p><div class="hero-actions"><a class="button primary" href="#apps">Find your next app <span aria-hidden="true">↗</span></a><a class="button secondary" href="#learn">Explore the books <span aria-hidden="true">→</span></a></div><p class="hero-footnote">Independent apps. Open-source projects. Made with curiosity.</p></div>
      <div class="hero-playground"><span class="playground-spark" aria-hidden="true">✳</span><p class="playground-label">A little collection of possibilities</p><div class="icon-board">${heroApps.map((item, i) => `<a class="hero-app hero-app-${i}" href="#${item.id}"><img src="../logos/apps/${appDesign[item.id][0]}" alt="" width="96" height="96"><span>${escape(item.id === 'landn' ? 'L & N' : item.id === 'musia-app' ? 'Musia' : item.name)}</span></a>`).join('')}</div><span class="playground-note">Read. Learn. Make. Repeat.</span></div>
    </section>
    <div class="discovery-toolbar" id="directory">
      <div class="discovery-heading"><h2>What are you curious about?</h2><label class="search-box" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path></svg><span class="sr-only">Search apps, books and tools</span><input type="search" id="product-search" placeholder="Try reading, music, Python…" autocomplete="off"></label></div>
      <nav class="directory-nav" aria-label="Product categories"><a href="#directory" data-filter="all" aria-current="true">Everything <span>${catalog.items.length}</span></a><a href="#apps" data-filter="apps">Apps <span>${apps.length}</span></a>${catalog.groups.map(group => `<a href="#${escape(group.id)}" data-filter="${escape(group.id)}">${escape(categoryLabels[group.id] || group.name)}</a>`).join('')}<a href="#guides" data-filter="guides">Guides</a></nav>
      <nav class="directory-nav device-nav" aria-label="Apps by device" hidden>
        <strong>Apps for</strong>
        <a href="#iphone" id="iphone" data-filter="iphone" data-platform="app-store">iPhone &amp; iPad</a>
        <a href="#mac" id="mac" data-filter="mac" data-platform="mac-app-store">Mac</a>
        <a href="#android" id="android" data-filter="android" data-platform="google-play">Android</a>
      </nav>
      <p class="result-status" role="status" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="empty-state" hidden><span aria-hidden="true">✳</span><h2>Not in the collection. Yet.</h2><p>Try a different word, or have a look around.</p><button class="button primary" type="button" data-reset>Show everything</button></div>
    <section class="work-section apps-section" id="apps" data-section aria-labelledby="apps-title"><div class="work-heading"><div><p class="eyebrow">Apps &amp; downloads</p><h2 id="apps-title">Choose an app<br><em>for your device.</em></h2></div><p>Open the App Store or Google Play link for your device to check the current price in your region.</p></div><div class="publisher-links" role="group" aria-label="LazyingArt app stores"><span>All LazyingArt apps</span>${publisherLinks}</div><div class="work-grid app-grid">${apps.map(card).join('\n')}</div></section>
    ${sections}
    <section class="work-section" id="guides" data-section aria-labelledby="guides-title">
      <div class="work-heading"><h2 id="guides-title">A useful place to start</h2><p>Working through a specific problem? These guides share the checks, trade-offs, and code behind the projects.</p></div>
      <div class="work-grid">${guides.map((guide, i) => `<article class="guide-card" data-guide data-category="guides"><span class="guide-number" aria-hidden="true">0${i + 1}</span><p class="work-kind">From the notebook</p><h3><a href="${escape(guide.url)}">${escape(guide.title)}</a></h3><p>${escape(guide.summary)}</p><a class="guide-link" href="${escape(guide.url)}" aria-label="Read ${escape(guide.title)}">Read the guide <span aria-hidden="true">↗</span></a></article>`).join('')}</div>
    </section>
    <aside class="closing-note"><img src="/logos/panda-v1/logo-256.png" alt="" width="112" height="112" loading="lazy"><div><p class="eyebrow">The art of lazying</p><h2>Less friction.<br>More room to be curious.</h2><p>Ideas, experiments, and the stories behind the tools.</p></div><a class="button primary" href="https://blog.lazying.art/">From the notebook <span aria-hidden="true">↗</span></a></aside>
  </main>
  <footer class="directory-footer"><span>LazyingArt · Build less. Live more.</span>${publisherLinks}<a href="https://github.com/lachlanchen/lachlanchen/blob/main/projects/sites.md">Website and repository directory</a><a href="../work/">Selected work</a><a href="https://lachlan.lazying.art/">About Lachlan</a></footer>
</body>
</html>
`.replace(/[ \t]+$/gm, '');
const destination = new URL('products/index.html', root);
// Include the public, no-install exercises on every directory rebuild.
const exercises = [
  'try/', 'listen/', 'listen/zh.html', 'listen/hans.html',
  'try/pairs.html', 'try/pairs-zh.html',
  'try/marks.html', 'try/marks-zh.html', 'try/marks-hans.html',
  'try/blind.html', 'try/blind-zh.html', 'try/blind-hans.html',
  'try/train.html', 'try/train-zh.html', 'try/train-hans.html',
  'try/leaf.html', 'try/leaf-zh.html', 'try/leaf-hans.html',
  'try/brothers.html', 'try/brothers-zh.html', 'try/brothers-hans.html',
  'try/fish.html', 'try/fish-zh.html', 'try/fish-hans.html',
  'try/darling.html', 'try/darling-zh.html', 'try/darling-hans.html',
  'try/threshold.html', 'try/threshold-zh.html', 'try/threshold-hans.html',
  'listen/sky.html', 'listen/sky-hans.html',
  'listen/odd.html', 'listen/odd-zh.html', 'listen/odd-hans.html',
  'listen/swap.html', 'listen/swap-zh.html', 'listen/swap-hans.html',
  'listen/door.html', 'listen/door-zh.html', 'listen/door-hans.html',
  'listen/kana.html', 'listen/kana-zh.html', 'listen/kana-hans.html',
  'listen/printshop.html', 'listen/printshop-zh.html', 'listen/printshop-hans.html',
  'listen/postcard.html', 'listen/postcard-zh.html', 'listen/postcard-hans.html',
  'aimemo-export/', 'aimemo-export/hans.html', 'aimemo-export/zh.html',
  'check-the-draft/', 'check-the-draft/hans.html', 'check-the-draft/zh.html',
  'check-the-draft/clock.html', 'check-the-draft/clock-hans.html', 'check-the-draft/clock-zh.html',
  'check-the-draft/ten.html', 'check-the-draft/ten-zh.html', 'check-the-draft/ten-hans.html',
  'night-market/', 'yum-cha/', 'yum-cha/en.html', 'yum-cha/ja.html',
  'yum-cha/late.html', 'yum-cha/late-hans.html', 'yum-cha/late-en.html', 'yum-cha/late-ja.html',
  'yum-cha/tart.html', 'yum-cha/tart-en.html', 'yum-cha/tart-hans.html',
  'yum-cha/order.html', 'yum-cha/order-hans.html', 'yum-cha/order-en.html', 'yum-cha/order-ja.html',
  'yum-cha/eight.html', 'yum-cha/eight-zh.html', 'yum-cha/eight-hans.html',
  'years/', 'years/zh.html', 'years/hans.html',
  'yum-cha/bream.html', 'yum-cha/bream-hans.html', 'yum-cha/bream-en.html', 'yum-cha/bream-ja.html',
  'yum-cha/thanks.html', 'yum-cha/thanks-hans.html', 'yum-cha/thanks-en.html', 'yum-cha/thanks-ja.html',
  'reread/', 'reread/zh.html', 'reread/slip-zh.html', 'reread/slip.html',
  'rewind/', 'rewind/zh.html', 'rewind/hans.html',
  'first-pulse/', 'first-pulse/zh.html', 'first-pulse/hans.html',
  'first-pulse/ring.html', 'first-pulse/ring-zh.html', 'first-pulse/ring-hans.html',
  'first-pulse/duet.html', 'first-pulse/duet-zh.html', 'first-pulse/duet-hans.html',
  'first-pulse/one.html', 'first-pulse/one-zh.html', 'first-pulse/one-hans.html',
  'spin/light.html', 'spin/light-zh.html', 'spin/light-hans.html',
  'spin/', 'spin/zh.html', 'try/zh.html', 'try/hans.html',
].map(path => new URL(path, 'https://lazying.art/').href);
// Google cross-site submission requires ownership of every included site.
// Both LazyingArt and OnlyIdeas domain properties were verified on 2026-09-21.
const discoveryUrls = [...new Set([canonical, ...exercises, 'https://lazying.art/one-star-books/', 'https://lazying.art/one-star-books/zh.html', 'https://lazying.art/aimemo-plans/', 'https://lazying.art/aimemo-plans/zh.html', 'https://lazying.art/games/', 'https://platform.lazying.art/', ...catalog.items
  .filter(item => item.id !== 'games' && (new URL(item.url).hostname === 'lazying.art' || new URL(item.url).hostname.endsWith('.lazying.art') || ['ideas.onlyideas.art', 'westory.onlyideas.art'].includes(new URL(item.url).hostname)))
  .map(item => { const url = new URL(item.url); url.hash = ''; return url.href; })])];
const discovery = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + discoveryUrls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n') + '\n</urlset>\n';
const discoveryPath = new URL('discovery-sitemap.xml', root);
const rendered = openPageLinksInNewTabs(html);
if (process.argv.includes('--check')) {
  assert.equal(fs.readFileSync(destination, 'utf8'), rendered, 'Run node tools/build-product-directory.mjs to regenerate the static page');
  assert.equal(fs.readFileSync(discoveryPath, 'utf8'), discovery, 'Discovery sitemap must match the reviewed public catalogue');
} else {
  fs.writeFileSync(destination, rendered);
  fs.writeFileSync(discoveryPath, discovery);
}
console.log(`Product directory: ${catalog.items.length} reviewed entries`);
