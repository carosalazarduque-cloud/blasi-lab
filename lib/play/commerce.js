// BLASI PLAY — adaptador comercial. Separa el juego de los descuentos.
//
// FASE A (hoy): modo demo. Genera códigos claramente simulados ("DEMO-…") sin valor comercial, sin
// credenciales y sin llamar a Shopify. localStorage solo se usa para la experiencia de la demo; NUNCA
// para hacer cumplir descuentos reales.
//
// FASE B (cuando Carolina lo apruebe): un backend propio (p. ej. funciones serverless; GitHub Pages solo
// sirve archivos estáticos) expone POST {CONFIG.play.rewardsEndpoint}. Contrato previsto:
//   petición  { roundId, answers: [{ id, key }], idempotencyKey }
//   respuesta { kind: 'coupon', code, percent, expiresAt }          → cupón emitido (o el ya emitido)
//             { kind: 'none', reason: 'score'|'ended'|'budget'|'limit'|'identity'|'ineligible' }
// El servidor vuelve a validar respuestas, sesión con vencimiento, cliente verificado (un cupón por cliente
// en toda la campaña), campaña, presupuesto (reserva atómica), margen mínimo por SKU y rate limiting, y
// crea el descuento con los mecanismos oficiales de Shopify (una unidad, un uso, no acumulable).
// El token de Admin API vive SOLO en el servidor, en variables de entorno. Nunca en este repositorio.
import { CONFIG } from '../config.js';
import { CAMPAIGN, campaignState, discountFor } from './campaign.js';
import { getProducts } from '../store.js';
import { currentAccount } from '../account.js';

// por cuenta: cada clienta ve su propio código (demo)
const KEY = () => { const a = currentAccount(); return `blasi-play-demo-reward:${CAMPAIGN.id}${a ? `:${a.email}` : ''}`; };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY())); } catch { return null; } };
const inflight = new Map(); // idempotencia en el cliente: doble clic = misma promesa

export const backendConfigured = () => Boolean(CONFIG.play?.rewardsEndpoint);

/**
 * Pide la recompensa de una partida terminada. Siempre resuelve (nunca lanza): ante cualquier error
 * devuelve { kind: 'none' } para que la UI no prometa dinero que no puede entregar.
 */
export function requestReward(round, hitCount) {
  if (inflight.has(round.id)) return inflight.get(round.id);
  const p = (async () => {
    const state = campaignState();
    const percent = discountFor(hitCount, state);
    if (!state.rewards) return { kind: 'none', reason: state.phase === 'ended' ? 'ended' : 'off' };
    if (!percent) return { kind: 'none', reason: 'score' };

    if (state.simulated) {
      const prev = read();
      if (prev) return { ...prev, repeated: true };
      const expiresAt = Math.min(Date.now() + CAMPAIGN.couponHours * 36e5, state.end ?? Infinity);
      const code = `DEMO-BLASI-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${percent}`;
      const reward = { kind: 'coupon', demo: true, code, percent, expiresAt };
      try { localStorage.setItem(KEY(), JSON.stringify(reward)); } catch { /* modo privado: no pasa nada */ }
      return reward;
    }

    if (!backendConfigured()) return { kind: 'none', reason: 'backend' };
    try {
      const res = await fetch(CONFIG.play.rewardsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': round.id },
        credentials: 'include',
        body: JSON.stringify({ roundId: round.id, answers: round.answers.map(({ id, key }) => ({ id, key })), idempotencyKey: round.id }),
      });
      if (!res.ok) return { kind: 'none', reason: 'network' };
      const data = await res.json();
      return data?.kind === 'coupon' && data.code ? data : { kind: 'none', reason: data?.reason || 'unknown' };
    } catch {
      return { kind: 'none', reason: 'network' };
    }
  })();
  inflight.set(round.id, p);
  return p;
}

/** Productos elegibles para la vista "TU PRÓXIMA OBSESIÓN". No inventa productos: filtra el catálogo. */
export async function eligibleProducts() {
  const list = await getProducts().catch(() => []);
  const ids = CAMPAIGN.eligibleProductIds;
  return list.filter((p) => (ids ? ids.includes(p.id) : true) && p.stock !== 0);
}

/** Mide eventos sin datos personales. Se conecta a la analítica cuando exista (dataLayer / listener). */
export function track(name, data = {}) {
  const detail = { event: `blasi_play_${name}`, campaign: CAMPAIGN.id, ...data };
  window.dataLayer?.push?.(detail);
  window.dispatchEvent(new CustomEvent('blasi:play', { detail }));
}

/* ---------- BLASI LAB: canje de códigos DEMO en el checkout simulado ----------
 * Solo acepta el código DEMO-BLASI-XXXX-n que BLASI PLAY emitió EN ESTE NAVEGADOR (localStorage), con el
 * % que corresponde a su nivel (3→2 %, 4→3 %, 5→5 %) y sin vencer. Un solo uso: al confirmar un pedido
 * simulado se marca como usado. Nada de esto tiene valor comercial ni toca Shopify. */
const USED_KEY = `blasi-lab-used-codes:${CAMPAIGN.id}`;
const DEMO_RE = /^DEMO-BLASI-[A-Z0-9]{4}-(\d+)$/;
const usedCodes = () => { try { return JSON.parse(localStorage.getItem(USED_KEY)) || []; } catch { return []; } };

/** → { ok: true, code, percent } | { ok: false, reason: 'format'|'unknown'|'expired'|'used'|'off' } */
export function validateDemoCode(raw) {
  const code = String(raw || '').trim().toUpperCase();
  const m = code.match(DEMO_RE);
  if (!m) return { ok: false, reason: 'format' };
  if (!campaignState().simulated) return { ok: false, reason: 'off' };
  const issued = read();
  if (!issued || issued.code !== code) return { ok: false, reason: 'unknown' };
  if (usedCodes().includes(code)) return { ok: false, reason: 'used' };
  if (issued.expiresAt && Date.now() > issued.expiresAt) return { ok: false, reason: 'expired' };
  const valid = Object.values(CAMPAIGN.tiers).filter(Boolean);
  const percent = Number(m[1]);
  if (percent !== issued.percent || !valid.includes(percent)) return { ok: false, reason: 'unknown' };
  return { ok: true, code, percent };
}

export function markDemoCodeUsed(code) {
  try { localStorage.setItem(USED_KEY, JSON.stringify([...new Set([...usedCodes(), code])])); } catch { /* sin almacenamiento */ }
}

/** El código emitido en este navegador (para sugerirlo en el carrito), o null. */
export const issuedDemoCode = () => {
  const r = read();
  return r && !usedCodes().includes(r.code) && !(r.expiresAt && Date.now() > r.expiresAt) ? r : null;
};
