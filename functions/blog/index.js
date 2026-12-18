import { SITE, esc, fmtDate, getPosts, renderPage } from '../_shared/core.js';

export async function onRequestGet({ request, env }) {
  const posts = env.MEDIA ? (await getPosts(env)).filter(p => p.published) : [];
  const cards = posts.map((p, i) => `
<article class="bcard rv up">
  <a href="/blog/${p.slug}" class="bc-img"><img src="${esc(p.cover || '/img/office.jpg')}" alt="${esc(p.title)}" loading="${i < 3 ? 'eager' : 'lazy'}"></a>
  <div class="bc-bd"><span class="bc-meta">${fmtDate(p.date)} · ${p.mins} min read</span>
  <h2><a href="/blog/${p.slug}">${esc(p.title)}</a></h2><p>${esc(p.excerpt)}</p>
  <a class="bc-more" href="/blog/${p.slug}">Read article <span aria-hidden="true">→</span></a></div>
</article>`).join('');
  const canonical = SITE.base + '/blog';
  const ld = {
    '@context': 'https://schema.org', '@type': 'Blog', name: 'Contship Services Cleaning Blog', url: canonical,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.base },
    blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE.base}/blog/${p.slug}`, datePublished: p.date, dateModified: p.updated })),
  };
  const main = `
<section class="pb"><img src="/img/desk.jpg" alt="" data-slot="pb-blog"><div class="wrap"><span class="eyebrow light rv up">Contship Services</span><h1 class="rv up">Cleaning tips &amp; <span>insights</span></h1><p class="rv up">Practical cleaning advice for offices, buildings and homes in Harare and across Zimbabwe.</p></div></section>
<section class="blog-list"><div class="wrap">
  ${posts.length ? `<div class="bgrid">${cards}</div>` : '<p class="empty">New articles are coming soon.</p>'}
</div></section>`;
  return renderPage(request, env, {
    title: 'Cleaning Tips & Advice Blog | Contship Services Harare',
    description: 'Office, building and home cleaning tips from Contship Services, a trusted cleaning company in Harare, Zimbabwe. Checklists, guides and advice for businesses and homeowners.',
    canonical, image: posts[0]?.cover,
    head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    main,
  });
}
