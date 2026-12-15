// BLASI × Shopify — cliente mínimo de la Storefront API (GraphQL).
// Docs: https://shopify.dev/docs/api/storefront
import { SHOPIFY, isConnected } from './settings.js';

export class ShopifyError extends Error {
  constructor(message, kind = 'api') { super(message); this.name = 'ShopifyError'; this.kind = kind; }
}

/** Ejecuta una consulta. Corta a los 10 s. Nunca imprime el token. */
export async function storefront(query, variables = {}) {
  if (!isConnected()) throw new ShopifyError('Shopify no está conectado (falta dominio .myshopify.com o token público).', 'config');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  let res;
  try {
    res = await fetch(`https://${SHOPIFY.domain}/api/${SHOPIFY.apiVersion}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': SHOPIFY.token },
      body: JSON.stringify({ query, variables }),
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new ShopifyError(e.name === 'AbortError' ? 'Shopify tardó demasiado en responder.' : 'No se pudo conectar con Shopify.', 'network');
  } finally { clearTimeout(timer); }
  if (res.status === 401 || res.status === 403) throw new ShopifyError('Shopify rechazó el token público (revisa el token y sus permisos).', 'auth');
  if (!res.ok) throw new ShopifyError(`Shopify respondió ${res.status}.`, 'http');
  const json = await res.json();
  if (json.errors?.length) throw new ShopifyError(json.errors.map((e) => e.message).join('; '), 'graphql');
  return json.data;
}

/** Datos básicos de la tienda: sirve para probar la conexión. */
export async function shopInfo() {
  const d = await storefront('query { shop { name primaryDomain { url } paymentSettings { currencyCode } } }');
  return d.shop;
}
