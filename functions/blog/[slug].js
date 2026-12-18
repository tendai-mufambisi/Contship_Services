import { SITE, esc, md, fmtDate, readMins, getPost, getPosts, renderPage } from '../_shared/core.js';

export async function onRequestGet({ request, env, params }) {
  const slug = String(params.slug || '');
  const post = env.MEDIA && /^[a-z0-9-]+$/.test(slug) ? await getPost(env, slug) : null;
  if (!post || post.published === false) {
    return renderPage(request, env, {
      title: 'Article not found | Contship Services', description: 'This article could not be found.', canonical: SITE.base + '/blog',
      head: '<meta name="robots" content="noindex">', status: 404,
      main: `<section class="pb"><img src="/img/desk.jpg" alt=""><div class="wrap"><h1>Article <span>not found</span></h1><p>It may have moved. <a href="/blog" style="color:#22d3c5">See all articles</a></p></div></section>`,
    });
  }
  const url = `${SITE.base}/blog/${post.slug}`;
  const cover = post.cover || '/img/office.jpg';
  const desc = post.excerpt || post.title;
  const others = (await getPosts(env)).filter(p => p.published && p.slug !== post.slug).slice(0, 3);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: desc,
      image: SITE.base + cover, datePublished: post.date, dateModified: post.updated || post.date, mainEntityOfPage: url,
      author: { '@type': 'Organization', name: SITE.name, url: SITE.base },
      publisher: { '@type': 'Organization', name: SITE.name, url: SITE.base },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.base + '/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE.base + '/blog' },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];
  const main = `
<section class="pb post-hero"><img src="${esc(cover)}" alt=""><div class="wrap">
  <nav class="crumbs rv up" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a></nav>
  <h1 class="rv up">${esc(post.title)}</h1>
  <p class="rv up post-meta">${fmtDate(post.date)} · ${readMins(post.body)} min read</p></div></section>
<section class="post-wrap"><div class="wrap post-grid">
  <article class="post">${md(post.body)}</article>
  <aside class="post-side">
    <div class="ps-card"><b>Need a cleaning team?</b><p>Free site visit and a clear quote for offices, buildings and homes in Harare.</p>
    <a class="btn wa nav-wa" href="https://wa.me/263771441590?text=${encodeURIComponent("Hi Contship, I read your article and I'd like a cleaning quote.")}" target="_blank" rel="noopener">Chat on WhatsApp</a>
    <a class="ps-call" href="tel:+263771441590">or call 0771 441 590</a></div>
  </aside>
</div></section>
${others.length ? `<section class="blog-list more"><div class="wrap"><h2>More <em>articles</em></h2><div class="bgrid">${others.map(p => `
<article class="bcard rv up"><a href="/blog/${p.slug}" class="bc-img"><img src="${esc(p.cover || '/img/office.jpg')}" alt="${esc(p.title)}" loading="lazy"></a>
<div class="bc-bd"><span class="bc-meta">${fmtDate(p.date)} · ${p.mins} min read</span><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3><a class="bc-more" href="/blog/${p.slug}">Read article →</a></div></article>`).join('')}</div></div></section>` : ''}`;
  return renderPage(request, env, {
    title: `${post.title} | Contship Services`,
    description: desc.slice(0, 160),
    canonical: url, image: cover,
    head: `<meta property="og:type" content="article"><meta property="article:published_time" content="${esc(post.date)}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    main,
  });
}
