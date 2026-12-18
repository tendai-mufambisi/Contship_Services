// Shared helpers for the Contship admin, blog and API (Cloudflare Pages Functions + R2).
// Bindings needed on the Pages project: R2 bucket bound as MEDIA.

export const SITE = {
  name: 'Contship Services (Pvt) Ltd',
  short: 'Contship Services',
  base: 'https://contship.digitsdigital.co.zw',
  phone: '+263771441590',
  phone2: '+263772802141',
  email: 'info@contshipservicespl.co.zw',
};

// Default admin password is "@Contship2026" (stored only as a PBKDF2 hash). Change it in the dashboard.
const DEFAULT_AUTH = { salt: '5uBE5n2S7ko1MgbnIiKYOw==', hash: 'YyD0HVQI+NKacU+lA5z6BZiC4skkCSOzJTXVlHlyNjs=', iter: 100000 };
const COOKIE = 'cs_admin';
const enc = new TextEncoder();

/* ---------- R2 JSON helpers ---------- */
export async function getJSON(env, key, fallback = null) {
  const o = await env.MEDIA.get(key);
  if (!o) return fallback;
  try { return await o.json(); } catch { return fallback; }
}
export const putJSON = (env, key, v) => env.MEDIA.put(key, JSON.stringify(v), { httpMetadata: { contentType: 'application/json' } });

/* ---------- crypto ---------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const b64u = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function pbkdf2(password, saltB64, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(saltB64), iterations: iter }, key, 256);
  return b64(bits);
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
const randomHex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');

async function getAuth(env) {
  let a = await getJSON(env, 'site/auth.json');
  if (!a) { a = { ...DEFAULT_AUTH, secret: randomHex(32) }; await putJSON(env, 'site/auth.json', a); }
  if (!a.secret) { a.secret = randomHex(32); await putJSON(env, 'site/auth.json', a); }
  return a;
}
export async function checkPassword(env, pw) {
  const a = await getAuth(env);
  return safeEq(await pbkdf2(String(pw || ''), a.salt, a.iter || 100000), a.hash);
}
export async function setPassword(env, pw) {
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await pbkdf2(pw, salt, 100000);
  await putJSON(env, 'site/auth.json', { salt, hash, iter: 100000, secret: randomHex(32) }); // new secret logs out old sessions
}
export async function makeSessionCookie(env, maxAge = 604800) {
  const a = await getAuth(env);
  const payload = b64u(JSON.stringify({ exp: Date.now() + maxAge * 1000 }));
  const sig = await hmac(a.secret, payload);
  return `${COOKIE}=${payload}.${b64u(sig)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export async function isAuthed(request, env) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig) return false;
  const a = await getAuth(env);
  if (!safeEq(b64u(await hmac(a.secret, payload)), sig)) return false;
  try { return JSON.parse(unb64u(payload)).exp > Date.now(); } catch { return false; }
}

/* ---------- responses ---------- */
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

/* ---------- text helpers ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);

function inline(t) {
  return t
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (m, txt, url) => {
      const ext = /^https?:/.test(url) && !url.startsWith(SITE.base);
      return `<a href="${url}"${ext ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
    });
}
// Tiny, safe Markdown: ## h2, ### h3, - lists, 1. lists, > quotes, **bold**, *italic*, [links](url)
export function md(src) {
  const blocks = esc(String(src || '').replace(/\r/g, '')).split(/\n{2,}/);
  return blocks.map(b => {
    const lines = b.split('\n').filter(l => l.trim());
    if (!lines.length) return '';
    if (/^###\s/.test(lines[0])) return `<h3>${inline(lines[0].replace(/^###\s+/, ''))}</h3>` + (lines.length > 1 ? `<p>${inline(lines.slice(1).join(' '))}</p>` : '');
    if (/^##\s/.test(lines[0])) return `<h2>${inline(lines[0].replace(/^##\s+/, ''))}</h2>` + (lines.length > 1 ? `<p>${inline(lines.slice(1).join(' '))}</p>` : '');
    if (lines.every(l => /^[-*]\s/.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
    if (lines.every(l => /^\d+[.)]\s/.test(l))) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
    if (lines.every(l => /^&gt;\s?/.test(l))) return `<blockquote>${inline(lines.map(l => l.replace(/^&gt;\s?/, '')).join(' '))}</blockquote>`;
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n');
}
export const plain = s => String(s || '').replace(/[#*>\[\]]|\(([^)]+)\)/g, '').replace(/\s+/g, ' ').trim();
export const readMins = s => Math.max(1, Math.round(plain(s).split(' ').length / 200));
export const fmtDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Harare' });

/* ---------- blog storage ---------- */
import { SEED_POSTS } from './seed.js';

export async function getPosts(env) {
  let idx = await getJSON(env, 'blog/index.json');
  if (!idx) {
    idx = [];
    for (const p of SEED_POSTS) { await putJSON(env, `blog/posts/${p.slug}.json`, p); idx.push(meta(p)); }
    await putJSON(env, 'blog/index.json', idx);
  }
  return idx.sort((a, b) => new Date(b.date) - new Date(a.date));
}
export const meta = p => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, cover: p.cover || '', date: p.date, updated: p.updated || p.date, published: p.published !== false, mins: readMins(p.body) });
export async function getPost(env, slug) {
  await getPosts(env); // seeds on first run
  return getJSON(env, `blog/posts/${slug}.json`);
}
export async function savePost(env, p, oldSlug) {
  const idx = await getPosts(env);
  await putJSON(env, `blog/posts/${p.slug}.json`, p);
  if (oldSlug && oldSlug !== p.slug) await env.MEDIA.delete(`blog/posts/${oldSlug}.json`);
  const rest = idx.filter(x => x.slug !== p.slug && x.slug !== oldSlug);
  rest.push(meta(p));
  await putJSON(env, 'blog/index.json', rest);
}
export async function deletePost(env, slug) {
  const idx = await getPosts(env);
  await env.MEDIA.delete(`blog/posts/${slug}.json`);
  await putJSON(env, 'blog/index.json', idx.filter(x => x.slug !== slug));
}

/* ---------- page rendering with the site template ---------- */
export async function renderPage(request, env, { title, description, canonical, image, head = '', main, status = 200 }) {
  const tplRes = await env.ASSETS.fetch(new URL('/blog-template', request.url));
  let html = await tplRes.text();
  const img = image ? (image.startsWith('http') ? image : SITE.base + image) : SITE.base + '/img/office.jpg';
  const headHtml = `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:site_name" content="${SITE.short}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
${head}`;
  html = html.replace('<!--HEAD-->', headHtml).replace('<!--MAIN-->', main);
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
