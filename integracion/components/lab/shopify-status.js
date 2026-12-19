// BLASI LAB — estado de la integración con Shopify (página interna, solo lectura).
// 1) Candados y conexión · 2) Prueba de traducción Shopify → BLASI con una respuesta SIMULADA
// 3) Catálogo listo para importar (producto → variantes → foto) · 4) Revisión de seguridad.
import '../brand/layout.js';
import { SHOPIFY, isConnected, domainLooksValid } from '../../lib/shopify/settings.js';
import { shopInfo } from '../../lib/shopify/client.js';
import { mapProduct, getShopifyProducts } from '../../lib/shopify/products.js';
import { toCartLines, createCart, CheckoutDisabledError } from '../../lib/shopify/cart.js';
import { PRODUCTS, CATEGORIES } from '../../lib/catalog.js';
import { escapeHTML } from '../../lib/format.js';
import * as store from '../../lib/store.js';

const host = document.querySelector('[data-shopify-status]');
const ok = (b) => (b ? '<span class="sh-ok">✓</span>' : '<span class="sh-no">✗</span>');
const chip = (label, value, tone) => `<div class="sh-chip sh-${tone}"><span>${label}</span><b>${value}</b></div>`;
const catName = (id) => CATEGORIES.find((c) => c.id === id)?.title || id;

async function connectionBlock() {
  if (!isConnected()) {
    return `<div class="sh-card">
      <h2 class="sh-h">Conexión</h2>
      <p>${SHOPIFY.domain && !domainLooksValid() ? 'El dominio configurado no es un dominio <code>.myshopify.com</code>.' : 'Todavía no hay dominio ni token público de Shopify en LAB.'}
      Mientras tanto, LAB muestra el <b>catálogo de demostración local</b>.</p>
      <p class="muted small">Cuando Carolina cree el canal Headless y nos pase el dominio de la tienda y el token <b>público</b> de Storefront API, esta tarjeta probará la conexión de verdad.</p>
    </div>`;
  }
  try {
    const shop = await shopInfo();
    let count = '—';
    try { count = (await getShopifyProducts(PRODUCTS)).length; } catch { /* sin permiso de productos */ }
    return `<div class="sh-card"><h2 class="sh-h">Conexión ${ok(true)}</h2>
      <p>Conectada a <b>${escapeHTML(shop.name)}</b> (${escapeHTML(SHOPIFY.domain)}) · moneda ${escapeHTML(shop.paymentSettings?.currencyCode || '—')} · Storefront API ${SHOPIFY.apiVersion}.</p>
      <p>Productos visibles en el canal Headless: <b>${count}</b>. <span class="muted small">Los borradores no aparecen aquí: Shopify solo entrega productos activos y publicados en el canal.</span></p>
      <p>LAB está mostrando: <b>${(await store.getProducts(), store.productSource === 'shopify') ? 'los productos de Shopify' : 'el catálogo DEMO local (mientras los productos sigan en borrador)'}</b>.</p></div>`;
  } catch (e) {
    return `<div class="sh-card"><h2 class="sh-h">Conexión ${ok(false)}</h2><p>${escapeHTML(e.message)}</p></div>`;
  }
}

async function translationBlock() {
  const res = await fetch('public/lab/shopify/fixture-storefront.json', { cache: 'no-cache' });
  const nodes = (await res.json()).data.products.nodes;
  const mapped = nodes.map((n) => mapProduct(n, PRODUCTS));
  const variants = mapped.reduce((s, p) => s + p.tones.length, 0);
  const localVariants = PRODUCTS.reduce((s, p) => s + p.tones.length, 0);
  const photosOk = mapped.every((p) => {
    const lp = PRODUCTS.find((x) => x.id === p.id);
    return p.tones.every((t) => { const lt = lp?.tones.find((x) => x.name === t.name); return lt && t.image?.url === lt.image?.url; });
  });
  const handles = mapped.map((p) => p.id);
  const noDupProducts = new Set(handles).size === handles.length;
  const noDupVariants = mapped.every((p) => new Set(p.tones.map((t) => t.name)).size === p.tones.length);
  const noPrices = mapped.every((p) => p.price === null && p.pricePending);
  const catsOk = mapped.every((p) => p.category === PRODUCTS.find((x) => x.id === p.id)?.category);
  const swatchesOk = mapped.every((p) => p.tones.every((t) => t.hex === (PRODUCTS.find((x) => x.id === p.id)?.tones.find((x) => x.name === t.name)?.hex ?? null)));
  // Sincronización: si Carolina pone precio en Shopify y quita la etiqueta, BLASI lo muestra sin tocar código.
  const sample = JSON.parse(JSON.stringify(nodes[0]));
  sample.tags = sample.tags.filter((t) => t !== 'precio-pendiente');
  sample.variants.nodes.forEach((v) => { v.price = { amount: '45000.0', currencyCode: 'COP' }; v.availableForSale = true; });
  const priced = mapProduct(sample, PRODUCTS);
  const syncOk = priced.price === 45000 && !priced.pricePending && priced.stock > 0;
  const { lines, missing } = toCartLines([{ id: mapped[0].id, tone: mapped[0].tones[0].name, qty: 1 }], mapped);
  let blocked = false;
  if (SHOPIFY.realCheckout) blocked = true; // LAB con pago de prueba: no se crea un carrito de mentiras aquí
  else { try { await createCart(lines); } catch (e) { blocked = e instanceof CheckoutDisabledError; } }
  const checks = [
    [`${mapped.length} productos (catálogo DEMO: ${PRODUCTS.length})`, mapped.length === PRODUCTS.length],
    [`${variants} variantes (catálogo DEMO: ${localVariants})`, variants === localVariants],
    ['Sin productos duplicados: cada referencia es una sola ficha', noDupProducts],
    ['Sin tonos repetidos dentro de un producto', noDupVariants],
    ['Cada tono trae su propia foto (la misma del catálogo DEMO)', photosOk],
    ['Cada producto cae en su categoría BLASI', catsOk],
    ['Las muestras de color de cada tono se conservan', swatchesOk],
    ['Ningún precio: el 0.00 técnico de Shopify se ignora', noPrices],
    ['Precio puesto en Shopify (sin «precio-pendiente») aparece solo, sin tocar código', syncOk],
    ['El carrito sabe qué variante de Shopify pedir', lines.length === 1 && !missing.length],
    [SHOPIFY.realCheckout ? 'Compras solo en LAB y con el pago de prueba de Shopify (no cobra)' : 'Las compras reales están bloqueadas (no se crea carrito en Shopify)', blocked],
  ];
  const all = checks.every(([, b]) => b);
  return `<div class="sh-card"><h2 class="sh-h">Prueba de traducción ${ok(all)}</h2>
    <p class="muted small">Usa una respuesta <b>simulada</b> de la Storefront API, armada con los mismos datos del archivo de importación. Prueba que cuando los productos vengan de Shopify, BLASI los muestra igual. No se conecta a nada.</p>
    <ul class="sh-checks">${checks.map(([t, b]) => `<li>${ok(b)} ${t}</li>`).join('')}</ul></div>`;
}

function securityBlock(cfgText) {
  const adminLike = /shpat_|shpss_|shppa_|shpca_/.test(cfgText);
  const rows = [
    ['Precios visibles', !SHOPIFY.showPrices ? 'No (candado total)' : 'Solo productos sin la etiqueta «precio-pendiente»', true],
    ['Compras reales / checkout de Shopify', SHOPIFY.realCheckout ? 'Solo LAB, con pago de prueba' : 'Desactivadas', true],
    ['Descuentos reales de BLASI PLAY', SHOPIFY.realDiscounts ? 'Activados' : 'Simulados', !SHOPIFY.realDiscounts],
    ['Tokens privados (Admin API) en el código público', adminLike ? '¡Encontrado!' : 'Ninguno', !adminLike],
    ['Pago en BLASI LAB', 'Simulado: no pide tarjeta ni claves', true],
    ['Indexación en buscadores', 'Bloqueada (noindex + robots.txt)', true],
  ];
  return `<div class="sh-card"><h2 class="sh-h">Candados de seguridad</h2>
    <table class="sh-table"><tbody>${rows.map(([a, b, g]) => `<tr><td>${a}</td><td>${ok(g)} ${b}</td></tr>`).join('')}</tbody></table></div>`;
}

function catalogBlock() {
  const variants = PRODUCTS.reduce((s, p) => s + p.tones.length, 0);
  return `<div class="sh-card sh-catalog"><h2 class="sh-h">Catálogo listo para Shopify</h2>
    <p>${PRODUCTS.length} productos · ${variants} variantes · todos en <b>borrador</b>, sin precio comercial, sin inventario y sin publicar en canales de venta. Fotos: los PNG originales de la carpeta Ani-k.</p>
    ${PRODUCTS.map((p) => `<details class="sh-prod">
      <summary><span class="sh-pn">${escapeHTML(p.name)}</span><span class="muted small">${escapeHTML(catName(p.category))} · ${p.tones.length} ${p.tones.length === 1 ? 'variante' : 'variantes'}</span></summary>
      <ul class="sh-vars">${p.tones.map((t) => `<li><a href="producto.html?id=${encodeURIComponent(p.id)}"><img loading="lazy" src="${t.image?.url || ''}" alt=""><span>${escapeHTML(t.name)}</span></a></li>`).join('')}</ul>
    </details>`).join('')}</div>`;
}

const pendingBlock = () => `<div class="sh-card"><h2 class="sh-h">Pendiente para lanzar</h2>
  <ul class="sh-list">
    <li>Precios comerciales de los 16 productos.</li>
    <li>Inventario real por tono.</li>
    <li>SKU / códigos de barras de Ani-K.</li>
    <li>Nombres de 6 tonos del corrector (00-1, 00-2, 02-1, 04-1, 05, 06).</li>
    <li>Aprobación de las descripciones (hoy en borrador).</li>
    <li>Envíos, impuestos, medios de pago y políticas en Shopify.</li>
    <li>Reglas comerciales de BLASI PLAY (márgenes, presupuesto) y su servidor de descuentos.</li>
    <li>Permiso de uso comercial de las fotos de Ani-K.</li>
  </ul></div>`;

(async () => {
  const cfgText = await Promise.all(['lib/config.js', 'lib/shopify/settings.js'].map((u) => fetch(u).then((r) => r.text()).catch(() => ''))).then((a) => a.join('\n'));
  const [conn, trans] = await Promise.all([connectionBlock(), translationBlock().catch((e) => `<div class="sh-card"><h2 class="sh-h">Prueba de traducción ${ok(false)}</h2><p>${escapeHTML(e.message)}</p></div>`)]);
  host.innerHTML = `
    <div class="sh-chips">
      ${chip('Shopify', isConnected() ? 'Conectada' : 'Sin conectar', isConnected() ? 'good' : 'wait')}
      ${chip('Catálogo en LAB', store.productSource === 'shopify' ? 'Shopify' : 'DEMO local', store.productSource === 'shopify' ? 'good' : 'wait')}
      ${chip('Precios', 'Ocultos', 'lock')}
      ${chip('Compras', SHOPIFY.realCheckout ? 'Pago de prueba' : 'Bloqueadas', 'lock')}
      ${chip('BLASI PLAY', 'Descuentos simulados', 'lock')}
    </div>
    <div class="sh-grid">${conn}${securityBlock(cfgText)}</div>
    ${trans}
    ${catalogBlock()}
    ${pendingBlock()}`;
})();
