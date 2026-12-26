import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const policies = {
  landn: ['L & N: Speech Practice', 'L & N Pro: Speech Practice'],
  clearpair: [
    'ClearPair H & F', 'ClearPair L & R', 'ClearPair English', 'ClearPair Mandarin',
    'ClearPair Cantonese', 'ClearPair Korean', 'ClearPair Arabic Letters', 'ClearPair Japanese',
  ],
};

for (const [slug, names] of Object.entries(policies)) {
  test(`${slug} Play privacy policy is a direct static page for every listed app`, () => {
    const file = new URL(`../app-privacy/${slug}/index.html`, import.meta.url);
    const html = readFileSync(file, 'utf8');
    const text = html.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&');
    assert.ok(html.includes(`rel="canonical" href="https://lazying.art/app-privacy/${slug}/"`));
    assert.match(html, /<h1>[^<]*privacy policy<\/h1>/i);
    assert.doesNotMatch(html, /<script|<iframe|<form|http-equiv=["']?refresh|contenteditable/i);
    for (const name of names) assert.ok(text.includes(name), name);
    assert.match(text, /LazyingArt LLC/);
    assert.match(html, /mailto:[a-z]+@lazying\.art/);
    assert.match(text, /microphone/i);
    assert.match(text, /Clear storage/);
    assert.match(text, slug === 'landn' ? /Allow online word recognition/ : /does not upload your microphone audio/);
  });
}

for (const slug of Object.keys(policies)) {
  test(`${slug} public Markdown and HTML policies give the same disclosures`, () => {
    const dir = new URL(`../app-privacy/${slug}/`, import.meta.url);
    const html = readFileSync(new URL('index.html', dir), 'utf8');
    const published = readFileSync(new URL('privacy.md', dir), 'utf8').trim();
    const blocks = [...html.matchAll(/<(h1|h2|p)(?: [^>]*)?>(.*?)<\/\1>/gs)];
    const expected = blocks.map(([, tag, body]) => {
      const prefix = { h1: '# ', h2: '## ', p: '' }[tag];
      return prefix + body.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)')
        .replace(/<\/?strong>/g, '**').replace(/<[^>]+>/g, '').replaceAll('&amp;', '&');
    });
    assert.equal(published, expected.join('\n\n'));
  });
}
