// Pruzhina Billing — Cloudflare Worker
// Перевіряє підписку Pruzhina Premium у Google Play і підтверджує (acknowledge) нові покупки.
// Секрет SA_JSON — JSON-ключ сервісного акаунта Google з доступом до Play Console (вставляє власник).
const PKG = 'com.pruzhinasport.app';
const SKUS = ['pruzhina_premium_monthly'];
const ORIGINS = ['https://pruzhinasport-max.github.io'];

const cors = (origin) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
});
const json = (data, status, origin) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

const b64url = (buf) => {
  const s = typeof buf === 'string' ? buf : String.fromCharCode(...new Uint8Array(buf));
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const b64urlBytes = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let cachedToken = null; // { value, exp }

async function accessToken(env) {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.value;
  const sa = JSON.parse(env.SA_JSON);
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claim}`));
  const jwt = `${header}.${claim}.${b64urlBytes(sig)}`;
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`,
  });
  if (!r.ok) throw new Error('oauth ' + r.status + ' ' + (await r.text()).slice(0, 80));
  const j = await r.json();
  cachedToken = { value: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cachedToken.value;
}

async function verify(env, token, sku) {
  const at = await accessToken(env);
  const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}/purchases`;
  const r = await fetch(`${base}/subscriptionsv2/tokens/${encodeURIComponent(token)}`, {
    headers: { Authorization: `Bearer ${at}` },
  });
  if (r.status === 404 || r.status === 400 || r.status === 410) return { active: false };
  if (!r.ok) throw new Error('play ' + r.status + ' ' + (await r.text()).slice(0, 80));
  const s = await r.json();
  const item = (s.lineItems || []).find((li) => li.productId === sku);
  const active = !!item && ['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD'].includes(s.subscriptionState);
  // Нову покупку треба підтвердити протягом 3 днів, інакше Google поверне гроші.
  if (item && s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING') {
    await fetch(`${base}/subscriptions/${encodeURIComponent(sku)}/tokens/${encodeURIComponent(token)}:acknowledge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${at}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
  }
  return { active, expiry: item && item.expiryTime ? Date.parse(item.expiryTime) : 0, state: s.subscriptionState };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/') return json({ ok: true, service: 'pruzhina-billing' }, 200, origin);
    if (request.method !== 'POST' || url.pathname !== '/verify') return json({ error: 'not found' }, 404, origin);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
    const token = String(body.token || '');
    const sku = String(body.sku || '');
    if (!token || token.length > 1000 || !SKUS.includes(sku)) return json({ error: 'bad request' }, 400, origin);
    try {
      return json(await verify(env, token, sku), 200, origin);
    } catch (e) {
      return json({ error: 'verify failed', detail: String(e && e.message || e).slice(0, 120) }, 502, origin);
    }
  },
};
