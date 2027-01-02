import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const file = name => readFileSync(new URL('../listen/' + name, import.meta.url));
const examples = [
  ['index', 'en', 'English', 'Cantonese', 'nei5', 'Web app', '79cefc095d97eb3ba1577aabd08d3cdf2e3bf026d53f78ade26e04a4129a258a'],
  ['zh', 'yue', '廣東話', '普通話', 'nán', '網頁版', '53501c709efe5ab4c657658253809373d357c0bca74fbeb3412a622b84cac3bb'],
  ['hans', 'zh-hans', '简体中文', '英语', 'night', '网页版', '300f0a961ba02f21d0c79dea7342ea06b952d601072bd0b9e5deef32b6550a1b'],
];
for (const [page, locale, language, practice, word, label, sha] of examples) {
  test(page + ': the web example pairs the right menus and follows the store choices', () => {
    const html = file(page + '.html').toString();
    const [before, after] = html.split('id="menus"');
    assert.equal(html.match(/id="menus"/g)?.length, 1);
    assert.match(before, /id="get"[\s\S]+class="buy"[\s\S]+class="trial"/);
    assert.ok(after.startsWith('>'));
    const example = after.split('</details>')[0];
    assert.match(example, /<summary>[^<]+<\/summary>/);
    assert.equal(example.match(/href="https:\/\/l-and-n\.lazying\.art\/"/g)?.length, 1);
    for (const fragment of [label, word, '<b>'+language+'</b>', '<b>'+practice+'</b>']) {
      assert.ok(example.includes(fragment), fragment);
    }
    const path = 'menu-' + locale + '.png';
    assert.ok(example.includes('href="' + path + '"'));
    assert.ok(example.includes('src="' + path + '"'));
    assert.match(example, /<img loading="lazy" width="624" height="1350" [^>]+ alt="[^"]+"/);
    const screen = file(path);
    assert.equal(createHash('sha256').update(screen).digest('hex'), sha);
    assert.deepEqual([screen.readUInt32BE(16), screen.readUInt32BE(20)], [624, 1350]);
  });
}
