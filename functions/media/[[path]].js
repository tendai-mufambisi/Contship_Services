export async function onRequestGet({ params, env }) {
  const key = (params.path || []).join('/');
  if (!env.MEDIA || !/^u\/[\w.-]+$/.test(key)) return new Response('Not found', { status: 404 });
  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  return new Response(obj.body, {
    headers: {
      'content-type': obj.httpMetadata?.contentType || 'image/jpeg',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
}
