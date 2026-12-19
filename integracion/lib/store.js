// BLASI — capa de datos de la tienda.
// Si Shopify está conectado (lib/config.js), lee los productos ACTIVOS del canal Headless con lib/shopify/products.js;
// si Shopify falla o todavía no hay productos activos (hoy todos están en borrador), usa el catálogo local.
// Precios, checkout real y descuentos reales siguen bloqueados en lib/shopify/settings.js.
import { CONFIG, isShopifyConfigured } from './config.js';
import { PRODUCTS, CATEGORIES, BRANDS, TONE_FAMILIES } from './catalog.js';
import { SHOPIFY, isConnected } from './shopify/settings.js';
import { getShopifyProducts } from './shopify/products.js';
import { createCart, toCartLines } from './shopify/cart.js';

export { CATEGORIES, TONE_FAMILIES };

async function storefront(query, variables = {}) {
  const { domain, storefrontToken, apiVersion } = CONFIG.shopify;
  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': storefrontToken },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Storefront API ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

let cache = null;
export let productSource = 'local'; // 'shopify' | 'local' — lo muestra estado-shopify.html
export function getProducts() {
  cache ||= (async () => {
    if (isConnected()) {
      try {
        const list = await getShopifyProducts(PRODUCTS);
        if (list.length) {
          // LAB: los productos activos de Shopify reemplazan su versión DEMO; el resto del DEMO se queda.
          productSource = 'shopify';
          const byId = new Map(list.map((p) => [p.id, p]));
          return [...PRODUCTS.map((p) => byId.get(p.id) || p), ...list.filter((p) => !PRODUCTS.some((l) => l.id === p.id))];
        }
      } catch { /* si Shopify falla, la página sigue con el catálogo local */ }
    }
    return PRODUCTS;
  })();
  return cache;
}

export async function getProduct(id) {
  return (await getProducts()).find((p) => p.id === id) || null;
}

export async function getBrands() {
  const list = await getProducts();
  return productSource === 'shopify' ? [...new Set(list.map((p) => p.brand))].sort() : BRANDS;
}

const CART_CREATE = `mutation CartCreate($lines: [CartLineInput!]) {
  cartCreate(input: { lines: $lines }) { cart { checkoutUrl } userErrors { message } }
}`;

/** Devuelve la URL de checkout de Shopify, o null si la tienda no está configurada o las compras reales están bloqueadas. */
export async function createCheckout(lines) {
  if (!isShopifyConfigured() || !SHOPIFY.realCheckout) return null;
  const { lines: shopifyLines, missing } = toCartLines(lines, await getProducts());
  if (missing.length || !shopifyLines.length) return null;
  const cart = await createCart(shopifyLines);
  return cart?.checkoutUrl || null;
}
