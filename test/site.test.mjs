import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
const read = (f) => fs.readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8'); const h = read('index.html'); const ROOT = 'https://maorshabat15.github.io/';
test('the verification slot is in the head, and holds nothing or one valid tag', () => {
  const head = h.slice(0, h.indexOf('</head>')); const slot = /<!-- GOOGLE SEARCH CONSOLE:.*?-->\n([\s\S]*?)<!-- END GOOGLE SEARCH CONSOLE -->/.exec(head); assert.ok(slot);
  if (slot[1].trim()) assert.match(slot[1].trim(), /^<meta name="google-site-verification" content="[\w-]{20,100}"\s*\/?>$/);
  assert.equal((h.replace(/<!--[\s\S]*?-->/g, '').match(/google-site-verification/g) ?? []).length, slot[1].trim() ? 1 : 0);
});
test('both languages link to the same projects, and the metadata is right', () => {
  const [en, he] = h.split('<section id="he"'); const links = (s) => [...new Set([...s.matchAll(/<h3><a href="([^"]+)"/g)].map((m) => m[1]))].sort(); assert.deepEqual(links(en), links(he)); assert.equal(links(en).length, 3);
  assert.ok(h.includes(`<link rel="canonical" href="${ROOT}">`)); JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(h)[1]); assert.equal(h.match(/<h1/g).length, 1);
});
test('robots.txt lists the sitemap of every linked site', () => {
  const r = read('robots.txt'); for (const u of new Set([ROOT, ...[...h.matchAll(/<h3><a href="(https:\/\/maorshabat15\.github\.io\/[^"]*)"/g)].map((m) => m[1])])) assert.ok(r.includes(`Sitemap: ${u}sitemap.xml`), u); assert.doesNotMatch(r, /Disallow/); assert.ok(read('sitemap.xml').includes(`<loc>${ROOT}</loc>`));
});
