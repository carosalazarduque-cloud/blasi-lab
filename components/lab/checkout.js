// BLASI LAB — checkout SIMULADO: 1) contacto y envío · 2) pago de prueba · 3) resultado.
// Reglas: sin cobros, sin pasarela real, sin campos de tarjeta/clave/cuenta. El resultado del pago lo elige
// quien prueba con botones (aprobado / rechazado / pendiente). Todo queda en este navegador.
import { toast } from '../brand/layout.js';
import { formatPrice, escapeHTML, qs } from '../../lib/format.js';
import { COPY } from '../../lib/brand-copy.js';
import { summary, saveCustomer, loadCustomer, placeOrder, confirmPending, getOrder } from '../../lib/lab/order.js';

const main = document.querySelector('[data-co-main]');
const side = document.querySelector('[data-co-summary]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const METHODS = {
  card: { label: 'Tarjeta', note: 'Simulación de tarjeta crédito/débito. No escribas ningún número: aquí no hay campos de tarjeta a propósito.' },
  pse: { label: 'PSE', note: 'Simulación de PSE. En la vida real te llevaría a tu banco; aquí no sale de esta página.' },
  nequi: { label: 'Nequi', note: 'Simulación de Nequi. En la vida real llegaría una notificación a tu app; aquí no llega nada.' },
  daviplata: { label: 'Daviplata', note: 'Simulación de Daviplata. En la vida real confirmarías en tu app; aquí solo eliges el resultado.' },
};

const TEST_CUSTOMER = {
  name: 'Valentina Prueba', email: 'valentina.prueba@example.com', phone: '3000000000',
  department: 'Bogotá D.C.', city: 'Bogotá', address: 'Calle Falsa 123, Apto 404', notes: 'Pedido de prueba BLASI LAB',
};

const steps = (n) => `<ol class="co-steps" aria-label="Pasos">${['Tus datos', 'Pago de prueba', 'Confirmación'].map((t, i) =>
  `<li class="${i + 1 === n ? 'is-on' : i + 1 < n ? 'is-done' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}><span>${String(i + 1).padStart(2, '0')}</span>${t}</li>`).join('')}</ol>`;

async function renderSummary(s) {
  side.innerHTML = `
    <p class="label">Tu pedido</p>
    <ul class="co-lines" role="list">${s.lines.map((l) => `<li>
      <span class="co-thumb">${l.image ? `<img class="lab-img" src="${l.image.url}" alt="">` : ''}<b>${l.qty}</b></span>
      <span><b>${escapeHTML(l.product.name)}</b><br><small class="muted">${l.tone && l.product.tones?.length > 1 ? escapeHTML(l.tone) : escapeHTML(l.product.brand)}</small></span>
      <span>${l.total !== null ? formatPrice(l.total) : ''}</span></li>`).join('')}</ul>
    <div class="sum-row"><span>Subtotal</span><b>${formatPrice(s.subtotal)}</b></div>
    ${s.disc ? `<div class="sum-row lab-disc"><span>BLASI PLAY −${s.disc.percent} %<br><small class="muted">${escapeHTML(s.disc.code)}</small></span><b>${s.discount !== null ? `−${formatPrice(s.discount)}` : `−${s.disc.percent} %`}</b></div>` : '<p class="muted small">¿Tienes código BLASI PLAY? Aplícalo en el <a href="carrito.html">carrito</a>.</p>'}
    <div class="sum-row"><span>Envío</span><span class="muted">Por confirmar</span></div>
    <div class="sum-row total"><span>${s.priced ? 'Total de prueba' : 'Total'}</span><b>${formatPrice(s.total)}</b></div>
    <p class="muted small">Precios e inventario de prueba. Nada de esto se cobra.</p>`;
}

/* ---------- Paso 1: contacto y envío ---------- */
function stepDetails(s) {
  const c = loadCustomer() || {};
  const f = (name, label, type = 'text', extra = '') => `<label class="co-field"><span>${label}</span><input name="${name}" type="${type}" value="${escapeHTML(c[name] || '')}" ${extra}></label>`;
  main.innerHTML = `${steps(1)}
  <form class="co-form" data-details novalidate>
    <div class="co-head"><h2>Tus datos <em class="accent">(de mentiritas)</em></h2>
      <button class="btn btn--ghost btn--sm" type="button" data-fill>Llenar con datos de prueba</button></div>
    <p class="muted small">Es una prueba: usa datos inventados. Se guardan solo en esta pestaña y se borran al cerrarla.</p>
    <fieldset><legend class="label muted">Contacto</legend>
      ${f('name', 'Nombre completo', 'text', 'required autocomplete="off"')}
      ${f('email', 'Correo', 'email', 'required autocomplete="off"')}
      ${f('phone', 'Celular', 'tel', 'required inputmode="numeric" pattern="[0-9 ]{7,15}" autocomplete="off"')}
    </fieldset>
    <fieldset><legend class="label muted">Envío</legend>
      <div class="co-2">${f('department', 'Departamento', 'text', 'required autocomplete="off"')}${f('city', 'Ciudad', 'text', 'required autocomplete="off"')}</div>
      ${f('address', 'Dirección', 'text', 'required autocomplete="off"')}
      ${f('notes', 'Indicaciones (opcional)')}
    </fieldset>
    <p class="co-err small" data-err role="alert" hidden></p>
    <button class="btn btn--block" type="submit">Continuar al pago de prueba <span class="arrow" aria-hidden="true">→</span></button>
  </form>`;
  const form = main.querySelector('[data-details]');
  form.querySelector('[data-fill]').addEventListener('click', () => {
    Object.entries(TEST_CUSTOMER).forEach(([k, v]) => { form[k].value = v; });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('input[required]')].find((i) => !i.value.trim() || !i.checkValidity());
    const err = form.querySelector('[data-err]');
    if (bad) { err.textContent = `Revisa «${bad.closest('label').querySelector('span').textContent}». Si te da pereza, usa «Llenar con datos de prueba».`; err.hidden = false; bad.focus(); return; }
    saveCustomer(Object.fromEntries(['name', 'email', 'phone', 'department', 'city', 'address', 'notes'].map((k) => [k, form[k].value.trim()])));
    stepPay(s);
  });
}

/* ---------- Paso 2: pago simulado ---------- */
function stepPay(s, method = 'card', message = '') {
  const c = loadCustomer();
  main.innerHTML = `${steps(2)}
  <div class="co-form">
    <div class="co-head"><h2>Pago <em class="accent">de prueba</em></h2><button class="text-btn" type="button" data-back>← Editar mis datos</button></div>
    <p class="muted small">Envío a: ${escapeHTML(c.name)} · ${escapeHTML(c.address)}, ${escapeHTML(c.city)}</p>
    ${message ? `<div class="co-alert" role="alert">${message}</div>` : ''}
    <fieldset class="co-methods"><legend class="label muted">Medio de pago (simulado)</legend>
      ${Object.entries(METHODS).map(([id, m]) => `<label class="co-method"><input type="radio" name="method" value="${id}" ${id === method ? 'checked' : ''}><span>${m.label}</span></label>`).join('')}
    </fieldset>
    <div class="co-panel" data-panel></div>
    <p class="label muted" style="margin-top:var(--s-5)">Elige qué pasa con el pago</p>
    <div class="co-outcomes">
      <button class="btn" type="button" data-outcome="approved">Simular pago aprobado</button>
      <button class="btn btn--ghost" type="button" data-outcome="rejected">Simular pago rechazado</button>
      <button class="btn btn--ghost" type="button" data-outcome="pending">Simular pago pendiente</button>
    </div>
    <p class="muted small">${s.priced ? `Total de prueba: <b>${formatPrice(s.total)}</b>. ` : ''}No se cobra nada.</p>
  </div>`;
  const panel = main.querySelector('[data-panel]');
  const paint = (id) => {
    const m = METHODS[id];
    const visual = {
      card: `<div class="demo-card" aria-hidden="true"><span>BLASI LAB</span><b>•••• •••• •••• DEMO</b><small>TARJETA DE MENTIRAS</small></div>`,
      pse: `<label class="co-field"><span>Banco (simulado)</span><select disabled><option>Banco de prueba BLASI LAB</option></select></label>`,
      nequi: `<p class="demo-wallet" aria-hidden="true">Nequi · simulado<br><small>Celular del paso anterior: ${escapeHTML(c.phone)}</small></p>`,
      daviplata: `<p class="demo-wallet" aria-hidden="true">Daviplata · simulado<br><small>Celular del paso anterior: ${escapeHTML(c.phone)}</small></p>`,
    }[id];
    panel.innerHTML = `${visual}<p class="small muted">${m.note}</p>`;
  };
  paint(method);
  main.querySelector('.co-methods').addEventListener('change', (e) => paint(e.target.value));
  main.querySelector('[data-back]').addEventListener('click', () => stepDetails(s));
  main.querySelectorAll('[data-outcome]').forEach((b) => b.addEventListener('click', async () => {
    const chosen = main.querySelector('input[name="method"]:checked').value;
    main.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    b.innerHTML = '<span class="co-spin" aria-hidden="true"></span> Procesando (de mentiras)…';
    await new Promise((r) => setTimeout(r, reduced ? 200 : 1300));
    const res = await placeOrder(chosen, b.dataset.outcome);
    if (res.status === 'rejected') {
      stepPay(s, chosen, `<b>Pago rechazado (simulado).</b> ${COPY.paymentError.info}`);
      return;
    }
    history.replaceState(null, '', `?pedido=${encodeURIComponent(res.number)}`);
    stepResult(getOrder(res.number));
  }));
}

/* ---------- Paso 3: confirmación ficticia ---------- */
function stepResult(o) {
  const ok = o.status === 'approved';
  main.innerHTML = `${steps(3)}
  <div class="co-result ${ok ? 'is-ok' : 'is-pending'}">
    <p class="label">${ok ? 'Pago aprobado · simulado' : 'Pago pendiente · simulado'}</p>
    <h2>${ok ? COPY.orderConfirmed.quip : 'Esperando que el banco se decida. Como tú con él.'}</h2>
    <p class="co-no">Pedido ficticio <b>${escapeHTML(o.number)}</b></p>
    <p class="muted">${ok
      ? `Gracias, ${escapeHTML(o.customer?.name?.split(' ')[0] || 'preciosa')}. Este pedido NO es real: no se cobró nada, no se envía nada y no llega ningún correo.`
      : 'En la vida real, PSE, Nequi o Daviplata a veces tardan en confirmar. Aquí puedes simular que el pago se confirmó.'}</p>
    ${ok ? '' : '<button class="btn" type="button" data-confirm>Simular confirmación del pago <span class="arrow" aria-hidden="true">→</span></button>'}
    <dl class="co-dl">
      <div><dt>Medio</dt><dd>${METHODS[o.method]?.label || o.method} (simulado)</dd></div>
      <div><dt>Envío a</dt><dd>${escapeHTML(o.customer?.address || '—')}, ${escapeHTML(o.customer?.city || '')}</dd></div>
      <div><dt>Productos</dt><dd>${o.lines.map((l) => `${l.qty} × ${escapeHTML(l.name)}${l.tone && l.tone !== 'Única' ? ` (${escapeHTML(l.tone)})` : ''}`).join('<br>')}</dd></div>
      <div><dt>Subtotal</dt><dd>${formatPrice(o.subtotal)}</dd></div>
      ${o.discountCode ? `<div><dt>BLASI PLAY</dt><dd>${o.discount !== null ? `−${formatPrice(o.discount)}` : `−${o.discountPercent} %`} (${escapeHTML(o.discountCode)})</dd></div>` : ''}
      <div><dt>${o.total !== null && o.total !== undefined ? 'Total de prueba' : 'Total'}</dt><dd><b>${formatPrice(o.total)}</b></dd></div>
    </dl>
    <a class="btn btn--ghost" href="shop.html">Seguir tomando malas decisiones <span class="arrow" aria-hidden="true">→</span></a>
  </div>`;
  side.innerHTML = '<p class="label">BLASI LAB</p><p class="muted small">Pedido guardado solo en este navegador para revisar la demo. Ningún dato salió de aquí.</p>';
  main.querySelector('[data-confirm]')?.addEventListener('click', () => {
    const done = confirmPending(o.number);
    if (done) { toast('Pago confirmado (simulado).'); stepResult(done); }
  });
}

/* ---------- Arranque ---------- */
const existing = qs('pedido') && getOrder(qs('pedido'));
if (existing) stepResult(existing);
else {
  const s = await summary();
  if (!s.lines.length) {
    main.innerHTML = `<div class="cart-empty"><p class="display">${COPY.cartEmpty.quip}</p><p class="muted">${COPY.cartEmpty.info}</p><a class="btn" href="shop.html">${COPY.cartEmpty.cta} <span class="arrow" aria-hidden="true">→</span></a></div>`;
    side.hidden = true;
  } else {
    renderSummary(s);
    stepDetails(s);
  }
}
