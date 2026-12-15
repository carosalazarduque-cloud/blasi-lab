// BLASI × Shopify — Cart API (preparada, DESACTIVADA).
// El carrito de BLASI (su diseño, cajón y página) no cambia: estas funciones solo traducen sus líneas
// a un carrito de Shopify y piden la URL del checkout oficial. Mientras SHOPIFY.realCheckout sea false,
// todas se niegan a correr: no se crea ningún carrito real y no se puede comprar.
// Docs: https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart
import { storefront, ShopifyError } from './client.js';
import { SHOPIFY } from './settings.js';

export class CheckoutDisabledError extends ShopifyError {
  constructor() { super('Las compras reales están desactivadas (SHOPIFY.realCheckout = false).', 'disabled'); }
}
const guard = () => { if (!SHOPIFY.realCheckout) throw new CheckoutDisabledError(); };

const CART_FIELDS = `id checkoutUrl totalQuantity
  discountCodes { code applicable }
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
  lines(first: 100) { nodes { id quantity merchandise { ... on ProductVariant { id title product { handle title } } } } }`;

const done = (r, key) => {
  if (r[key].userErrors?.length) throw new ShopifyError(r[key].userErrors.map((e) => e.message).join('; '), 'cart');
  return r[key].cart;
};

/**
 * Líneas del carrito BLASI → líneas de Shopify. Devuelve también las que no tienen variante en Shopify
 * (para avisar en vez de perderlas en silencio).
 */
export function toCartLines(blasiLines, products) {
  const lines = [], missing = [];
  for (const l of blasiLines) {
    const p = products.find((x) => x.id === l.id);
    const v = p?.tones?.find((t) => t.name === l.tone) || (p?.tones?.length === 1 ? p.tones[0] : null);
    const merchandiseId = v?.variantId || p?.variantId || null;
    if (merchandiseId?.startsWith('gid://shopify/ProductVariant/')) lines.push({ merchandiseId, quantity: l.qty });
    else missing.push(l);
  }
  return { lines, missing };
}

export async function createCart(lines, { discountCodes = [] } = {}) {
  guard();
  const r = await storefront(`mutation($input: CartInput!) { cartCreate(input: $input) { cart { ${CART_FIELDS} } userErrors { field message } } }`,
    { input: { lines, discountCodes: SHOPIFY.realDiscounts ? discountCodes : [] } });
  return done(r, 'cartCreate');
}

export async function addLines(cartId, lines) {
  guard();
  const r = await storefront(`mutation($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });
  return done(r, 'cartLinesAdd');
}

export async function updateLines(cartId, lines) {
  guard();
  const r = await storefront(`mutation($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lines });
  return done(r, 'cartLinesUpdate');
}

export async function removeLines(cartId, lineIds) {
  guard();
  const r = await storefront(`mutation($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, lineIds });
  return done(r, 'cartLinesRemove');
}

/**
 * Códigos de descuento (BLASI PLAY, en el futuro). Los códigos REALES los debe crear un servidor con la
 * Admin API (un uso, una clienta, no acumulable; ver lib/play/commerce.js, FASE B). Hoy: desactivado.
 */
export async function applyDiscountCodes(cartId, codes) {
  guard();
  if (!SHOPIFY.realDiscounts) throw new ShopifyError('Los descuentos reales están desactivados (SHOPIFY.realDiscounts = false).', 'disabled');
  const r = await storefront(`mutation($cartId: ID!, $codes: [String!]) { cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $codes) { cart { ${CART_FIELDS} } userErrors { field message } } }`, { cartId, codes });
  return done(r, 'cartDiscountCodesUpdate');
}

/** Carrito BLASI completo → URL del checkout oficial de Shopify (cuando se autorice). */
export async function checkoutUrlFor(blasiLines, products, opts) {
  guard();
  const { lines, missing } = toCartLines(blasiLines, products);
  if (missing.length) throw new ShopifyError(`${missing.length} producto(s) del carrito no existen en Shopify.`, 'cart');
  return (await createCart(lines, opts)).checkoutUrl;
}
