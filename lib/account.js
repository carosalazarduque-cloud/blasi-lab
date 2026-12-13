// BLASI — cuenta de clienta (DEMO).
// Simula el inicio de sesión con un código de un solo uso enviado al correo, como las cuentas de
// clientes de Shopify. Sin contraseñas. Todo vive en este navegador (localStorage): sirve para mostrar
// el flujo y la regla «un intento por clienta», pero NO la hace cumplir de verdad (se puede borrar).
// En producción: cuentas de clientes de Shopify + el servidor de BLASI PLAY valida el intento por clienta
// (ver lib/play/commerce.js, FASE B).
const ACCOUNTS = 'blasi.accounts.demo';
const SESSION = 'blasi.session.demo';
const CODE_TTL = 10 * 60 * 1000; // el código vence a los 10 minutos

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };
const changed = () => dispatchEvent(new CustomEvent('blasi:account'));

export const normEmail = (e) => String(e || '').trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normEmail(e));

export function currentAccount() {
  const s = get(SESSION, null);
  if (!s?.email) return null;
  const a = get(ACCOUNTS, {})[s.email];
  return a ? { ...a, email: s.email } : null;
}

let pending = null;
/** Paso 1: «enviar» el código. En la demo se devuelve para mostrarlo en pantalla. */
export function requestCode(email, name) {
  pending = { email: normEmail(email), name: String(name || '').trim().slice(0, 60), code: String(Math.floor(1000 + Math.random() * 9000)), exp: Date.now() + CODE_TTL };
  return pending.code;
}

/** Paso 2: verificar el código. Crea la cuenta si no existía y abre la sesión. */
export function verifyCode(input) {
  if (!pending || Date.now() > pending.exp) return { ok: false, reason: 'expired' };
  if (String(input || '').trim() !== pending.code) return { ok: false, reason: 'wrong' };
  const all = get(ACCOUNTS, {});
  const prev = all[pending.email];
  all[pending.email] = { name: pending.name || prev?.name || '', createdAt: prev?.createdAt || Date.now(), plays: prev?.plays || {} };
  set(ACCOUNTS, all);
  set(SESSION, { email: pending.email, at: Date.now() });
  pending = null;
  changed();
  return { ok: true, account: currentAccount() };
}

export function signOut() {
  try { localStorage.removeItem(SESSION); } catch { /* nada */ }
  changed();
}

/** Intento de BLASI PLAY de la cuenta activa en esta campaña (o null). */
export const playOf = (campaignId) => currentAccount()?.plays?.[campaignId] || null;

export function recordPlay(campaignId, data) {
  const a = currentAccount();
  if (!a) return;
  const all = get(ACCOUNTS, {});
  const acc = all[a.email];
  acc.plays = { ...acc.plays, [campaignId]: { ...(acc.plays?.[campaignId] || {}), ...data } };
  set(ACCOUNTS, all);
}
