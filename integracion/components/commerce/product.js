// BLASI — Página de producto.
import { toast, openCart, observeReveals } from '../brand/layout.js';
import { getProduct, getProducts, CATEGORIES } from '../../lib/store.js';
import { cart } from './cart.js';
import { artSVG, productCard } from './product-card.js';
import { formatPrice, escapeHTML, qs } from '../../lib/format.js';
import { COPY, NAV } from '../../lib/brand-copy.js';

const root = document.querySelector('[data-pdp]');
const id = qs('id');
const p = id ? await getProduct(id).catch(() => null) : null;

if (!p) {
  root.innerHTML = `<section class="page-hero empty-state" style="margin-block:var(--s-8)">
    <p class="display">${COPY.notFound.quip}</p>
    <p class="muted">Producto no encontrado.</p>
    <a class="btn" href="shop.html">Volver a la tienda <span class="arrow">→</span></a></section>`;
  root.setAttribute('aria-busy', 'false');
  document.title = 'Producto no encontrado — BLASI LAB';
} else {
  const cat = CATEGORIES.find((c) => c.id === p.category);
  document.title = `${p.name} — BLASI LAB`;
  // LAB: inventario por variante; la ficha arranca en el primer tono con existencias.
  const tones = p.tones || [];
  const opts = tones.length > 1;
  const start = tones.find((t) => t.stock !== 0) || tones[0];
  const stockOf = (t) => (t ? t.stock ?? p.stock : p.stock);
  const stockInfo = (n) => ({
    cls: n === 0 ? 'out' : n <= 5 ? 'low' : '',
    text: p.testStock ? (n === 0 ? `${COPY.soldOut.quip} ${COPY.soldOut.info}.` : 'Disponible en la demo <small class="lab-test">Inventario por definir</small>')
      : (n === 0 ? `${COPY.soldOut.quip} ${COPY.soldOut.info}.` : n <= 5 ? `Disponible · quedan ${n}` : `Disponible · ${n} unidades`),
  });
  const si = stockInfo(stockOf(start));
  const mainImg = start?.image || p.images?.[0];
  const media = mainImg
    ? `<img class="${p.lab ? 'lab-img' : ''}" src="${mainImg.url}" alt="${escapeHTML(mainImg.altText || p.name)}" width="1000" height="1250" data-main-img>`
    : artSVG(p.art);
  const thumbs = (p.images?.length || 0) > 1
    ? `<div class="pdp-thumbs" role="group" aria-label="Fotos">${p.images.map((im, i) => `<button type="button" class="pdp-thumb${im === mainImg ? ' is-on' : ''}" data-thumb="${i}" aria-label="Ver foto: ${escapeHTML(im.altText || p.name)}"><img class="lab-img" src="${im.url}" alt="" loading="lazy"></button>`).join('')}</div>`
    : '';

  root.innerHTML = `
  <nav class="label muted" aria-label="Ruta" style="padding-top:var(--s-6)"><a href="shop.html">${NAV.shop.title} · ${NAV.shop.label}</a> / <a href="shop.html?cat=${p.category}">${cat ? `${escapeHTML(cat.title)} · ${escapeHTML(cat.name)}` : escapeHTML(p.category)}</a></nav>
  <div class="pdp">
    <div class="pdp-gallery">
      <div class="pdp-main">${media}${p.placeholder ? '<span class="p-flags"><span class="ph-badge">Placeholder · foto real pendiente</span></span>' : ''}</div>
      ${thumbs}
    </div>
    <div class="pdp-info">
      <div class="stack">
        <p class="label muted">${escapeHTML(p.brand)}</p>
        <h1>${escapeHTML(p.name)}</h1>
        <p class="pdp-price">${formatPrice(p.price)}${p.testPrice ? ' <small class="lab-test">Precio de prueba · no es el precio real</small>' : ''}</p>
        <p class="stock-note ${si.cls}" data-stock>${si.text}</p>
        ${start?.sku ? `<p class="muted small">SKU provisional (LAB): <span data-sku>${escapeHTML(start.sku)}</span></p>` : ''}
      </div>
      ${opts ? `<fieldset class="tone-picker" data-tones><legend>${escapeHTML(p.optionName || 'Tono')}: <b data-tone-name>${escapeHTML(start.name)}</b></legend>
        ${tones.map((t) => `<label class="tone-swatch${t.hex && p.optionName !== 'Versión' ? '' : ' text'}${t.stock === 0 ? ' is-out' : ''}" title="${escapeHTML(t.name)}${t.stock === 0 ? ' · agotado' : ''}"><input type="radio" name="tone" value="${escapeHTML(t.name)}" ${t === start ? 'checked' : ''} aria-label="${escapeHTML(t.name)}${t.stock === 0 ? ' (agotado)' : ''}"><span style="--c:${t.hex || 'transparent'}">${t.hex && p.optionName !== 'Versión' ? '' : escapeHTML(t.name)}</span></label>`).join('')}
      </fieldset>${tones.some((t) => t.pendingName) ? '<p class="muted small lab-note">Los tonos «sin nombre» vienen de fotos sin nombre de tono en la carpeta: el nombre real está por confirmar.</p>' : ''}` : ''}
      <div class="buy-row">
        <div class="qty" role="group" aria-label="Cantidad">
          <button type="button" data-q="-1" aria-label="Menos">−</button>
          <input type="number" min="1" max="${Math.max(1, stockOf(start))}" value="1" aria-label="Cantidad" data-qty>
          <button type="button" data-q="1" aria-label="Más">+</button>
        </div>
        <button class="btn" type="button" data-add ${stockOf(start) === 0 ? 'disabled' : ''}>${stockOf(start) === 0 ? COPY.soldOut.info : 'Agregar al carrito <span class="arrow">→</span>'}</button>
      </div>
      <div class="perks"><div>Envíos<br><b>por confirmar</b></div><div>Pagos<br><b>simulados (LAB)</b></div><div>Devoluciones<br><b>por confirmar</b></div></div>
      <div class="accordion">
        <details open><summary>Descripción</summary><div class="acc-body">${p.descriptionHtml || '<div class="pending-note"><strong>Pendiente</strong>Descripción del producto por proveer desde la ficha oficial de la marca.</div>'}</div></details>
        <details><summary>Cómo usarlo</summary><div class="acc-body"><div class="pending-note"><strong>Pendiente</strong>Modo de uso verificado del fabricante.</div></div></details>
        <details><summary>Ingredientes</summary><div class="acc-body">${p.ingredients ? escapeHTML(p.ingredients) : '<div class="pending-note"><strong>Pendiente</strong>Lista INCI oficial del fabricante. No publicamos ingredientes ni beneficios sin verificar.</div>'}</div></details>
      </div>
    </div>
  </div>`;
  root.setAttribute('aria-busy', 'false');

  const qty = root.querySelector('[data-qty]');
  let max = Math.max(1, stockOf(start));
  root.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
    qty.value = Math.min(max, Math.max(1, Number(qty.value) + Number(b.dataset.q)));
  }));
  qty.addEventListener('change', () => { qty.value = Math.min(max, Math.max(1, Number(qty.value) || 1)); });
  const mainEl = root.querySelector('[data-main-img]');
  const showImg = (im) => {
    if (!im || !mainEl) return;
    mainEl.src = im.url; mainEl.alt = im.altText || p.name;
    root.querySelectorAll('[data-thumb]').forEach((b) => b.classList.toggle('is-on', p.images[Number(b.dataset.thumb)] === im));
  };
  root.querySelectorAll('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
    const im = p.images[Number(b.dataset.thumb)];
    showImg(im);
    // si la foto es de un tono, también lo selecciona
    const t = tones.find((x) => x.image === im);
    const r = t && root.querySelector(`input[name="tone"][value="${CSS.escape(t.name)}"]`);
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }));
  root.querySelector('[data-tones]')?.addEventListener('change', (e) => {
    const t = tones.find((x) => x.name === e.target.value);
    root.querySelector('[data-tone-name]').textContent = e.target.value;
    showImg(t?.image);
    const n = stockOf(t); const info = stockInfo(n);
    const st = root.querySelector('[data-stock]'); st.className = `stock-note ${info.cls}`; st.innerHTML = info.text;
    const sku = root.querySelector('[data-sku]'); if (sku && t?.sku) sku.textContent = t.sku;
    max = Math.max(1, n); qty.max = max; qty.value = Math.min(max, Number(qty.value) || 1);
    const add = root.querySelector('[data-add]');
    add.disabled = n === 0;
    add.innerHTML = n === 0 ? COPY.soldOut.info : 'Agregar al carrito <span class="arrow">→</span>';
  });
  root.querySelector('[data-add]').addEventListener('click', () => {
    const tone = root.querySelector('input[name="tone"]:checked')?.value || null;
    const res = cart.add(p, tone, Number(qty.value));
    if (res.ok) { toast(COPY.added); openCart(); }
    else toast(res.reason === 'agotado' ? COPY.soldOut : COPY.stockLimit(res.max));
  });

  // Recomendados: misma categoría, si no, otros
  const all = await getProducts();
  const rel = all.filter((x) => x.id !== p.id && x.category === p.category).concat(all.filter((x) => x.id !== p.id && x.category !== p.category)).slice(0, 4);
  const relSec = document.querySelector('[data-related]');
  relSec.querySelector('[data-related-grid]').innerHTML = rel.map(productCard).join('');
  relSec.hidden = false;
  observeReveals(relSec);
  // Datos estructurados: solo para productos reales (no se emiten para placeholders ni en LAB).
  if (!p.placeholder && !p.lab) {
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: p.brand },
      image: p.images?.map((i) => i.url), offers: { '@type': 'Offer', priceCurrency: 'COP', price: p.price, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } });
    document.head.appendChild(ld);
  }
}
