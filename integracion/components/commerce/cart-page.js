// BLASI — página del carrito ("Mis decisiones financieras"): cantidades, quitar, código BLASI PLAY y paso al checkout.
// BLASI LAB: el checkout es una SIMULACIÓN (checkout.html). No hay cobros reales.
import { cart } from './cart.js';
import { formatPrice, escapeHTML } from '../../lib/format.js';
import { artSVG } from './product-card.js';
import { toast } from '../brand/layout.js';
import { COPY } from '../../lib/brand-copy.js';
import { summary, applyCode, removeDiscount, CODE_ERRORS } from '../../lib/lab/order.js';
import { issuedDemoCode } from '../../lib/play/commerce.js';
import { createCheckout } from '../../lib/store.js';
import { SHOPIFY } from '../../lib/shopify/settings.js';

const linesEl = document.querySelector('[data-cart-lines]');
const sumEl = document.querySelector('[data-cart-summary]');

async function render() {
  const s = await summary();
  if (!s.lines.length) {
    linesEl.innerHTML = `<div class="cart-empty"><p class="display">${COPY.cartEmpty.quip}</p><p class="muted">${COPY.cartEmpty.info}</p><a class="btn" href="shop.html">${COPY.cartEmpty.cta} <span class="arrow" aria-hidden="true">→</span></a></div>`;
    sumEl.hidden = true;
    return;
  }
  sumEl.hidden = false;
  linesEl.innerHTML = `<ul class="cart-lines" role="list">${s.lines.map((l) => {
    const p = l.product;
    const max = Math.max(1, l.variant?.stock ?? p.stock ?? 99);
    return `<li class="cart-line">
      <a class="thumb" href="producto.html?id=${p.id}">${l.image ? `<img class="lab-img" src="${l.image.url}" alt="">` : artSVG(p.art, { label: false })}</a>
      <div>
        <p class="label muted">${escapeHTML(p.brand)}${p.placeholder ? ' · <span class="ph-badge">Placeholder</span>' : ''}</p>
        <h3>${escapeHTML(p.name)}</h3>
        ${l.tone && p.tones?.length > 1 ? `<p class="muted small">${escapeHTML(p.optionName || 'Tono')}: ${escapeHTML(l.tone)}</p>` : ''}
        ${l.unit !== null ? `<p class="muted small">${formatPrice(l.unit)} c/u</p>` : ''}
        <div class="qty" role="group" aria-label="Cantidad de ${escapeHTML(p.name)}">
          <button type="button" data-dec="${l.key}" aria-label="Quitar una unidad">−</button>
          <input type="number" min="1" max="${max}" value="${l.qty}" data-qty="${l.key}" data-max="${max}" aria-label="Cantidad">
          <button type="button" data-inc="${l.key}" aria-label="Agregar una unidad" ${l.qty >= max ? 'disabled' : ''}>+</button>
        </div>
        <button class="text-btn" type="button" data-remove="${l.key}">Quitar</button>
      </div>
      <p class="line-total">${l.total !== null ? `<b>${formatPrice(l.total)}</b>` : ''}</p>
    </li>`;
  }).join('')}</ul>`;

  const hint = !s.disc && issuedDemoCode();
  sumEl.innerHTML = `
    <p class="label">Resumen</p>
    <div class="sum-row"><span>Subtotal</span><b>${formatPrice(s.subtotal)}</b></div>
    ${s.disc
      ? `<div class="sum-row lab-disc"><span>BLASI PLAY −${s.disc.percent} %<br><small class="muted">${escapeHTML(s.disc.code)} · <button class="text-btn" type="button" data-rm-code>Quitar</button></small></span><b>${s.discount !== null ? `−${formatPrice(s.discount)}` : `−${s.disc.percent} %`}</b></div>`
      : `<form class="lab-code" data-code-form novalidate>
          <label class="label muted" for="lab-code">Código BLASI PLAY</label>
          <div class="lab-code-row"><input id="lab-code" name="code" placeholder="DEMO-BLASI-XXXX-5" autocomplete="off" spellcheck="false" value="${hint ? escapeHTML(hint.code) : ''}"><button class="btn btn--ghost" type="submit">Aplicar</button></div>
          <p class="muted small">${hint ? `Ganaste este código en BLASI PLAY (−${hint.percent} %). Solo falta aplicarlo.` : '¿Sin código? <a href="play.html" data-open-play="cart">Juega BLASI PLAY</a> y gana hasta 5 % (demo).'}</p>
          <p class="lab-code-err small" data-code-err role="alert" hidden></p>
        </form>`}
    <div class="sum-row"><span>Envío</span><span class="muted">Por confirmar</span></div>
    <div class="sum-row total"><span>${s.priced ? 'Total de prueba' : 'Total'}</span><b>${formatPrice(s.total)}</b></div>
    ${s.priced ? '' : '<p class="muted small">BLASI todavía está definiendo precios. Puedes probar el carrito y el pago simulado: no se cobra nada.</p>'}
    ${SHOPIFY.realCheckout && s.priced && s.lines.every((l) => l.product.source === 'shopify') ? `<button class="btn btn--block" type="button" data-shopify-checkout>Pagar con Shopify (prueba, sin cobro) <span class="arrow" aria-hidden="true">→</span></button>` : ''}
    <a class="btn btn--block" href="checkout.html">Ir al checkout (demo) <span class="arrow" aria-hidden="true">→</span></a>
    <p class="muted small">BLASI LAB: compra simulada. No se hace ningún cobro y no se piden datos financieros reales.</p>`;
}

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-code-form]'); if (!f) return;
  e.preventDefault();
  const res = applyCode(f.code.value);
  if (res.ok) { toast(`Una buena decisión, por fin. Código aplicado: −${res.percent} %.`); render(); }
  else { const err = f.querySelector('[data-code-err]'); err.textContent = CODE_ERRORS[res.reason] || CODE_ERRORS.unknown; err.hidden = false; }
});

document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-rm-code]')) { removeDiscount(); render(); return; }
  const pay = e.target.closest('[data-shopify-checkout]');
  if (pay) {
    pay.disabled = true;
    try { const url = await createCheckout(cart.items()); if (url) { location.href = url; return; } toast(COPY.checkoutPending); }
    catch { toast(COPY.paymentError); }
    pay.disabled = false; return;
  }
  const t = e.target.closest('[data-inc],[data-dec],[data-remove]');
  if (!t) return;
  const line = cart.items().find((l) => l.key === (t.dataset.inc || t.dataset.dec || t.dataset.remove));
  if (t.dataset.remove) cart.remove(t.dataset.remove);
  else if (t.dataset.inc && line) cart.setQty(line.key, line.qty + 1, Number(document.querySelector(`[data-qty="${line.key}"]`)?.dataset.max) || 99);
  else if (t.dataset.dec && line) { if (line.qty <= 1) cart.remove(line.key); else cart.setQty(line.key, line.qty - 1); }
});
document.addEventListener('change', (e) => {
  const i = e.target.closest('[data-qty]'); if (!i) return;
  cart.setQty(i.dataset.qty, Math.max(1, parseInt(i.value, 10) || 1), Number(i.dataset.max) || 99);
});
addEventListener('cart:change', render);
// Volver de BLASI PLAY con un código nuevo: refresca la sugerencia.
addEventListener('blasi:play', () => setTimeout(render, 300));
addEventListener('focus', render);
render();
