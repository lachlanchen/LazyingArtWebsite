import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const catalog = JSON.parse(read('products/catalog.json'));
const html = read('products/index.html');
const discovery = read('discovery-sitemap.xml');
const guides = JSON.parse(read('products/guides.json'));
assert.equal(guides.length, 6);
for (const guide of guides) {
  assert.equal(new URL(guide.url).origin, 'https://blog.lazying.art');
  assert.equal(new URL(guide.url).search, '');
  assert.ok(html.includes(`href="${guide.url}"`), 'guides are crawlable without JavaScript');
}
assert.ok(catalog.items.length >= 30, 'the directory must cover the wider public portfolio');
assert.ok(html.includes('href="https://platform.lazying.art/" target="_blank" rel="noopener noreferrer">Apps &amp; shop</a>'));
assert.ok(discovery.includes('<loc>https://platform.lazying.art/</loc>'));
assert.equal(new Set(catalog.items.map(item => item.url)).size, catalog.items.length);
assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
assert.match(html, /<link rel="canonical" href="https:\/\/lazying\.art\/products\/">/);
assert.match(html, /application\/ld\+json/);
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(schema['@type'], 'CollectionPage');
assert.equal(schema.mainEntity.itemListElement.length, catalog.items.length);
assert.doesNotMatch(html, /"@type":"(?:Review|AggregateRating|Offer)"/);
assert.deepEqual([...html.matchAll(/<script(?! type="application\/ld\+json")[^>]*>/g)].map(match => match[0]), ['<script type="module" src="/store-downloads.mjs?v=20261031">', '<script src="directory.js?v=20270102-device" defer>'], 'Only the first-party directory and local download enhancements are permitted');
const forbidden = /(?:router\.lazying\.art|lazealoptix\.com|blogstudio\.|novelstudio\.|storystudio\.|text-and-speech-api|https:\/\/llm\.|https:\/\/memo\.|https:\/\/api\.|127\.0\.0\.1|ngrok|localhost|github\.io\/|github\.com\/lachlanchen\/(?:EchoMind|AiMemo|LocalSTT|OnlyIdeasWebsite|LazyingArtCoin)(?:["/]|$))/i;
assert.doesNotMatch(JSON.stringify(catalog), forbidden, 'public data excludes private, retired, and redirect-only destinations');
assert.doesNotMatch(html, forbidden);
assert.doesNotMatch(discovery, forbidden);
for(const [,loc] of discovery.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(loc);
  assert.ok(url.hostname === 'lazying.art' || url.hostname.endsWith('.lazying.art') || ['ideas.onlyideas.art', 'westory.onlyideas.art'].includes(url.hostname));
  assert.ok(url.hostname !== 'game.lazying.art', 'submit the stable games introduction, not the redirecting app root');
}
assert.match(discovery, /https:\/\/l-and-n\.lazying\.art\//);
assert.match(discovery, /https:\/\/lachlan\.lazying\.art\/LazyTravel\//);
assert.match(discovery, /https:\/\/lazying\.art\/games\//);
const bunko = catalog.items.find(item => item.id === 'bunko');
assert.equal(bunko.url, 'https://lachlan.lazying.art/Bunko/');
assert.match(bunko.description, /Apple Watch with ruby readings and sentence-by-sentence translations/);
assert.deepEqual(bunko.storeLinks, [
  {store: 'app-store', url: 'https://apps.apple.com/us/app/bunko-classics-with-ruby/id6815137919', device: 'iPhone · iPad · Watch'},
  {store: 'mac-app-store', url: 'https://apps.apple.com/us/app/bunko-classics-with-ruby/id6815137919?platform=mac', device: 'Mac'},
  {store: 'google-play', url: 'https://play.google.com/store/apps/details?id=art.lazying.bunko', device: 'Android'}
]);
const bunkoCard = html.match(/<article id="bunko"[^>]*>([\s\S]*?)<\/article>/)[1];
assert.match(bunkoCard, /href="https:\/\/lachlan\.lazying\.art\/Bunko\/"/, 'keep the web reader entry');
assert.match(bunkoCard, /href="https:\/\/apps\.apple\.com\/us\/app\/bunko-classics-with-ruby\/id6815137919"/);
assert.match(bunkoCard, /<small>iPhone · iPad · Watch<\/small>/);
assert.match(bunkoCard, /<strong>Mac App Store<\/strong>/);
assert.equal(catalog.items.find(item => item.id === 'lazyoracle').url, 'https://oracle.lazying.art/');
assert.equal(catalog.items.find(item => item.id === 'auspice'), undefined);
assert.doesNotMatch(html + discovery, /auspice/i);
const landn = catalog.items.find(item => item.id === 'landn');
assert.deepEqual(landn.storeLinks, [
  {store: 'app-store', url: 'https://apps.apple.com/app/l-n-speech-practice/id6808872450', device: 'iPhone · iPad · Watch'},
  {store: 'mac-app-store', url: 'https://apps.apple.com/us/app/l-n-speech-practice/id6808872450?platform=mac', device: 'Mac'},
  {store: 'google-play', url: 'https://play.google.com/store/apps/details?id=art.lazying.landn'},
  {store: 'google-play', edition: 'Pro', url: 'https://play.google.com/store/apps/details?id=art.lazying.landn.pro', device: 'Android · all pairs included'}
]);
const landnCard = html.match(/<article id="landn"[^>]*>([\s\S]*?)<\/article>/)[1];
assert.match(landn.kind, /Apple Watch/);
assert.match(landn.kind, /Mac/);
assert.equal(landn.storeLinks.filter(link => link.store === 'mac-app-store').length, 1, 'Mac release gets one qualified route');
assert.match(landnCard, /href="https:\/\/l-and-n\.lazying\.art\/"/, 'keep the free web entry');
assert.equal((landnCard.match(/class="store-button"/g) || []).length, 4);
assert.match(landnCard, /role="group" aria-label="L &amp; N speech practice app downloads"/);
for (const link of landn.storeLinks) {
  assert.ok(landnCard.includes(`data-store="${link.store}" href="${link.url}"`));
}
assert.match(landnCard, /aria-label="L &amp; N speech practice on the App Store"/);
assert.match(landnCard, /aria-label="L &amp; N speech practice on the Google Play"/);
assert.match(landnCard, /<strong>App Store<\/strong>/);
assert.match(landnCard, /<strong>Google Play<\/strong>/);
assert.match(landnCard, /<strong>Google Play Pro<\/strong>/);
assert.doesNotMatch(landnCard, /internaltest|testflight/);
assert.match(landnCard, /data-apk-download="landn"/);
assert.match(landnCard, /data-apk-download="landn-pro"/);
assert.doesNotMatch(discovery, /apps\.apple\.com|play\.google\.com/, 'store listings are not owned sitemap URLs');
assert.equal((html.match(/class="store-button"/g) || []).length, 37, 'only verified public app listings get store links');
assert.match(catalog.items.find(item => item.id === 'lazyoracle').description, /free BaZi summary.*optional paid web report.*Tianji Cloud.*No subscription/);
const musia = catalog.items.find(item => item.id === 'musia-app');
assert.equal(musia.storeLinks.length, 2);
assert.equal(musia.storeLinks[0].url, 'https://apps.apple.com/us/app/musia-learn-music-guitar/id6816265930?mt=12');
assert.equal(musia.storeLinks[1].url, 'https://play.google.com/store/apps/details?id=art.lazying.musia');
assert.equal(musia.kind, 'Mac & Android');
assert.match(musia.description, /First Pulse.*Em.*Am.*Each platform is a separate paid download\. Local prices vary\./);
assert.doesNotMatch(musia.description, /iPhone|iOS|in review/i);
assert.equal(catalog.items.find(item => item.id === 'musia').url, 'https://fun.lazying.art/');
assert.ok(discovery.includes('https://musia.lazying.art/'));
for (const id of ['aimemo']) {
  const item = catalog.items.find(item => item.id === id);
  assert.equal(new URL(item.url).origin, 'https://blog.lazying.art', 'Index the useful public introduction, not a private account workspace');
  assert.equal(item.storeLinks.length, 3, 'AiMemo is publicly listed on iOS, Mac and Android');
  assert.equal(item.storeLinks[1].store, 'mac-app-store');
  assert.equal(item.storeLinks[1].url, 'https://apps.apple.com/us/app/aimemo-ai-notes-voice/id6757573920?platform=mac');
  assert.match(item.storeLinks[1].device, /macOS 12/);
  assert.doesNotMatch(item.description + item.kind, /in review|web release is free/);
}
const onlyideas = catalog.items.find(item => item.id === 'onlyideas');
assert.equal(onlyideas.storeLinks.length, 3);
assert.equal(onlyideas.storeLinks[0].url, 'https://apps.apple.com/us/app/onlyideas/id6816392935?platform=iphone');
assert.equal(onlyideas.storeLinks[1].url, 'https://apps.apple.com/us/app/onlyideas/id6816392935?platform=mac');
assert.equal(onlyideas.storeLinks[2].url, 'https://play.google.com/store/apps/details?id=art.onlyideas.app');
assert.match(onlyideas.description, /iPhone, iPad, Mac and Android/);
assert.doesNotMatch(onlyideas.description, /Mac app is free|mobile editions are still in review/);
assert.ok(onlyideas.storeLinks.some(link => link.store === 'app-store'), 'Public iOS release has its own App Store route');
const lightmind = catalog.items.find(item => item.id === 'lightmind-agent');
assert.match(lightmind.description, /LightMind Tech Limited/);
assert.equal(lightmind.storeLinks.length, 3);
assert.equal(lightmind.storeLinks[1].store, 'mac-app-store');
assert.equal(lightmind.storeLinks[1].url, 'https://apps.apple.com/us/app/lightmind-agent/id6794785684?platform=mac');
assert.match(lightmind.storeLinks[1].device, /macOS 13/);
assert.ok(!discovery.includes('lightmind.art'), 'separate brand is not included in the LazyingArt cross-site sitemap');
for (const id of ['shigame', 'lazyoracle']) assert.ok(catalog.items.find(item => item.id === id).storeLinks.length);
assert.equal(catalog.items.find(item => item.id === 'aimemo').repository, null, 'Private source stays private');
assert.match(catalog.items.find(item => item.id === 'echomind').description, /invitation-based/);
assert.match(catalog.items.find(item => item.id === 'echomind').description, /central account signup alone does not grant it/);
const echoMac = catalog.items.find(item => item.id === 'echomind').storeLinks.find(link => link.store === 'mac-app-store');
assert.equal(echoMac.url, 'https://apps.apple.com/us/app/echomind-language-research/id6793615455?platform=mac');
assert.match(echoMac.device, /macOS 13/);
for (const [id, version] of [['bunko', '1.0.17'], ['landn', '1.0.11'], ['aimemo', '1.3.3'], ['onlyideas', '1.0.10']]) {
  const item = catalog.items.find(item => item.id === id);
  assert.ok(item.releaseNote.includes(version));
  assert.equal(item.releaseStore, 'app-store');
  const card = html.match(new RegExp(`<article id="${id}"[^>]*>([\\s\\S]*?)<\\/article>`))[1];
  assert.match(card, /data-release-store="app-store"/);
  assert.ok(card.includes(item.releaseNote.replaceAll('&', '&amp;')), `Render the verified ${id} release highlight`);
}
for (const [target, store] of [['iphone', 'app-store'], ['mac', 'mac-app-store'], ['android', 'google-play']]) {
  assert.ok(html.includes(`href="#${target}" id="${target}" data-filter="${target}" data-platform="${store}"`));
  assert.equal(html.split(`id="${target}"`).length, 2);
}
assert.match(catalog.items.find(item => item.id === 'bunko').releaseNote, /^iPhone and iPad /);
assert.match(catalog.items.find(item => item.id === 'aimemo').releaseNote, /^iPhone and iPad /);
for (const id of ['bunko', 'landn', 'lazyedit', 'lazyoracle']) {
  const item = catalog.items.find(item => item.id === id);
  assert.equal(new URL(item.storyUrl).origin, 'https://blog.lazying.art');
  const card = html.match(new RegExp(`<article id="${id}"[^>]*>([\\s\\S]*?)<\\/article>`))[1];
  assert.ok(card.includes(`href="${item.storyUrl}" target="_blank" rel="noopener noreferrer">Read the story</a>`));
}
const styles = read('products/styles.css');
const directoryScript = read('products/directory.js');
new vm.Script(directoryScript);
assert.doesNotMatch(directoryScript, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|innerHTML|eval\s*\(/, 'Filtering stays local and does not inject HTML or send search terms');
assert.match(styles, /prefers-reduced-motion: reduce/);
assert.match(styles, /html\[data-motion="off"\]/);
assert.match(html, /data-motion-toggle[^>]*hidden/);
assert.match(html, /type="search" id="product-search"/);
assert.match(html, /role="status" aria-live="polite"/);
assert.equal((html.match(/data-product\b/g) || []).length, catalog.items.length);
assert.equal((html.match(/data-app>/g) || []).length, 23);
assert.equal((html.match(/data-guide\b/g) || []).length, guides.length);
assert.ok(html.indexOf('id="apps"') < html.indexOf('id="learn"'), 'Downloadable apps appear before the wider portfolio');
assert.ok(html.indexOf('id="onlyideas"') < html.indexOf('id="bunko"'), 'OnlyIdeas gets the first app spotlight');
for (const item of catalog.items) {
  assert.equal([...html.matchAll(new RegExp(`id="${item.id}"`, 'g'))].length, 1, 'Deep links have exactly one target');
}
for (const [,path] of html.matchAll(/src="\.\.\/(logos\/apps\/[^"<>]+)"/g)) assert.ok(fs.existsSync(new URL(path, root)), `Missing app icon ${path}`);
assert.match(styles, /\.store-links\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
assert.match(styles, /\.work-grid \.store-button\s*\{[^}]*min-height:\s*60px/);
assert.match(styles, /\.work-grid \.store-button:focus-visible/);
assert.doesNotMatch(discovery, /oracle-fast\.lazying\.art|bunko\.lazying\.art|aimemo-backend\./, 'mirrors, TLS-failing aliases and backends are not discovery targets');
for (const item of catalog.items) {
  assert.match(html, new RegExp(`id="${item.id}"`));
  assert.ok(html.includes(item.url.replaceAll('&','&amp;')));
  assert.equal(new URL(item.url).protocol, 'https:');
  const primary = new URL(item.url);
  if (primary.search) {
    if (item.id === 'clearpair') {
      assert.equal(primary.href, 'https://apps.apple.com/us/app/clearpair/id6819458905?platform=iphone');
    } else {
      assert.equal(primary.origin, 'https://play.google.com');
      assert.equal(primary.pathname, '/store/apps/details');
      assert.deepEqual([...primary.searchParams.keys()], ['id']);
    }
    assert.ok(item.storeLinks.some(link => link.url === item.url), 'A store-primary item must use its verified listing, not campaign or session parameters');
  }
}
assert.match(catalog.items.find(item => item.id === 'games').description, /read|Watch/);
assert.match(catalog.items.find(item => item.id === 'games').description, /require an account/);
assert.match(read('sitemap.xml'), /<loc>https:\/\/lazying\.art\/products\/<\/loc>/);
assert.match(read('robots.txt'), /Sitemap: https:\/\/lazying\.art\/sitemap\.xml/);
const context={window:{}};vm.runInNewContext(read('service-translations.js'),context);
for(const [lang,dict] of Object.entries(context.window.serviceTranslations)) assert.ok(dict.nav_products,lang);
execFileSync(process.execPath,[new URL('tools/build-product-directory.mjs',root).pathname,'--check']);
console.log('Public directory, privacy exclusions, structured data, and generated output passed');
