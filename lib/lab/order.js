// BLASI LAB — estado del checkout SIMULADO (carrito → descuento → contacto/envío → pago de mentiras → pedido ficticio).
// ⚠️ Nada aquí cobra, guarda datos financieros ni llama a una pasarela real. Todo vive en este navegador.
import { getProducts } from '../store.js';
import { cart } from '../../components/commerce/cart.js';
import { validateDemoCode, markDemoCodeUsed } from '../play/commerce.js';
import { variantOf, imageFor } from '../catalog.js';

const DISC = 'blasi.lab.discount';
const CUSTOMER = 'blasi.lab.customer';
const ORDERS = 'blasi.lab.orders';
const get = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };
const set = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

/* ---- Código BLASI PLAY ---- */
export function applyCode(raw) {
  const res = validateDemoCode(raw);
  if (res.ok) set(localStorage, DISC, { code: res.code, percent: res.percent });
  return res;
}
export function currentDiscount() {
  const d = get(localStorage, DISC);
  if (!d) return null;
  const again = validateDemoCode(d.code); // revalida (puede haber vencido o usarse en otra pestaña)
  if (!again.ok) { set(localStorage, DISC, null); return null; }
  return d;
}
export const removeDiscount = () => set(localStorage, DISC, null);

export const CODE_ERRORS = {
  format: 'Ese código no tiene forma de código BLASI PLAY (DEMO-BLASI-XXXX-n).',
  unknown: 'Ese código no lo emitió BLASI PLAY en este navegador. Juega y gana el tuyo.',
  expired: 'Ese código ya venció. Como sus promesas.',
  used: 'Ese código ya se usó en un pedido de prueba.',
  off: 'Los códigos de BLASI PLAY no están activos ahora.',
};

/* ---- Totales ---- */
export async function summary() {
  const products = await getProducts();
  const lines = cart.items().map((l) => {
    const p = products.find((x) => x.id === l.id);
    if (!p) return null;
    const v = variantOf(p, l.tone);
    return { ...l, product: p, variant: v, image: imageFor(p, l.tone), unit: typeof p.price === 'number' ? p.price : null, total: typeof p.price === 'number' ? p.price * l.qty : null };
  }).filter(Boolean);
  const priced = lines.every((l) => l.total !== null); // precios pendientes: nada de sumas en $0
  const subtotal = priced ? lines.reduce((s, l) => s + l.total, 0) : null;
  const disc = lines.length ? currentDiscount() : null;
  const discount = disc && priced ? Math.round((subtotal * disc.percent) / 100) : disc ? null : 0;
  return { lines, priced, subtotal, disc, discount, shipping: null, total: priced ? subtotal - (discount || 0) : null };
}

/* ---- Datos de contacto y envío (solo en esta pestaña) ---- */
export const saveCustomer = (c) => set(sessionStorage, CUSTOMER, c);
export const loadCustomer = () => get(sessionStorage, CUSTOMER);

/* ---- Pedido ficticio ---- */
const orderNo = () => `LAB-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

/** status: 'approved' | 'pending' | 'rejected'. Solo approved/pending crean pedido; approved vacía el carrito. */
export async function placeOrder(method, status) {
  const s = await summary();
  if (status === 'rejected') return { status, number: null, summary: s };
  const order = {
    number: orderNo(), status, method, createdAt: new Date().toISOString(), demo: true,
    customer: loadCustomer(),
    lines: s.lines.map((l) => ({ id: l.id, name: l.product.name, brand: l.product.brand, tone: l.tone, sku: l.variant?.sku || null, qty: l.qty, unit: l.unit, total: l.total, image: l.image?.url || null })),
    subtotal: s.subtotal, discountCode: s.disc?.code || null, discountPercent: s.disc?.percent || 0, discount: s.discount, total: s.total,
  };
  const all = get(localStorage, ORDERS) || [];
  set(localStorage, ORDERS, [order, ...all].slice(0, 20));
  if (status === 'approved') finalize(order);
  return { status, number: order.number, order };
}

/** Pedido pendiente que luego se aprueba (simulación de PSE/Nequi/Daviplata que confirma después). */
export function confirmPending(number) {
  const all = get(localStorage, ORDERS) || [];
  const o = all.find((x) => x.number === number);
  if (!o) return null;
  o.status = 'approved'; o.confirmedAt = new Date().toISOString();
  set(localStorage, ORDERS, all);
  finalize(o);
  return o;
}

function finalize(order) {
  if (order.discountCode) markDemoCodeUsed(order.discountCode);
  removeDiscount();
  cart.clear();
}

export const getOrder = (number) => (get(localStorage, ORDERS) || []).find((o) => o.number === number) || null;
