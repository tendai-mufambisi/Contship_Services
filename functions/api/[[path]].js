import { json, getJSON, putJSON, checkPassword, setPassword, makeSessionCookie, clearCookie, isAuthed,
  getPosts, getPost, savePost, deletePost, meta, slugify } from '../_shared/core.js';

const SLOT_RE = /^[a-z0-9-]{2,40}$/;
const MAX_IMG = 6 * 1024 * 1024;
const IMG_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  if (!env.MEDIA) return json({ error: 'Storage is not connected yet.' }, 503);
  const path = '/' + (params.path || []).join('/');
  const method = request.method;
  try {
    // ---------- public ----------
    if (path === '/content' && method === 'GET') {
      const [media, faq, posts] = await Promise.all([getJSON(env, 'site/media.json', {}), getJSON(env, 'site/faq.json'), getPosts(env)]);
      const m = {}; for (const [k, v] of Object.entries(media)) m[k] = '/media/' + v;
      return json({ media: m, faq, posts: posts.filter(p => p.published).slice(0, 3) }, 200, { 'cache-control': 'public, max-age=30' });
    }
    if (path === '/login' && method === 'POST') {
      const { password } = await request.json().catch(() => ({}));
      if (!(await checkPassword(env, password))) { await new Promise(r => setTimeout(r, 700)); return json({ error: 'Wrong password' }, 401); }
      return json({ ok: true }, 200, { 'set-cookie': await makeSessionCookie(env) });
    }
    if (path === '/logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': clearCookie() });

    // ---------- admin only ----------
    if (!(await isAuthed(request, env))) return json({ error: 'Please log in' }, 401);
    if (method !== 'GET' && request.headers.get('x-cs') !== '1') return json({ error: 'Bad request' }, 400);

    if (path === '/me') return json({ ok: true });

    if (path === '/admin/state' && method === 'GET') {
      const [media, faq, posts] = await Promise.all([getJSON(env, 'site/media.json', {}), getJSON(env, 'site/faq.json'), getPosts(env)]);
      const m = {}; for (const [k, v] of Object.entries(media)) m[k] = '/media/' + v;
      return json({ media: m, faq, posts });
    }

    // upload image: body = raw image bytes, ?slot=hero1
    if (path === '/upload' && method === 'POST') {
      const slot = new URL(request.url).searchParams.get('slot') || '';
      if (!SLOT_RE.test(slot)) return json({ error: 'Bad slot' }, 400);
      const type = (request.headers.get('content-type') || '').split(';')[0];
      if (!IMG_TYPES[type]) return json({ error: 'Please upload a JPG, PNG or WebP image' }, 415);
      const buf = await request.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > MAX_IMG) return json({ error: 'Image is too large (max 6 MB)' }, 413);
      const key = `u/${slot}-${Date.now().toString(36)}.${IMG_TYPES[type]}`;
      await env.MEDIA.put(key, buf, { httpMetadata: { contentType: type } });
      if (slot.startsWith('post-')) return json({ ok: true, url: '/media/' + key }); // blog covers are saved with the post
      const media = await getJSON(env, 'site/media.json', {});
      if (media[slot]) await env.MEDIA.delete(media[slot]);
      media[slot] = key; await putJSON(env, 'site/media.json', media);
      return json({ ok: true, url: '/media/' + key });
    }
    if (path === '/reset' && method === 'POST') {
      const { slot } = await request.json();
      if (!SLOT_RE.test(slot || '')) return json({ error: 'Bad slot' }, 400);
      const media = await getJSON(env, 'site/media.json', {});
      if (media[slot]) { await env.MEDIA.delete(media[slot]); delete media[slot]; await putJSON(env, 'site/media.json', media); }
      return json({ ok: true });
    }

    if (path === '/faq' && method === 'PUT') {
      const list = await request.json();
      if (!Array.isArray(list) || list.length > 60) return json({ error: 'Bad FAQ list' }, 400);
      const clean = list.map(x => [String(x[0] || '').trim().slice(0, 200), String(x[1] || '').trim().slice(0, 1500)]).filter(x => x[0] && x[1]);
      await putJSON(env, 'site/faq.json', clean);
      return json({ ok: true, faq: clean });
    }

    if (path === '/password' && method === 'POST') {
      const { current, next } = await request.json();
      if (!(await checkPassword(env, current))) return json({ error: 'Current password is wrong' }, 403);
      if (!next || String(next).length < 8) return json({ error: 'New password must be at least 8 characters' }, 400);
      await setPassword(env, String(next));
      return json({ ok: true }, 200, { 'set-cookie': await makeSessionCookie(env) });
    }

    // blog
    const pm = path.match(/^\/posts\/([a-z0-9-]+)$/);
    if (path === '/posts' && method === 'GET') return json({ posts: await getPosts(env) });
    if (pm && method === 'GET') { const p = await getPost(env, pm[1]); return p ? json({ post: p }) : json({ error: 'Not found' }, 404); }
    if (path === '/posts' && method === 'POST' || pm && method === 'PUT') {
      const b = await request.json();
      const title = String(b.title || '').trim().slice(0, 160);
      const body = String(b.body || '').slice(0, 60000);
      if (!title || !body.trim()) return json({ error: 'Title and article text are required' }, 400);
      let slug = slugify(b.slug || title) || 'article';
      const oldSlug = pm ? pm[1] : null;
      const idx = await getPosts(env);
      if (idx.some(x => x.slug === slug && x.slug !== oldSlug)) slug = slug + '-' + Date.now().toString(36).slice(-4);
      const prev = oldSlug ? await getPost(env, oldSlug) : null;
      const now = new Date().toISOString();
      const post = {
        slug, title, body,
        excerpt: String(b.excerpt || '').trim().slice(0, 300),
        cover: /^\/(media|img)\/[\w./-]+$/.test(b.cover || '') ? b.cover : '',
        published: b.published !== false,
        date: prev?.date || now,
        updated: now,
      };
      await savePost(env, post, oldSlug);
      return json({ ok: true, post: meta(post) });
    }
    if (pm && method === 'DELETE') { await deletePost(env, pm[1]); return json({ ok: true }); }

    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: 'Server error', detail: String(e && e.message || e) }, 500);
  }
}
