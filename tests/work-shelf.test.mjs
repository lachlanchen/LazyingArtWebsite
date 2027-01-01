import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "work", "index.html"), "utf8");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");

assert.match(html, /<link rel="canonical" href="https:\/\/lazying\.art\/work\/">/);
assert.match(html, /Start with the problem\./);
assert.match(html, /not a catalogue of every experiment/i);

for (const section of ["writing", "knowledge", "media", "research", "agents", "services"]) {
  assert.match(html, new RegExp(`id="${section}"`));
}

for (const publication of [
  "i-got-tired-of-agent-limits-so-i-built-agintiflow.html",
  "search-confidential-pdfs-locally-without-overbuilding-rag.html",
  "latex-latexdiff-redline-compiles-overleaf.html",
]) {
  assert.match(html, new RegExp(`https://blog\\.lazying\\.art/[^\"]+/${publication}`));
}
assert.match(html, /Selected technical writing/);
assert.match(html, /Developer tools · first-person build story/);

for (const project of [
  "LocalKnowledgeTerminal",
  "PocketPolyglot",
  "leonardsusskind",
  "Video2Book",
  "LazyEdit",
  "paper-revision-skill",
  "PaperAgent",
  "LazyPromotion/tree/main/examples/auditable-policy-coding",
  "LazySkills",
  "AgInTi-LabCanvas",
  "OpenHI",
]) {
  assert.match(html, new RegExp(`https://github\\.com/lachlanchen/${project}`));
}

assert.match(html, /href="\.\.\/listen\/"[^>]*>Play three words/);
assert.doesNotMatch(html, /github\.com\/lachlanchen\/L-and-N"/);
assert.match(html, /Seven small ways to begin/);
assert.match(html, /OpenHI Software Reproducibility · USD 500/);
assert.match(html, /KiCad Plugin Evaluation · USD 400/);
assert.match(html, /environment, command, output, failures, and go\/no-go/);
assert.match(html, /Auditable content coding/);
assert.match(html, /<h3>Proofline<\/h3>/);
assert.match(html, /href="\.\.\/proofline\/"/);
assert.match(html, /L &amp; N speech practice/);
assert.match(
  html,
  /https:\/\/l-and-n\.lazying\.art\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=l_and_n_pronunciation_launch&amp;utm_content=work_shelf/,
);
assert.match(html, /Try the no-signup practice/);
assert.match(html, /href="https:\/\/play\.google\.com\/store\/apps\/details\?id=art\.lazying\.landn"/);
assert.match(html, /href="https:\/\/apps\.apple\.com\/app\/l-n-speech-practice\/id6808872450"/);
assert.doesNotMatch(html, /diagnos|clinical|guaranteed pronunciation/i);
assert.match(
  html,
  /\.\.\/lkt\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=local_knowledge_terminal_pilot&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/book-specimen\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=book_specimen_pilot&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/lecture-pack\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=bilingual_lecture_pack_pilot&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/manuscript-sprint\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=manuscript_sprint_pilot&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/openhi-reproducibility\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=openhi_reproducibility&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/kicad-plugin-evaluation\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=kicad_plugin_evaluation&amp;utm_content=work_services/,
);
assert.match(
  html,
  /\.\.\/openhi-reproducibility\/sample-report\/\?utm_source=lazyingart&amp;utm_medium=website&amp;utm_campaign=openhi_reproducibility&amp;utm_content=work_research_sample/,
);
assert.equal(
  (html.match(/<div class="service-list">[\s\S]*?<\/div>\s*<\/section>/)?.[0].match(/<article>/g) || []).length,
  7,
  "work shelf should expose all seven selected fixed-scope routes",
);
assert.doesNotMatch(html, /paid customer|customer result|client result|revenue|guaranteed/i);
assert.match(html, /https:\/\/github\.com\/sponsors\/lachlanchen/);
assert.match(sitemap, /<loc>https:\/\/lazying\.art\/work\/<\/loc>/);
assert.match(sitemap, /<loc>https:\/\/lazying\.art\/proofline\/<\/loc>/);

console.log("Work shelf contract passed");
