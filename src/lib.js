// Outils communs : échappement, signatures HMAC, cookies, réponses.
export const ILES = ['Tahiti', 'Moorea', 'Bora Bora', 'Raiatea', 'Tahaa', 'Huahine', 'Maupiti', 'Rangiroa', 'Fakarava', 'Tikehau', 'Nuku Hiva', 'Hiva Oa', 'Ua Pou', 'Rurutu', 'Tubuai', 'Rimatara', 'Raivavae', 'Rapa', 'Mangareva', 'Autre île', 'Hors Polynésie'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => crypto.randomUUID().replace(/-/g, '');
export const nowIso = () => new Date().toISOString();
export const clean = (v, max) => String(v ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const key = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

// Jeton signé : base64url(JSON).signature
export async function sign(obj, secret) {
  const body = b64u(enc.encode(JSON.stringify(obj)));
  const sig = b64u(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(body)));
  return `${body}.${sig}`;
}
export async function verify(token, secret) {
  if (!token || !secret) return null;
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(secret), fromB64u(sig), enc.encode(body));
    if (!ok) return null;
    const obj = JSON.parse(new TextDecoder().decode(fromB64u(body)));
    if (obj.exp && Date.now() > obj.exp) return null;
    return obj;
  } catch { return null; }
}

export const getCookie = (req, name) => {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
};
export const setCookie = (name, value, maxAge, secure = true) =>
  `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;

export const html = (body, status = 200, headers = {}) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin', ...headers } });
export const redirect = (to, headers = {}) => new Response(null, { status: 303, headers: { location: to, ...headers } });
export const withMsg = (to, type, msg) => `${to}${to.includes('?') ? '&' : '?'}${type}=${encodeURIComponent(msg)}`;

export function depuis(iso, lang = 'fr') {
  const s = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 1000));
  const en = lang === 'en';
  if (s < 60) return en ? 'just now' : 'à l’instant';
  if (s < 3600) return en ? `${Math.round(s / 60)} min ago` : `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return en ? `${Math.round(s / 3600)} h ago` : `il y a ${Math.round(s / 3600)} h`;
  const j = Math.round(s / 86400);
  return j < 30 ? (en ? `${j} d ago` : `il y a ${j} j`) : new Date(iso).toLocaleDateString(en ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}
