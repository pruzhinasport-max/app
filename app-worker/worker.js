// Pruzhina App Gate — Cloudflare Worker
// Відкриває повну версію застосунку Pruzhina Sport лише підписникам каналу (перевірка через бота).
// Налаштування (Settings → Variables and Secrets):
//   BOT_TOKEN  — секрет: токен бота @Pruzhinasportbot (з BotFather → API Token)
//   CHANNELS   — текст: ID каналів через кому, напр. -1001234567890,-1009876543210
//   MARAFON_CHANNEL — текст: ID закритого каналу марафону (пропуск лише на сторінку марафону)
//   OWNER_IDS  — (необов'язково) Telegram ID, яким доступ відкритий завжди, через кому
const APP = 'https://pruzhinasport-max.github.io/app/index.html';
const ORIGIN = 'https://pruzhinasport-max.github.io';

const cors = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });

const enc = new TextEncoder();
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? enc.encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

// Перевірка підпису Telegram Mini App (initData)
async function checkInit(initData, token) {
  const p = new URLSearchParams(initData || '');
  const hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const data = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = await hmac('WebAppData', token);
  if (hex(await hmac(secret, data)) !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get('auth_date') || 0);
  if (age > 7 * 24 * 3600) return null;
  try { return JSON.parse(p.get('user') || 'null'); } catch { return null; }
}

// Особистий пропуск для іконки на iPhone: id користувача + підпис (ключ виводиться з токена бота)
async function passKey(token) { return hmac('pz-pass', token); }
async function makePass(token, id) { return `${id}.${hex(await hmac(await passKey(token), String(id))).slice(0, 40)}`; }
async function checkPass(k, token) {
  const m = /^(\d{1,15})\.([0-9a-f]{40})$/.exec(String(k || ''));
  if (!m) return null;
  if ((await makePass(token, m[1])) !== k) return null;
  return { id: Number(m[1]) };
}

async function isMember(token, chat, uid) {
  const r = await fetch(`https://api.telegram.org/bot${token}/getChatMember?chat_id=${encodeURIComponent(chat)}&user_id=${uid}`);
  const j = await r.json().catch(() => null);
  if (!j || !j.ok) return false;
  const s = j.result.status;
  return s === 'creator' || s === 'administrator' || s === 'member' || (s === 'restricted' && j.result.is_member);
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('Pruzhina Sport', { status: 200 });
    const body = await req.json().catch(() => ({}));
    const user = body.k ? await checkPass(body.k, env.BOT_TOKEN) : await checkInit(body.initData, env.BOT_TOKEN);
    if (!user || !user.id) return json({ ok: false, reason: 'auth' }, 401);

    const owners = String(env.OWNER_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
    let ok = owners.includes(String(user.id));
    // Марафон — окремий канал: доступ до нього не відкриває основний застосунок і навпаки
    if (body.p === 'marafon') {
      const ch = String(env.MARAFON_CHANNEL || '').trim();
      if (!ok && ch) ok = await isMember(env.BOT_TOKEN, ch, user.id);
      if (!ok) return json({ ok: false, reason: 'member' }, 403);
      return json({ ok: true, pass: await makePass(env.BOT_TOKEN, user.id) });
    }
    if (!ok) {
      const chats = String(env.CHANNELS || '').split(',').map((s) => s.trim()).filter(Boolean);
      for (const c of chats) { if (await isMember(env.BOT_TOKEN, c, user.id)) { ok = true; break; } }
    }
    if (!ok) return json({ ok: false, reason: 'member' }, 403);

    const r = await fetch(APP, { cf: { cacheTtl: 60 } });
    if (!r.ok) return json({ ok: false, reason: 'app' }, 502);
    return json({ ok: true, html: await r.text(), pass: await makePass(env.BOT_TOKEN, user.id) });
  },
};
