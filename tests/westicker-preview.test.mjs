import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('WeSticker exposes its web beta without inventing a native release',()=>{
 const item=JSON.parse(read('products/catalog.json')).items.find(x=>x.id==='westicker');
 assert.equal(item.url,'https://westicker.lazying.art/');
 assert.equal(item.storeLinks,undefined);
 assert.equal(item.webApp,item.url);
 assert.match(item.kind,/Web beta.*Native apps in testing/);
 const card=read('products/index.html').match(/<article id="westicker"[\s\S]*?<\/article>/)[0];
 assert.match(card,/data-web-app/);
 assert.doesNotMatch(card,/apps.apple.com|play.google.com|checkout/);
 assert.ok(existsSync(new URL('../logos/apps/'+item.icon,import.meta.url)));
 const home=read('index.html');
 assert.match(home,/id="westicker-download-title"/);
 assert.doesNotMatch(home,/id="westicker-preview"/);
 assert.match(home,/href="products\/#westicker"/);
 const context={window:{}};
 vm.runInNewContext(read('app-release-translations.js'),context);
 for(const dict of Object.values(context.window.appReleaseTranslations)) {
   for (const key of ['app_westicker_desc','app_weblog_desc','internal_testing_label']) assert.ok(dict[key]?.trim());
 }
});
test('WeBlog is an internal preview, not a private API or store download',()=>{
 const item=JSON.parse(read('products/catalog.json')).items.find(x=>x.id==='weblog');
 assert.equal(item.preview,true);
 assert.equal(item.webApp,undefined);
 assert.equal(item.storeLinks,undefined);
 assert.equal(item.repository,undefined);
 const card=read('products/index.html').match(/<article id="weblog"[\s\S]*?<\/article>/)[0];
 assert.match(card,/Internal testing/);
 // Keep the card restricted to the signed preview in the Android download catalogue.
 const preview=JSON.parse(read('downloads/catalog.json')).apps.find(app=>app.id==='weblog');
 assert.equal(preview.channel,'preview');
 assert.equal(preview.package,'art.lazying.weblog');
 assert.match(card,/direct APK download for testing/);
 assert.doesNotMatch(card,/no public download|data-web-app|apps\.apple\.com|play\.google\.com/);
 const links=[...card.matchAll(/<a\b[^>]*>/g)].map(m=>m[0]);
 assert.equal(links.length,1);
 assert.ok(links[0].includes(`data-apk-download="weblog" href="${preview.url}" download="${preview.filename}"`));
 assert.doesNotMatch(read('index.html')+card,/https:\/\/(?:weblog.lazying.art|github.com\/lachlanchen\/WeBlog)/);
});
