// BLASI × Shopify — trae productos de Shopify y los traduce al formato de producto de BLASI,
// para que las tarjetas, fichas, filtros y carrito de BLASI los muestren sin cambiar su diseño.
//
// Importante: la Storefront API SOLO devuelve productos ACTIVOS y publicados en el canal Headless.
// Mientras los productos estén en BORRADOR (como pidió Carolina), Shopify no los entrega y LAB sigue
// usando su catálogo local de demostración.
import { storefront } from './client.js';
import { SHOPIFY } from './settings.js';
import { categoryFromText } from '../brand-copy.js';

const PRODUCTS_QUERY = `query BlasiProducts($first: Int!, $after: String) {
  products(first: $first, after: $after, sortKey: TITLE) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title vendor productType tags descriptionHtml availableForSale
      options { name }
      images(first: 20) { nodes { url altText width height } }
      variants(first: 100) { nodes {
        id title sku availableForSale
        price { amount currencyCode }
        selectedOptions { name value }
        image { url altText width height }
      } }
    }
  }
}`;

const norm = (s) => String(s || '').trim().toLowerCase();

/**
 * Traduce un producto de la Storefront API al modelo de BLASI.
 * `local` = catálogo local (si existe): aporta lo que Shopify no tiene por defecto, como el color de la
 * muestra (hex) y la familia de tono, buscando por handle y nombre de tono. Nunca aporta precios.
 */
export function mapProduct(n, local = []) {
  const tags = n.tags || [];
  const loc = local.find((p) => p.handle === n.handle || p.id === n.handle) || null;
  const pricePending = !SHOPIFY.showPrices || tags.includes(SHOPIFY.pendingPriceTag); // sin etiqueta y con precio > 0 → se muestra
  const catTag = tags.find((t) => t.startsWith(SHOPIFY.categoryTagPrefix));
  const category = catTag ? catTag.slice(SHOPIFY.categoryTagPrefix.length) : (loc?.category || categoryFromText(n.productType));
  const variants = n.variants?.nodes || [];
  const single = variants.length === 1 && variants[0].title === 'Default Title';
  // Mientras no haya compras reales ni inventario definido, LAB trata el producto como «disponible en la demo»
  // (Shopify lo da como agotado porque su inventario está en 0 a propósito).
  const demoStock = !SHOPIFY.realCheckout && pricePending;

  const tones = variants.map((v) => {
    const name = single ? 'Única' : (v.selectedOptions?.[0]?.value || v.title);
    const lt = loc?.tones?.find((t) => norm(t.name) === norm(name)) || null;
    const image = v.image ? { url: v.image.url, altText: v.image.altText || `${n.title}, ${name}`, width: v.image.width, height: v.image.height } : (lt?.image || null);
    return {
      name, variantId: v.id, sku: v.sku || null,
      stock: demoStock || v.availableForSale ? 99 : 0, // sin permiso de inventario: solo «disponible / agotado»
      hex: lt?.hex ?? null, family: lt?.family ?? null, image,
      ...(lt?.pendingName ? { pendingName: true } : {}),
    };
  });
  const amounts = variants.map((v) => Number(v.price?.amount)).filter((x) => Number.isFinite(x) && x > 0);

  return {
    id: n.handle, handle: n.handle, shopifyId: n.id, source: 'shopify', tags,
    name: n.title, brand: n.vendor, productType: n.productType, category,
    optionName: single ? null : (n.options?.[0]?.name || 'Tono'),
    price: pricePending || !amounts.length ? null : Math.round(Math.min(...amounts)),
    pricePending, compareAt: null,
    stock: tones.reduce((s, t) => s + t.stock, 0),
    tones, variantId: variants[0]?.id || null,
    images: tones.map((t) => t.image).filter(Boolean).length ? tones.map((t) => t.image).filter(Boolean) : (n.images?.nodes || []),
    descriptionHtml: n.descriptionHtml || '',
    isNew: tags.includes('nuevo') || Boolean(loc?.isNew),
    placeholder: false, lab: false, testPrice: false, testStock: demoStock, ingredients: null, art: null,
  };
}

/** Todos los productos publicados en el canal Headless, ya en formato BLASI. */
export async function getShopifyProducts(local = []) {
  const out = [];
  let after = null;
  for (let page = 0; page < 10; page++) { // tope de 1000 productos
    const d = await storefront(PRODUCTS_QUERY, { first: 100, after });
    out.push(...d.products.nodes.map((n) => mapProduct(n, local)));
    if (!d.products.pageInfo.hasNextPage) break;
    after = d.products.pageInfo.endCursor;
  }
  // Mismo orden que el catálogo BLASI (el del PDF); los productos nuevos de Shopify van al final.
  const pos = (p) => { const i = local.findIndex((l) => l.id === p.id); return i < 0 ? local.length : i; };
  return out.sort((a, b) => pos(a) - pos(b));
}
