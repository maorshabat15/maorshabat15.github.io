// npm run build   Writes site/samples/ from data/samples.json. The result is committed, and a test checks that it is up to date.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PAGE = 'https://maorshabat15.github.io/samples/'; export const ORDER = 'https://maor-datalabs.netlify.app/#order'; export const ORDER_TEXT = 'Order Full Custom CSV Pack ($79–$249)';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Quotes every field, and stops a spreadsheet from running a cell as a formula. */
export const csv = (rows) => { const cell = (v) => `"${String(v ?? '').replace(/^(?=[=+\-@\t\r])/, typeof v === 'number' ? '' : "'").replace(/"/g, '""')}"`; const cols = Object.keys(rows[0]); return `\ufeff${[cols, ...rows.map((r) => cols.map((c) => r[c]))].map((l) => l.map(cell).join(',')).join('\r\n')}\r\n`; };
const show = (k, v) => { if (v === null || v === undefined || v === '') return '<span class="none">–</span>'; if (k === 'Source') return `<a href="${esc(v)}" target="_blank" rel="nofollow noopener">${esc(new URL(v).host.replace(/^www\./, ''))}</a>`; return typeof v === 'number' ? v.toLocaleString('en-US') : esc(v); };

export function render(data) {
  const files = {}; const latest = data.map((d) => d.collected).sort().at(-1);
  const section = (d) => {
    const cols = Object.keys(d.rows[0]); files[`files/${d.id}.csv`] = csv(d.rows); files[`files/${d.id}.json`] = `${JSON.stringify(d.rows, null, 2)}\n`;
    const num = (c) => (d.rows.every((r) => r[c] === null || typeof r[c] === 'number') ? ' class="n"' : d.rows.every((r) => /^\d{4}-\d\d-\d\d$/.test(r[c])) ? ' class="d"' : '');
    return `<section id="${d.id}" data-set><h2>${esc(d.name)}</h2><p>${esc(d.about)}</p>
<p class="dim">${d.rows.length} real rows, collected ${d.collected}. Source: ${esc(d.source)}. The full data can also include ${esc(d.full)}.</p>
<div class="bar" data-tools hidden><label>Search <input type="search" autocomplete="off"></label><div class="seg" role="group" aria-label="View"><button type="button" data-view="table" aria-pressed="true">Table</button><button type="button" data-view="json" aria-pressed="false">JSON</button></div><span class="count" role="status"></span></div>
<div class="scroll" tabindex="0" role="region" aria-label="${esc(d.name)} sample"><table><thead><tr>${cols.map((c) => `<th scope="col"${num(c)}>${esc(c)}</th>`).join('')}</tr></thead><tbody>
${d.rows.map((r) => `<tr>${cols.map((c) => `<td${num(c)}>${show(c, r[c])}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div><pre tabindex="0" hidden></pre>
<div class="acts"><a class="btn" href="${ORDER}">${ORDER_TEXT}</a>${d.actor ? `<a class="btn line" href="https://apify.com/maor-data-labs/${d.actor}">Run it on Apify</a>` : ''}<span>Download this sample: <a href="files/${d.id}.csv" download>CSV</a> <a href="files/${d.id}.json" download>JSON</a></span></div></section>`;
  };
  const sections = data.map(section).join('\n');
  const ld = { '@context': 'https://schema.org', '@graph': data.map((d) => ({ '@type': 'Dataset', name: `${d.name} sample`, description: `${d.about} A free sample of ${d.rows.length} rows from ${d.source}, collected ${d.collected}.`, url: `${PAGE}#${d.id}`, dateModified: d.collected, isAccessibleForFree: true, creator: { '@type': 'Organization', name: 'Maor DataLabs', url: 'https://maorshabat15.github.io/' }, distribution: ['csv', 'json'].map((x) => ({ '@type': 'DataDownload', encodingFormat: x === 'csv' ? 'text/csv' : 'application/json', contentUrl: `${PAGE}files/${d.id}.${x}` })) })) };
  const title = 'Free B2B data samples: SaaS pricing, Shopify, clinics, contracts'; const desc = 'Browse real sample rows from 8 B2B datasets: Shopify app vendors, store catalogs, SaaS pricing, US clinics, federal contracts and funded companies.';
  files['index.html'] = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${PAGE}"><link rel="icon" href="../favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${PAGE}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><link rel="stylesheet" href="samples.css"></head>
<body><main><p class="crumb"><a href="../">Maor DataLabs</a></p><h1>B2B data samples</h1><p class="lead">Real rows from eight public-source datasets. Look through them here before you run a tool or order a list.</p>
<nav aria-label="Datasets"><ul>${data.map((d) => `<li><a href="#${d.id}">${esc(d.name)}</a></li>`).join('')}</ul></nav>
${sections}
<footer><p>The samples hold no names of people, phone numbers, email addresses or street addresses. Prices, ratings and stock change, so treat them as correct for the collection date only.</p><p>Not affiliated with the companies shown, or with Shopify, WooCommerce or any government agency. If you order contact data, you are responsible for using it lawfully.</p><p><a href="../b2b-automation-blueprints/">Free n8n, Make and MCP blueprints</a> · <a href="https://github.com/maorshabat15/maor-datalabs-mcp">MCP server on GitHub</a></p></footer></main><script src="samples.js" defer></script></body></html>
`;
  return { files, latest };
}
export const load = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/samples.json'), 'utf8'));
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, latest } = render(load()); const out = path.join(ROOT, 'site/samples'); fs.rmSync(path.join(out, 'files'), { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'files'), { recursive: true });
  for (const [f, s] of Object.entries(files)) fs.writeFileSync(path.join(out, f), s);
  const map = path.join(ROOT, 'site/sitemap.xml'); const url = (u) => `<url><loc>${u}</loc><lastmod>${latest}</lastmod></url>`;
  fs.writeFileSync(map, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${url('https://maorshabat15.github.io/')}\n${url(PAGE)}\n</urlset>\n`);
  console.log(`${Object.keys(files).length} files`);
}
