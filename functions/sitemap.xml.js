import { SITE, getPosts } from './_shared/core.js';

export async function onRequestGet({ env }) {
  const pages = [['/', '1.0', 'weekly'], ['/services', '0.9', 'monthly'], ['/about', '0.7', 'monthly'], ['/faq', '0.7', 'monthly'], ['/contact', '0.8', 'monthly'], ['/blog', '0.8', 'weekly']];
  const today = new Date().toISOString().slice(0, 10);
  let urls = pages.map(([p, pr, cf]) => `<url><loc>${SITE.base}${p}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`);
  if (env.MEDIA) {
    const posts = (await getPosts(env)).filter(p => p.published);
    urls = urls.concat(posts.map(p => `<url><loc>${SITE.base}/blog/${p.slug}</loc><lastmod>${String(p.updated || p.date).slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`));
  }
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`, {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}
