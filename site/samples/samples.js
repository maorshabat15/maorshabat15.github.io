// Without this file the page shows every table. With it: one dataset at a time, search, and a JSON view.
const sets = [...document.querySelectorAll('[data-set]')]; const links = [...document.querySelectorAll('nav a')];
function open(id) {
  const current = sets.find((s) => s.id === id) ?? sets[0];
  for (const s of sets) s.hidden = s !== current;
  for (const a of links) { if (a.hash === `#${current.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
}
for (const a of links) a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', a.hash); open(a.hash.slice(1)); });
addEventListener('hashchange', () => open(location.hash.slice(1)));

for (const s of sets) {
  const input = s.querySelector('input'); const pre = s.querySelector('pre'); const table = s.querySelector('.scroll'); const count = s.querySelector('.count'); const buttons = [...s.querySelectorAll('[data-view]')];
  const rows = [...s.querySelectorAll('tbody tr')]; const text = rows.map((r) => [...r.cells].map((c) => `${c.textContent} ${c.querySelector('a')?.href ?? ''}`).join(' ').toLowerCase()); let data = null; let view = 'table';
  const draw = async () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean); const hit = text.map((t) => words.every((w) => t.includes(w)));
    rows.forEach((r, i) => { r.hidden = !hit[i]; }); const n = hit.filter(Boolean).length; count.textContent = n ? `${n} of ${rows.length} rows` : 'No rows match. Try another word.';
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.view === view)); table.hidden = view !== 'table'; pre.hidden = view !== 'json';
    if (view !== 'json') return;
    try { data ??= await (await fetch(`files/${s.id}.json`)).json(); pre.textContent = JSON.stringify(data.filter((_, i) => text[i] && words.every((w) => text[i].includes(w))), null, 2); } catch { pre.textContent = 'The JSON did not load. Use the JSON download link below.'; }
  };
  input.addEventListener('input', draw); for (const b of buttons) b.addEventListener('click', () => { view = b.dataset.view; draw(); });
  s.querySelector('[data-tools]').hidden = false; draw();
}
open(location.hash.slice(1));
