import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = new URL('../app-privacy/musia/', import.meta.url);
const html = readFileSync(new URL('index.html', dir), 'utf8');
const md = readFileSync(new URL('privacy.md', dir), 'utf8').trim();

function assertParity(html, md) {
  const blocks = [...html.matchAll(/<(h1|h2|p)>(.*?)<\/\1>/gs)];
  const rendered = blocks.map(([, tag, text]) =>
    ({ h1: '# ', h2: '## ', p: '' })[tag] +
    text.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)').replaceAll('&amp;', '&')
  ).join('\n\n');
  assert.equal(md, rendered);
}

test('Musia policy identifies the listing and publishes the same disclosures in both formats', () => {
  assertParity(html, md);
  assert.ok(md.startsWith('# Musia: Learn Music & Guitar privacy policy'));
  for (const phrase of ['LazyingArt LLC', 'DeepSeek', 'OpenAI', 'delete your Musia creator account',
    'Optional pitch practice', 'mailto:support@lazying.art']) assert.ok(md.includes(phrase), phrase);
});

test('LazyEdit Studio privacy and account deletion are readable without signing in', () => {
  const read = name => readFileSync(new URL('../app-privacy/lazyedit/' + name, import.meta.url), 'utf8').trim();
  const policy = read('privacy.md');
  const page = read('index.html');
  const deletion = read('delete-account.md');
  assertParity(page, policy);
  assert.doesNotMatch(page, /<script|<iframe|<form|contenteditable/i);
  for (const doc of [policy, deletion]) {
    for (const text of ['LazyEdit Studio', 'LazyingArt LLC', 'https://edit.lazying.art/accounts',
      'mailto:contact@lazying.art', 'Studio password', 'billing integrity', 'prevent replay'])
      assert.ok(doc.includes(text), text);
  }
  assert.match(deletion, /^# Delete your LazyEdit Studio account and data/);
  assert.ok(deletion.includes('Don’t send your password'));
});

test('Musia policy does not depend on scripts, forms or relative links', () => {
  assert.doesNotMatch(html, /<script|<iframe|<form|http-equiv=["']?refresh|contenteditable/i);
  for (const [, url] of html.matchAll(/href="([^"]+)"/g)) {
    assert.match(url, /^(https:\/\/|mailto:)/);
  }
});
