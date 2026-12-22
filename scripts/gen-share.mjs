import fs from 'node:fs';
import path from 'node:path';

const SB = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_KEY;
const SITE = (process.env.SITE_URL || 'https://hilfulfuzul2005.org/').replace(/\/?$/, '/');
const NAME = 'হিলফুল ফুযুল শান্তি সংঘ';
const DIR = { news: 'n', edu: 'edu', local: 'local' };

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

try {
  const res = await fetch(`${SB}/rest/v1/items?kind=in.(news,edu,local)&select=id,kind,data&order=id`, {
    headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
  });
  if (!res.ok) throw new Error('ডাটাবেস থেকে তথ্য আনা যায়নি: ' + res.status);
  const rows = await res.json();
  for (const r of rows) {
    const d = r.data || {};
    const dir = DIR[r.kind];
    const target = `${SITE}#${r.kind}-${r.id}`;
    const self = `${SITE}${dir}/${r.id}/`;
    const title = d.title || NAME;
    const desc = (d.txt || '').replace(/\s+/g, ' ').slice(0, 160) || NAME;
    const img = (Array.isArray(d.photos) && d.photos[0]) || d.img || '';
    const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(NAME)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${img ? `<meta property="og:image" content="${esc(img)}">` : ''}
<meta property="og:url" content="${esc(self)}">
<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body><p><a href="${esc(target)}">${esc(title)}</a></p>
<script>location.replace(${JSON.stringify(target)})</script></body></html>`;
    const folder = path.join(dir, String(r.id));
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'index.html'), html);
  }
  console.log('শেয়ার-পাতা তৈরি হয়েছে:', rows.length);
} catch (e) {
  console.warn('সতর্কতা:', e.message);
}
