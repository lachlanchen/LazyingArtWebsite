import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const read = (relative) =>
  fs.readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8");
const readBuffer = (relative) =>
  fs.readFileSync(fileURLToPath(new URL(relative, import.meta.url)));

const offer = read("../lecture-pack/index.html");
const fitCheck = read("../lecture-pack/fit-check/index.html");
const fitCheckScript = read("../lecture-pack/fit-check/fit-check.js");
const attributionBridge = read("../lecture-pack/attribution-bridge.js");
const socialImage = readBuffer("../lecture-pack/assets/bilingual-lecture-pack-social.png");
const publicOffer = [offer, fitCheck, fitCheckScript, attributionBridge].join("\n");

assert.match(publicOffer, /USD 250/);
assert.doesNotMatch(publicOffer, /\$250/);
assert.match(offer, /up to 20 minutes/);
assert.match(offer, /One primary speaker/);
assert.match(offer, /Traditional Chinese or Japanese/);
assert.match(offer, /30–45 second/);
assert.match(offer, /up to ten consolidated corrections/i);
assert.match(offer, /customer-owned material or a clearly identified open license/);
assert.match(offer, /not paid-customer work/);
assert.match(offer, /One timeline, every derivative/);
assert.doesNotMatch(offer, /45 aligned lines/);
assert.match(offer, /Download the sample packet/);
assert.match(offer, /2\.54 MB packet/);
assert.match(offer, /Aligned segments<\/strong><span>English and Traditional Chinese<\/span><b>8<\/b>/);
assert.match(offer, /ASR corrections<\/strong><span>Each change recorded<\/span><b>5<\/b>/);
assert.match(offer, /Unresolved English words<\/strong><span>This synthetic sample<\/span><b>0<\/b>/);
assert.match(offer, /bilingual-caption-preview\.mp4/);
assert.match(offer, /bilingual-lecture-pack-sample\.zip/);
assert.match(offer, /bilingual-lecture-pack-sample\.zip\.sha256/);
assert.match(offer, /ab36ac63c57f7acbd9d82238fdbf0c80c0349c6c/);
assert.match(offer, /translation is assisted and terminology-checked, not certified/i);
assert.match(offer, /Delivery is ten business days/);
assert.match(offer, /Only one lecture pack is active at a time/);
assert.match(offer, /one consolidated list of up to ten timing, transcription, or terminology corrections within seven calendar days/);
assert.match(offer, /Cancel before source transfer or processing begins for a full refund/);
assert.match(offer, /USD 100 for the transcript and subtitles, USD 75 for the study companion, and USD 75 for the preview, manifest, and correction pass/);
assert.match(offer, /Working source copies are deleted within fourteen calendar days/);
assert.match(offer, /never reused as public proof without separate permission/);
assert.match(offer, /written clarification during the seven-day correction window/);
assert.doesNotMatch(offer, /LalaMedias\/videos\/aginti-autonomous-lab-ai-glasses/);
assert.match(
  offer,
  /sample\/ab36ac63c57f\/aligned-source\.json/,
);
assert.match(fitCheck, /Free fit check · no upload or payment/);
assert.match(fitCheck, /do not paste a transcript or send the recording yet/i);
assert.match(fitCheck, /Nothing has been sent/);
assert.match(fitCheck, /name="contact_email" type="email" required maxlength="254"/);
assert.match(fitCheck, /data-testid="send-fit-check" type="button" disabled/);
assert.match(fitCheck, /send the encrypted request here or continue with your own email app/i);
assert.match(
  fitCheck,
  /Review the request, then send it encrypted or use your own email app\. No source upload or payment\./,
);
assert.match(fitCheck, />contact@lazying\.art<\/a>/);
assert.match(fitCheck, /Do not send the source file yet/);
assert.match(fitCheck, /href="\.\.\/#terms">delivery, correction, cancellation, refund, retention, and support terms/);
assert.match(fitCheck, /Stripe request and private source transfer come after scope acceptance/);
assert.match(fitCheckScript, /event\.preventDefault\(\)/);
assert.match(fitCheckScript, /offer: "lecture"/);
assert.match(fitCheckScript, /Request received for review\./);
assert.match(fitCheckScript, /https:\/\/blog\.lazying\.art\/wp-json\/lazyingart\/v1\/lkt-fit-check/);
assert.match(fitCheckScript, /const encryptedIntakeAvailable = true;/);
assert.match(fitCheck, /send the encrypted request here/i);
assert.match(fitCheck, /encrypts the reviewed request before it is stored for review/i);
assert.doesNotMatch(
  fitCheck,
  /data-testid="send-fit-check" type="button" disabled hidden/,
);
assert.match(fitCheckScript, /mailto:contact@lazying\.art/);
assert.match(fitCheckScript, /const attributionKeys = \["utm_source", "utm_medium", "utm_campaign", "utm_content"\]/);
assert.match(offer, /<script src="attribution-bridge\.js" defer><\/script>/);
assert.match(
  offer,
  /https:\/\/lazying\.art\/lecture-pack\/assets\/bilingual-lecture-pack-social\.png/,
);
assert.match(
  fitCheck,
  /https:\/\/lazying\.art\/lecture-pack\/assets\/bilingual-lecture-pack-social\.png/,
);
assert.equal(socialImage.subarray(1, 4).toString("ascii"), "PNG");
assert.equal(socialImage.readUInt32BE(16), 1200);
assert.equal(socialImage.readUInt32BE(20), 630);

console.log("Bilingual Lecture Pack offer contract tests passed");

// Visitors must be able to inspect the samples without repository access.
assert.doesNotMatch(offer, /github(?:usercontent)?\.com\/lachlanchen\/LazyPromotion\//);
const samples = new Set([...offer.matchAll(/(?:content|src|href|poster)="([^"]*sample\/[^"]+)"/g)]
  .map((match) => new URL(match[1], 'https://lazying.art/lecture-pack/').pathname));
assert.ok(samples.size >= 6);
for (const path of samples) {
  assert.ok(path.startsWith('/lecture-pack/sample/'));
  const bytes = fs.readFileSync(fileURLToPath(new URL('..' + path, import.meta.url)));
  assert.ok(bytes.length > 0);
  if (path.endsWith('.zip')) {
    const digest = (await import('node:crypto')).createHash('sha256').update(bytes).digest('hex');
    assert.equal(digest, '73aa8de495cb5dd2b9b0301c7a89e880411a5d53ca91c0bc4f57c1a0ed62eedb');
    assert.equal(read('..' + path + '.sha256').trim(), digest + '  ' + path.split('/').pop());
  }
}
