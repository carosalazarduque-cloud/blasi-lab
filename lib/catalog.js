// BLASI LAB — catálogo PILOTO Ani-K Makeup (solo para la copia de prueba BLASI LAB).
//
// Fuente: carpeta «Ani-k» que entregó Carolina (fotos PNG; no trae textos ni fichas).
// Lo que SÍ viene de la fuente: nombre del producto y del tono (nombre de archivo o carpeta),
// la foto, y lo que se lee en la etiqueta de la foto (contenido neto, «Pestañina / Mascara», etc.).
//
// ⚠️ Lo que NO viene de la fuente y está marcado como PRUEBA:
//   - precios (testPrice) e inventario (testStock): inventados SOLO para probar el flujo; no son reales.
//   - SKU: provisionales de LAB (prefijo LAB-ANIK-), no son los SKU de Ani-K.
//   - descripciones: BORRADOR con la voz BLASI, pendientes de aprobación de Carolina.
//   - hex de los tonos: color aproximado tomado de la foto, solo para la muestra visual.
// No se incluyen ingredientes, beneficios, duración ni resultados cosméticos: no hay ficha oficial.
// Las fotos son de Ani-K / KOPPED S.A.S.: confirmar derechos de uso comercial antes del lanzamiento real.

import { CATEGORY_COPY } from './brand-copy.js';
export const CATEGORIES = CATEGORY_COPY.map((c) => ({ id: c.id, name: c.label, title: c.title, blurb: c.tagline, aliases: c.aliases, gesture: c.gesture }));

export const TONE_FAMILIES = [
  { id: 'nude', name: 'Nude', hex: '#C9A08D' },
  { id: 'rosa', name: 'Rosa', hex: '#D89AAE' },
  { id: 'rojo', name: 'Rojo', hex: '#A3283C' },
  { id: 'cafe', name: 'Café', hex: '#7A4F3A' },
  { id: 'negro', name: 'Negro', hex: '#221F26' },
  { id: 'universal', name: 'Transparente', hex: '#ECE8EE' },
];

const IMG = 'public/lab/anik/';
const img = (file, alt) => ({ url: `${IMG}${file}.jpg`, altText: alt });

// Borrador con la voz BLASI. Se muestra con la etiqueta «Borrador» en la ficha.
const draft = (paras, facts) => `<p class="lab-draft-tag">Borrador de texto · pendiente de aprobación</p>${paras.map((t) => `<p>${t}</p>`).join('')}${facts?.length ? `<ul class="lab-facts">${facts.map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}`;

/**
 * Producto LAB. Cada variante (tono) lleva su propio SKU, foto e inventario de prueba.
 * `stock` del producto = suma de variantes (lo usan la tienda y los filtros).
 */
const product = (o) => {
  const tones = o.tones.map((t) => ({ stock: 10, ...t }));
  const images = tones.filter((t) => t.image).map((t) => t.image);
  return {
    placeholder: false, lab: true, testPrice: true, testStock: true,
    compareAt: null, ingredients: null, isNew: false, art: null,
    ...o, tones, images: o.images || images,
    stock: tones.reduce((s, t) => s + t.stock, 0),
  };
};

export const PRODUCTS = [
  product({
    id: 'anik-corrector-de-ojeras', handle: 'anik-corrector-de-ojeras',
    name: 'Corrector de Ojeras', brand: 'Ani-K Makeup', category: 'correctores', isNew: true,
    productType: 'Corrector', price: 32000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Para las ojeras de «sí dormí, te lo juro». El Corrector de Ojeras de Ani-K viene en frasco con tapa color mantequilla y aplicador de esponja, porque hasta el drama necesita buena puntería.',
      'Elige tu tono sin miedo: aquí el único que se equivoca de color es tu ex con sus excusas.',
    ], ['Contenido: 9 ml / 0.304 fl oz (según la etiqueta de la foto).', 'Etiqueta: «Corrector de ojeras · Concealer».']),
    tones: [
      { name: '00 Snow',  sku: 'LAB-ANIK-COR-00-SNOW',    hex: '#E9C9A6', family: 'nude', image: img('corrector-00-snow', 'Corrector de Ojeras Ani-K, tono 00 Snow') },
      { name: 'Tono sin nombre (00-1)', sku: 'LAB-ANIK-COR-00-1', hex: '#EEC59C', family: 'nude', image: img('corrector-00-1', 'Corrector de Ojeras Ani-K, foto 00-1 (tono por confirmar)'), pendingName: true },
      { name: 'Tono sin nombre (00-2)', sku: 'LAB-ANIK-COR-00-2', hex: '#D9AE82', family: 'nude', image: img('corrector-00-2', 'Corrector de Ojeras Ani-K, foto 00-2 (tono por confirmar)'), pendingName: true },
      { name: '01 Bone',  sku: 'LAB-ANIK-COR-01-BONE',    hex: '#C9976C', family: 'nude', image: img('corrector-01-bone', 'Corrector de Ojeras Ani-K, tono 01 Bone') },
      { name: '02 Radiant', sku: 'LAB-ANIK-COR-02-RADIANT', hex: '#B07C4E', family: 'nude', image: img('corrector-02-radiant', 'Corrector de Ojeras Ani-K, tono 02 Radiant') },
      { name: 'Tono sin nombre (02-1)', sku: 'LAB-ANIK-COR-02-1', hex: '#B07843', family: 'nude', image: img('corrector-02-1', 'Corrector de Ojeras Ani-K, foto 02-1 (tono por confirmar)'), pendingName: true },
      { name: '03 Honey', sku: 'LAB-ANIK-COR-03-HONEY',   hex: '#A2652F', family: 'cafe', image: img('corrector-03-honey', 'Corrector de Ojeras Ani-K, tono 03 Honey') },
      { name: '04 Ginger', sku: 'LAB-ANIK-COR-04-GINGER', hex: '#935728', family: 'cafe', image: img('corrector-04-ginger', 'Corrector de Ojeras Ani-K, tono 04 Ginger') },
      { name: 'Tono sin nombre (04-1)', sku: 'LAB-ANIK-COR-04-1', hex: '#8C542A', family: 'cafe', image: img('corrector-04-1', 'Corrector de Ojeras Ani-K, foto 04-1 (tono por confirmar)'), pendingName: true, stock: 3 },
      { name: 'Tono sin nombre (05)', sku: 'LAB-ANIK-COR-05', hex: '#6A3618', family: 'cafe', image: img('corrector-05', 'Corrector de Ojeras Ani-K, foto 05 (tono por confirmar)'), pendingName: true },
      { name: 'Tono sin nombre (06)', sku: 'LAB-ANIK-COR-06', hex: '#4E2814', family: 'cafe', image: img('corrector-06', 'Corrector de Ojeras Ani-K, foto 06 (tono por confirmar)'), pendingName: true, stock: 0 },
    ],
  }),
  product({
    id: 'anik-lip-serum-drippy-lips', handle: 'anik-lip-serum-drippy-lips',
    name: 'Lip Serum Drippy Lips', brand: 'Ani-K Makeup', category: 'labiales', isNew: true,
    productType: 'Lip serum', price: 30000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Labios jugosos, mensajes secos. El Lip Serum Drippy Lips llega en frasco transparente con tapa lila y un corazoncito, para que algo en tu vida sea dulce sin pedir nada a cambio.',
      'Cinco tonos, cero explicaciones. Cómprate el que te mire bonito.',
    ], ['Contenido: 4.5 ml / 0.15 fl oz (según la etiqueta de la foto).', 'Etiqueta: «Lip Serum · Drippy Lips».']),
    tones: [
      { name: 'Glass',    sku: 'LAB-ANIK-DRIP-01-GLASS',    hex: '#EDE7DB', family: 'universal', image: img('drippy-01-glass', 'Lip Serum Drippy Lips Ani-K, tono Glass') },
      { name: 'Rosario',  sku: 'LAB-ANIK-DRIP-02-ROSARIO',  hex: '#A06E6E', family: 'rosa', image: img('drippy-02-rosario', 'Lip Serum Drippy Lips Ani-K, tono Rosario') },
      { name: 'Rosewood', sku: 'LAB-ANIK-DRIP-03-ROSEWOOD', hex: '#8A5A50', family: 'rosa', image: img('drippy-03-rosewood', 'Lip Serum Drippy Lips Ani-K, tono Rosewood') },
      { name: 'Toffe',    sku: 'LAB-ANIK-DRIP-04-TOFFE',    hex: '#8A5E4A', family: 'cafe', image: img('drippy-04-toffe', 'Lip Serum Drippy Lips Ani-K, tono Toffe') },
      { name: 'Espresso', sku: 'LAB-ANIK-DRIP-05-ESPRESSO', hex: '#53413F', family: 'cafe', image: img('drippy-05-espresso', 'Lip Serum Drippy Lips Ani-K, tono Espresso') },
    ],
  }),
  product({
    id: 'anik-gloss-bonita', handle: 'anik-gloss-bonita',
    name: 'Gloss Bonita', brand: 'Ani-K Makeup', category: 'labiales',
    productType: 'Gloss', price: 24000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Brillo de labios para cuando la única relación tóxica permitida es con tu gloss. Tubo transparente, tapa plateada y tres personalidades: Angel, Diva y Kim.',
      'Elige según tu humor. O llévate las tres y dile a tu bolsillo que fue culpa nuestra.',
    ], ['Contenido: 2 g / 0.11 fl oz (según la etiqueta de la foto).', 'Etiqueta: «Lip Gloss · Brillo de labios».']),
    tones: [
      { name: 'Angel', sku: 'LAB-ANIK-GLOSS-ANGEL', hex: '#ECE8EE', family: 'universal', image: img('gloss-angel', 'Gloss Bonita Ani-K, tono Angel') },
      { name: 'Diva',  sku: 'LAB-ANIK-GLOSS-DIVA',  hex: '#E3B5B8', family: 'rosa', image: img('gloss-diva', 'Gloss Bonita Ani-K, tono Diva') },
      { name: 'Kim',   sku: 'LAB-ANIK-GLOSS-KIM',   hex: '#7A2B2E', family: 'rojo', image: img('gloss-kim', 'Gloss Bonita Ani-K, tono Kim'), stock: 3 },
    ],
  }),
  product({
    id: 'anik-pestanina-brown-paradise', handle: 'anik-pestanina-brown-paradise',
    name: 'Pestañina Brown Paradise', brand: 'Ani-K Makeup', category: 'pestaninas', isNew: true,
    productType: 'Pestañina', price: 35000,
    optionName: 'Versión',
    descriptionHtml: draft([
      'Café, como el que necesitas para responderle con calma. La Pestañina Brown Paradise viene en tubo color chocolate y es para las que quieren mirada intensa sin el negro de siempre.',
      'Dos versiones: la clásica y la que dice «a prueba de agua» en el nombre de su foto. Por él no se llora, pero por si acaso.',
    ], ['Contenido: 12 g / 0.42 oz (según la etiqueta de la foto).', 'Etiqueta: «Brown Paradise · Pestañina / Mascara».', 'La versión «A prueba de agua» se identifica solo por el nombre del archivo: confirmar con Ani-K.']),
    tones: [
      { name: 'Clásica', sku: 'LAB-ANIK-PEST-BROWN', hex: '#5A3A2C', family: 'cafe', image: img('pestanina-brown-paradise', 'Pestañina Brown Paradise Ani-K, versión clásica') },
      { name: 'A prueba de agua', sku: 'LAB-ANIK-PEST-BROWN-WP', hex: '#4A2E22', family: 'cafe', image: img('pestanina-brown-paradise-a-prueba-de-agua', 'Pestañina Brown Paradise Ani-K, versión a prueba de agua') },
    ],
  }),
  product({
    id: 'anik-pestanina-eternal-lash', handle: 'anik-pestanina-eternal-lash',
    name: 'Pestañina Eternal Lash', brand: 'Ani-K Makeup', category: 'pestaninas',
    productType: 'Pestañina', price: 35000,
    optionName: null,
    descriptionHtml: draft([
      '«Eterno» es una palabra muy grande para un hombre, pero perfecta para una pestañina. Tubo negro brillante con letras doradas: elegante, misteriosa y sin dramas.',
    ], ['Etiqueta: «Eternal Lash · Pestañina / Mascara».', 'Contenido neto: no se lee en la foto (por confirmar).']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-PEST-ETERNAL', hex: null, family: 'negro', image: img('pestanina-eternal-lash', 'Pestañina Eternal Lash Ani-K') }],
  }),
  product({
    id: 'anik-pestanina-flash-lash', handle: 'anik-pestanina-flash-lash',
    name: 'Pestañina Flash Lash', brand: 'Ani-K Makeup', category: 'pestaninas',
    productType: 'Pestañina', price: 35000,
    optionName: null,
    descriptionHtml: draft([
      'Rosada por fuera, peligrosa por dentro. La Pestañina Flash Lash viene en tubo rosa pastel con corazón holográfico, para pestañas que llegan antes que tú a la fiesta.',
    ], ['Etiqueta: «Flash Lash · Pestañina / Mascara».', 'Contenido neto: no se lee en la foto (por confirmar).']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-PEST-FLASH', hex: null, family: 'negro', image: img('pestanina-flash-lash', 'Pestañina Flash Lash Ani-K') }],
  }),
  product({
    id: 'anik-gel-fijador-cejas-freeze-babes', handle: 'anik-gel-fijador-cejas-freeze-babes',
    name: 'Gel Fijador de Cejas Freeze Babes', brand: 'Ani-K Makeup', category: 'cejas',
    productType: 'Fijador de cejas', price: 28000,
    optionName: null,
    descriptionHtml: draft([
      'Cejas en su lugar, aunque tu vida no lo esté. Freeze Babes viene en tubo dorado con cepillo, para que por lo menos algo en ti se quede quieto cuando él escribe «¿estás despierta?».',
    ], ['Contenido: 4.8 g / 0.16 oz (según la etiqueta de la foto).', 'Etiqueta: «Freeze Babes · Fijador de cejas».']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-CEJAS-FREEZE', hex: null, family: null, image: img('gel-cejas-freeze-babes', 'Gel Fijador de Cejas Freeze Babes Ani-K') }],
  }),
];

export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();

/** Variante elegida (o la primera). */
export const variantOf = (p, tone) => p?.tones?.find((t) => t.name === tone) || p?.tones?.[0] || null;
/** Foto de la línea del carrito: la del tono elegido, si existe. */
export const imageFor = (p, tone) => variantOf(p, tone)?.image || p?.images?.[0] || null;
/** ¿El producto tiene selector de tono/versión? (una sola variante «Única» = no). */
export const hasOptions = (p) => (p?.tones?.length || 0) > 1;
