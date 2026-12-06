const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
async function ipHash(ip, secret) { const bytes = new TextEncoder().encode(`${secret}:${ip || 'unknown'}`); const digest = await crypto.subtle.digest('SHA-256', bytes); return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
export async function onRequest({ request, env }) {
 if (!env.Spike) return json({ error: 'Review storage is not configured yet.' }, 503);
 if (request.method === 'GET') {
  const { results = [] } = await env.Spike.prepare('SELECT id, name, message, rating, created_at FROM reviews ORDER BY created_at DESC LIMIT 100').all();
  return json({ reviews: results });
 }
 if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, POST' } });
 let body; try { body = await request.json(); } catch { return json({ error: 'Please submit a valid review.' }, 400); }
 const name = String(body.name || '').trim().slice(0, 32) || 'Anonymous';
 const message = String(body.message || '').trim();
 const rating = Number(body.rating);
 if (!message || message.length > 240) return json({ error: 'Your note must be between 1 and 240 characters.' }, 400);
 if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: 'Choose a rating from 1 to 5 stars.' }, 400);
 const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
 const key = await ipHash(ip, env.RATE_LIMIT_SALT || 'spike-review-tree');
 const now = new Date().toISOString();
 const recent = await env.Spike.prepare('SELECT created_at FROM review_rate_limits WHERE ip_hash = ? AND created_at > ? LIMIT 1').bind(key, new Date(Date.now()-10*60*1000).toISOString()).first();
 if (recent) return json({ error: 'Please wait a little before hanging another ornament. Try again in a few minutes.' }, 429);
 await env.Spike.prepare('INSERT INTO reviews (name, message, rating, created_at) VALUES (?, ?, ?, ?)').bind(name, message, rating, now).run();
 await env.Spike.prepare('INSERT INTO review_rate_limits (ip_hash, created_at) VALUES (?, ?)').bind(key, now).run();
 return json({ ok: true }, 201);
}
