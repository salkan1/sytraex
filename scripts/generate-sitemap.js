// Sytraex sitemap.xml otomatik üretim scripti.
// GitHub Actions üzerinden çalışır (bkz. .github/workflows/sitemap.yml).
// Supabase REST API'den (aynı publishable/anon anahtar, js/config.js ile aynı -
// herkese açık okuma amaçlı, güvenlik RLS ile sağlanıyor) yayındaki gönderileri
// ve profilleri çeker, statik sayfalarla birlikte sitemap.xml'i yeniden yazar.

const fs = require('node:fs');

const SUPABASE_URL = 'https://lwedkrigshorwkxesjcw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_9re7jDRcWepctzynNWy2wA_KAIPbDS3';
const SITE = 'https://www.sytraex.com';

const STATIC_PAGES = [
  { loc: `${SITE}/`, priority: '1.0' },
  { loc: `${SITE}/search-results.html`, priority: '0.8' },
  { loc: `${SITE}/whitepaper.html`, priority: '0.5' },
  { loc: `${SITE}/privacy.html`, priority: '0.3' },
  { loc: `${SITE}/terms.html`, priority: '0.3' },
  { loc: `${SITE}/install.html`, priority: '0.4' },
  { loc: `${SITE}/about.html`, priority: '0.4' },
  { loc: `${SITE}/contact.html`, priority: '0.4' },
  { loc: `${SITE}/kvkk.html`, priority: '0.3' },
  { loc: `${SITE}/cookies.html`, priority: '0.3' },
  { loc: `${SITE}/mesafeli-sozlesme.html`, priority: '0.3' },
  { loc: `${SITE}/iptal-iade.html`, priority: '0.3' },
  { loc: `${SITE}/ilan-kurallari.html`, priority: '0.4' },
  { loc: `${SITE}/icerik-bildir.html`, priority: '0.3' },
  { loc: `${SITE}/sirket-bilgileri.html`, priority: '0.3' }
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function fetchAll(table, select) {
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${select}&order=created_at.desc&limit=5000`;
  const res = await fetch(url, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } });
  if (!res.ok) throw new Error(`${table} fetch failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function main() {
  const posts = await fetchAll('posts_feed', 'id,created_at');
  const profiles = await fetchAll('profiles', 'username,created_at');

  const urls = [
    ...STATIC_PAGES.map(p => `  <url><loc>${esc(p.loc)}</loc><priority>${p.priority}</priority></url>`),
    ...posts.map(p => `  <url><loc>${esc(SITE)}/post-detail.html?id=${esc(p.id)}</loc><lastmod>${new Date(p.created_at).toISOString().slice(0, 10)}</lastmod><priority>0.9</priority></url>`),
    ...profiles
      .filter(p => p.username)
      .map(p => `  <url><loc>${esc(SITE)}/public-profile.html?u=${esc(encodeURIComponent(p.username))}</loc><priority>0.4</priority></url>`)
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  fs.writeFileSync('sitemap.xml', xml);
  console.log(`sitemap.xml yazıldı: ${posts.length} gönderi, ${profiles.length} profil, toplam ${urls.length} URL.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
