import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { csv, load, ORDER, ORDER_TEXT, PAGE, render } from '../scripts/build-samples.mjs';
const read = (f) => fs.readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8'); const h = read('index.html'); const ROOT = 'https://maorshabat15.github.io/';
test('the verification slot is in the head, and holds nothing or one valid tag', () => {
  const head = h.slice(0, h.indexOf('</head>')); const slot = /<!-- GOOGLE SEARCH CONSOLE:.*?-->\n([\s\S]*?)<!-- END GOOGLE SEARCH CONSOLE -->/.exec(head); assert.ok(slot);
  if (slot[1].trim()) assert.match(slot[1].trim(), /^<meta name="google-site-verification" content="[\w-]{20,100}"\s*\/?>$/);
  assert.equal((h.replace(/<!--[\s\S]*?-->/g, '').match(/google-site-verification/g) ?? []).length, slot[1].trim() ? 1 : 0);
});
test('both languages link to the same projects, and the metadata is right', () => {
  const [en, he] = h.split('<section id="he"'); const links = (s) => [...new Set([...s.matchAll(/<h3><a href="([^"]+)"/g)].map((m) => m[1]))].sort(); assert.deepEqual(links(en), links(he)); assert.equal(links(en).length, 4);
  assert.ok(h.includes(`<link rel="canonical" href="${ROOT}">`)); JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(h)[1]); assert.equal(h.match(/<h1/g).length, 1);
});
test('robots.txt lists the sitemap of every linked site', () => {
  const r = read('robots.txt'); for (const u of new Set([ROOT, ...[...h.matchAll(/<h3><a href="(https:\/\/maorshabat15\.github\.io\/[^"]*)"/g)].map((m) => m[1])])) if (u !== PAGE) assert.ok(r.includes(`Sitemap: ${u}sitemap.xml`), u); assert.doesNotMatch(r, /Disallow/); for (const u of [ROOT, PAGE]) assert.ok(read('sitemap.xml').includes(`<loc>${u}</loc>`));
});
test('the committed samples page is built from the data', () => {
  for (const [f, s] of Object.entries(render(load()).files)) assert.equal(read(`samples/${f}`).replace(/\r\n/g, '\n'), s.replace(/\r\n/g, '\n'), `run npm run build: ${f}`);
});
test('every dataset has 5 to 8 rows, an order button, and an Apify link only when its tool is public', () => {
  const data = load(); const p = read('samples/index.html'); assert.equal(data.length, 8); assert.equal(p.split(`href="${ORDER}">${ORDER_TEXT}<`).length - 1, 8);
  const actors = [...p.matchAll(/apify\.com\/maor-data-labs\/([\w-]+)/g)].map((m) => m[1]).sort(); assert.deepEqual(actors, ['saas-pricing-plan-monitor', 'schema-org-business-lead-extractor', 'shopify-app-store-vendor-leads', 'shopify-b2b-catalog-monitor', 'woocommerce-store-api-extractor']);
  for (const d of data) { assert.ok(d.rows.length >= 5 && d.rows.length <= 8, d.id); for (const r of d.rows) assert.deepEqual(Object.keys(r), Object.keys(d.rows[0])); }
});
test('no personal details: no email, phone, street address or person column', () => {
  for (const d of load()) for (const r of d.rows) for (const [k, v] of Object.entries(r)) {
    assert.doesNotMatch(k, /decision|executive|contact|official|^(?:phone|email|address|name)$/i); const s = String(v ?? ''); if (k === 'Source') { assert.equal(new URL(s).protocol, 'https:'); continue; }
    assert.doesNotMatch(s, /@|\(\d{3}\)|\d{3}[-. ]\d{3}[-. ]\d{4}|\+\d{8,}/, `${d.id} ${k}: ${s}`); assert.doesNotMatch(s, /\b(?:suite|ste|unit) \w|^\d+ .*\b(?:street|st|avenue|ave|road|rd|blvd|drive|dr)\b/i, `${d.id} ${k}: ${s}`);
  }
});
test('CSV cells cannot run as formulas', () => { assert.equal(csv([{ a: '=1+1', b: -5, c: 'x"y' }]), '\ufeff"a","b","c"\r\n"\'=1+1","-5","x""y"\r\n'); });
