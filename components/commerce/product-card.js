// BLASI — tarjeta de producto y visual abstracto de placeholder.
// El visual NO representa el envase real: es una silueta genérica para diseñar mientras llegan
// las fotografías reales del producto. Siempre va acompañado de la etiqueta "Foto real pendiente".
import { formatPrice, escapeHTML } from '../../lib/format.js';
import { CATEGORIES } from '../../lib/catalog.js';
import { COPY } from '../../lib/brand-copy.js';

let uid = 0;
export function artSVG(art = { shape: 'bottle', a: '#E8D6D5', b: '#641D35' }, { label = true } = {}) {
  const id = `g${++uid}`;
  const { a, b, shape } = art;
  const chrome = `url(#${id}c)`;
  const shapes = {
    lipstick: `<rect x="110" y="212" width="80" height="140" rx="6" fill="${b}"/><rect x="104" y="204" width="92" height="12" rx="3" fill="${chrome}"/>
      <rect x="117" y="160" width="66" height="48" fill="${chrome}"/><path d="M124 162 V104 Q124 84 141 74 L176 58 V162Z" fill="${a}"/>
      <path d="M132 156 V110" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>`,
    tube: `<rect x="118" y="96" width="64" height="252" rx="32" fill="${a}"/><rect x="124" y="58" width="52" height="56" rx="10" fill="${chrome}"/>
      <path d="M132 130 V320" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>`,
    pencil: `<g transform="rotate(-28 150 210)"><rect x="138" y="40" width="24" height="300" rx="4" fill="${b}"/><rect x="138" y="300" width="24" height="26" fill="${chrome}"/>
      <path d="M138 40 L150 6 L162 40Z" fill="${a}"/></g>`,
    bottle: `<rect x="92" y="150" width="116" height="196" rx="26" fill="${a}"/><rect x="128" y="112" width="44" height="44" fill="${chrome}"/>
      <rect x="120" y="58" width="60" height="60" rx="12" fill="${b}"/><path d="M110 180 V318" stroke="#fff" stroke-opacity=".45" stroke-width="8" stroke-linecap="round"/>`,
    compact: `<circle cx="150" cy="210" r="98" fill="${chrome}"/><circle cx="150" cy="210" r="76" fill="${a}"/>
      <ellipse cx="124" cy="182" rx="30" ry="16" fill="#fff" opacity=".35" transform="rotate(-30 124 182)"/>`,
    palette: `<rect x="52" y="110" width="196" height="184" rx="20" fill="${b}"/>` +
      [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${95 + c * 55}" cy="${152 + r * 50}" r="20" fill="${a}" opacity="${0.45 + (r * 3 + c) * 0.065}"/>`)).join(''),
    brush: `<g transform="rotate(-30 150 210)"><rect x="140" y="170" width="20" height="200" rx="10" fill="${b}"/><rect x="132" y="130" width="36" height="50" rx="4" fill="${chrome}"/>
      <path d="M132 132 Q110 60 150 30 Q190 60 168 132Z" fill="${a}"/></g>`,
  };
  return `<svg viewBox="0 0 300 400" role="img" aria-label="Imagen de ejemplo, foto real pendiente" class="art">
    <defs>
      <radialGradient id="${id}b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF"/></radialGradient>
      <linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="#E8D6D5"/><stop offset="1" stop-color="#E8D6D5"/></linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#${id}b)"/>
    <ellipse cx="150" cy="362" rx="80" ry="10" fill="#302820" opacity=".08"/>
    ${shapes[shape] || shapes.bottle}
    ${label ? '<text x="150" y="390" text-anchor="middle" font-family="Manrope, sans-serif" font-size="9" letter-spacing="2" fill="#302820" opacity=".55">FOTO REAL PENDIENTE</text>' : ''}
  </svg>`;
}

export function productCard(p) {
  const soldOut = p.stock === 0;
  const cat = CATEGORIES.find((c) => c.id === p.category)?.name || p.category;
  const first = (p.tones || []).find((t) => t.stock !== 0) || p.tones?.[0];
  const firstImg = first?.image || p.images?.[0];
  const media = firstImg
    ? `<img class="${p.lab ? 'lab-img' : ''}" src="${firstImg.url}" alt="${escapeHTML(firstImg.altText || p.name)}" loading="lazy" width="600" height="800" data-card-img>`
    : artSVG(p.art);
  // LAB: selector de tono en la tarjeta (cambia la foto y lo que agrega «Agregar +»).
  const opts = (p.tones || []).length > 1;
  // Sin color confirmado (o «Versión»): el botón muestra el nombre corto en vez de un círculo inventado.
  const asText = opts && (p.optionName === 'Versión' || p.tones.some((t) => !t.hex));
  const short = (n) => n.replace(/^\d+\s*-?\s*/, '');
  const swatches = opts
    ? (p.tones || []).map((t) => `<button type="button" class="sw sw-btn${asText ? ' sw-text' : ''}${t === first ? ' is-on' : ''}${t.stock === 0 ? ' is-out' : ''}" style="--c:${t.hex || 'transparent'}" title="${escapeHTML(t.name)}${t.stock === 0 ? ' · agotado' : ''}" aria-label="${escapeHTML(p.optionName || 'Tono')} ${escapeHTML(t.name)}${t.stock === 0 ? ' (agotado)' : ''}" aria-pressed="${t === first}" data-card-tone="${escapeHTML(t.name)}" data-img="${t.image?.url || ''}">${asText ? escapeHTML(short(t.name)) : ''}</button>`).join('')
    : (p.tones || []).filter((t) => t.hex).slice(0, 4).map((t) => `<span class="sw" style="--c:${t.hex}" title="${escapeHTML(t.name)}"></span>`).join('');
  return `<article class="p-card${soldOut ? ' is-soldout' : ''}" data-id="${p.id}">
    <a class="p-media" href="producto.html?id=${encodeURIComponent(p.id)}" aria-label="${escapeHTML(p.name)}" data-cursor="Ver">
      ${media}
      <span class="p-flags">${p.placeholder ? '<span class="ph-badge">Placeholder</span>' : ''}${p.isNew ? '<span class="chip chip--new">Nuevo</span>' : ''}${soldOut ? `<span class="chip chip--out" title="${COPY.soldOut.quip}">${COPY.soldOut.info}</span>` : ''}</span>
    </a>
    <div class="p-info">
      <div>
        <p class="label muted">${escapeHTML(p.brand)} · ${escapeHTML(cat)}</p>
        <h3 class="p-name"><a href="producto.html?id=${encodeURIComponent(p.id)}">${escapeHTML(p.name)}</a></h3>
      </div>
      <p class="p-price">${formatPrice(p.price)}${p.testPrice ? '<small class="lab-test">Precio de prueba</small>' : ''}</p>
    </div>
    ${opts ? `<p class="muted small p-tone-name">${escapeHTML(p.optionName || 'Tono')}: <b data-card-tone-name>${escapeHTML(first.name)}</b></p>` : ''}
    <div class="p-foot">
      <span class="p-swatches"${opts ? ` role="group" aria-label="Elegir ${escapeHTML((p.optionName || 'tono').toLowerCase())}"` : ' aria-hidden="true"'}>${swatches}</span>
      <button class="p-quick" type="button" data-quick-add="${p.id}" data-tone="${escapeHTML(first?.name || '')}" ${soldOut ? 'disabled' : ''} aria-label="${soldOut ? `${escapeHTML(p.name)}: agotado` : `Agregar ${escapeHTML(p.name)} al carrito`}">
        ${soldOut ? COPY.soldOut.info : 'Agregar +'}
      </button>
    </div>
  </article>`;
}

// LAB: clic en un tono de la tarjeta → cambia foto, nombre y el tono que se agrega.
if (typeof document !== 'undefined' && !window.__labCardTones) {
  window.__labCardTones = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-card-tone]');
    if (!b) return;
    const card = b.closest('.p-card');
    card.querySelectorAll('[data-card-tone]').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    const im = card.querySelector('[data-card-img]');
    if (im && b.dataset.img) im.src = b.dataset.img;
    const nm = card.querySelector('[data-card-tone-name]'); if (nm) nm.textContent = b.dataset.cardTone;
    const add = card.querySelector('[data-quick-add]');
    const out = b.classList.contains('is-out');
    add.dataset.tone = b.dataset.cardTone;
    add.disabled = out;
    add.textContent = out ? COPY.soldOut.info : 'Agregar +';
  });
}

export function skeletonCards(n = 8) {
  return Array.from({ length: n }, () => `<div class="p-card is-skeleton" aria-hidden="true"><div class="p-media"></div><div class="sk-line"></div><div class="sk-line short"></div></div>`).join('');
}
