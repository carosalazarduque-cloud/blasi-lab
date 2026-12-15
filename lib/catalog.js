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

  /* ---- Agregados el 2026-12-12 desde el PDF actualizado de Carolina (págs. 21–23 y 28–49) ---- */
  product({
    id: 'anik-kit-de-cejas', handle: 'anik-kit-de-cejas',
    name: 'Kit de Cejas', brand: 'Ani-K Makeup', category: 'cejas', isNew: true,
    productType: 'Kit de cejas', price: 38000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Cejas definidas, decisiones también. En la foto del Kit de Cejas se ven un pote de vidrio con producto, un compacto negro con polvo y un pincel de doble punta: todo lo que necesitas para que tus cejas digan lo que tú no te atreves.',
      'Tres tonos de café, porque hasta el drama tiene matices.',
    ], ['Etiqueta: «Eyebrow Kit · Kit de cejas».', 'Contenido neto: no se lee en la foto (por confirmar).', 'Lo que trae el kit se describe según la foto: confirmar con Ani-K.']),
    tones: [
      { name: '01 Light Brown',  sku: 'LAB-ANIK-KITCEJ-01', hex: '#88634D', family: 'cafe', image: img('kit-cejas-01-light-brown', 'Kit de Cejas Ani-K, tono 01 Light Brown') },
      { name: '02 Medium Brown', sku: 'LAB-ANIK-KITCEJ-02', hex: '#84604A', family: 'cafe', image: img('kit-cejas-02-medium-brown', 'Kit de Cejas Ani-K, tono 02 Medium Brown') },
      { name: '03 Dark Brown',   sku: 'LAB-ANIK-KITCEJ-03', hex: '#6C5545', family: 'cafe', image: img('kit-cejas-03-dark-brown', 'Kit de Cejas Ani-K, tono 03 Dark Brown') },
    ],
  }),
  product({
    id: 'anik-serum-blush-flushy-blushy', handle: 'anik-serum-blush-flushy-blushy',
    name: 'Serum Blush Flushy Blushy', brand: 'Ani-K Makeup', category: 'rubores', isNew: true,
    productType: 'Rubor líquido', price: 32000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Que te sonroje el blush, no sus mensajes. El Serum Blush Flushy Blushy viene en frasquito de vidrio esmerilado con tapa color durazno, cinco tonos y cero necesidad de que alguien te diga «qué linda estás hoy».',
    ], ['Contenido: 10 ml / 0.33 fl oz (según la etiqueta de la foto).', 'Etiqueta: «Flushy Blushy · Serum Blush».']),
    tones: [
      { name: '01 Pink Lemonade', sku: 'LAB-ANIK-FLUSHY-01', hex: '#F2A88F', family: 'rosa', image: img('flushy-01-pink-lemonade', 'Serum Blush Flushy Blushy Ani-K, tono 01 Pink Lemonade') },
      { name: '02 Tan line',      sku: 'LAB-ANIK-FLUSHY-02', hex: '#EE9C98', family: 'rosa', image: img('flushy-02-tan-line', 'Serum Blush Flushy Blushy Ani-K, tono 02 Tan line') },
      { name: '03 Toasty',        sku: 'LAB-ANIK-FLUSHY-03', hex: '#B9786C', family: 'nude', image: img('flushy-03-toasty', 'Serum Blush Flushy Blushy Ani-K, tono 03 Toasty') },
      { name: '04 That girl',     sku: 'LAB-ANIK-FLUSHY-04', hex: '#D8A19A', family: 'nude', image: img('flushy-04-that-girl', 'Serum Blush Flushy Blushy Ani-K, tono 04 That girl') },
      { name: '05 Berry me',      sku: 'LAB-ANIK-FLUSHY-05', hex: '#C9636B', family: 'rojo', image: img('flushy-05-berry-me', 'Serum Blush Flushy Blushy Ani-K, tono 05 Berry me') },
    ],
  }),
  product({
    id: 'anik-rubor-mineralizado', handle: 'anik-rubor-mineralizado',
    name: 'Rubor Mineralizado', brand: 'Ani-K Makeup', category: 'rubores',
    productType: 'Rubor en polvo', price: 30000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Marmoleado, brillante y más estable que tu situación sentimental. El Rubor Mineralizado viene en compacto negro con ventana transparente y cuatro tonos con nombre de cumplido: Sweet, Authentic, Cute y Lovely. Por fin alguien que te los dice.',
    ], ['Contenido: 4 g / 0.14 oz (según la etiqueta de la foto; se lee con dificultad, confirmar).', 'Etiqueta: «Mineralize Blush · Rubor mineralizado».']),
    tones: [
      { name: '01 Sweet',     sku: 'LAB-ANIK-RUBMIN-01', hex: '#E78392', family: 'rosa', image: img('rubor-mineral-01-sweet', 'Rubor Mineralizado Ani-K, tono 01 Sweet') },
      { name: '02 Authentic', sku: 'LAB-ANIK-RUBMIN-02', hex: '#EAA787', family: 'nude', image: img('rubor-mineral-02-authentic', 'Rubor Mineralizado Ani-K, tono 02 Authentic') },
      { name: '03 Cute',      sku: 'LAB-ANIK-RUBMIN-03', hex: '#DC7F70', family: 'rosa', image: img('rubor-mineral-03-cute', 'Rubor Mineralizado Ani-K, tono 03 Cute') },
      { name: '04 Lovely',    sku: 'LAB-ANIK-RUBMIN-04', hex: '#E59A7B', family: 'nude', image: img('rubor-mineral-04-lovely', 'Rubor Mineralizado Ani-K, tono 04 Lovely') },
    ],
  }),
  product({
    id: 'anik-rubor-bonita', handle: 'anik-rubor-bonita',
    name: 'Rubor Bonita', brand: 'Ani-K Makeup', category: 'rubores',
    productType: 'Rubor en polvo', price: 26000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Seis tonos con nombre de diva pop, porque tus mejillas también merecen su era. El Rubor Bonita viene en estuche cuadrado transparente con corazoncito: Taylor, Dua, Selena, Katy, Kitty y Becca. Escoge tu favorita y no le cuentes a las demás.',
    ], ['Contenido: 8 g / 0.28 oz (según la etiqueta de la foto).', 'Etiqueta: «Blush · Rubor».']),
    tones: [
      { name: '01 Taylor', sku: 'LAB-ANIK-RUBBON-01', hex: '#E45A56', family: 'rojo', image: img('rubor-bonita-01-taylor', 'Rubor Bonita Ani-K, tono 01 Taylor') },
      { name: '02 Dua',    sku: 'LAB-ANIK-RUBBON-02', hex: '#E7756A', family: 'rosa', image: img('rubor-bonita-02-dua', 'Rubor Bonita Ani-K, tono 02 Dua') },
      { name: '03 Selena', sku: 'LAB-ANIK-RUBBON-03', hex: '#ED816B', family: 'nude', image: img('rubor-bonita-03-selena', 'Rubor Bonita Ani-K, tono 03 Selena') },
      { name: '04 Katy',   sku: 'LAB-ANIK-RUBBON-04', hex: '#E35552', family: 'rojo', image: img('rubor-bonita-04-katy', 'Rubor Bonita Ani-K, tono 04 Katy') },
      { name: '05 Kitty',  sku: 'LAB-ANIK-RUBBON-05', hex: '#F36978', family: 'rosa', image: img('rubor-bonita-05-kitty', 'Rubor Bonita Ani-K, tono 05 Kitty') },
      { name: '06 Becca',  sku: 'LAB-ANIK-RUBBON-06', hex: '#C15B4F', family: 'rojo', image: img('rubor-bonita-06-becca', 'Rubor Bonita Ani-K, tono 06 Becca') },
    ],
  }),
  product({
    id: 'anik-polvo-suelto', handle: 'anik-polvo-suelto',
    name: 'Polvo Suelto', brand: 'Ani-K Makeup', category: 'polvos',
    productType: 'Polvo suelto', price: 30000,
    optionName: 'Tono',
    descriptionHtml: draft([
      'Para sellar el look y también la conversación con él. El Polvo Suelto viene en pote blanco redondo con corazón de color, y el nombre del tono va impreso en la tapa: Carlota, Scarlett o Confetti.',
      'Todo bajo control. Al menos la cara.',
    ], ['Etiqueta: «Loose Powder · Polvo facial suelto».', 'Las fotos muestran solo la tapa: el color del polvo no se ve (por confirmar).', 'Contenido neto: no se lee en la foto (por confirmar).']),
    tones: [
      { name: '01 Carlota',  sku: 'LAB-ANIK-POLVO-01', hex: null, family: null, image: img('polvo-suelto-01-carlota', 'Polvo Suelto Ani-K, tono 01 Carlota') },
      { name: '02 Scarlett', sku: 'LAB-ANIK-POLVO-02', hex: null, family: null, image: img('polvo-suelto-02-scarlett', 'Polvo Suelto Ani-K, tono 02 Scarlett') },
      { name: '03 Confetti', sku: 'LAB-ANIK-POLVO-03', hex: null, family: null, image: img('polvo-suelto-03-confetti', 'Polvo Suelto Ani-K, tono 03 Confetti') },
    ],
  }),
  product({
    id: 'anik-set-de-ojos', handle: 'anik-set-de-ojos',
    name: 'Set de Brochas para Ojos', brand: 'Ani-K Makeup', category: 'brochas',
    productType: 'Set de brochas', price: 45000,
    optionName: null,
    descriptionHtml: draft([
      'Cinco brochas para ojos, porque una sola nunca es suficiente (como las excusas de él). Mangos color chocolate con detalles rosa dorado y un cepillito para cejas incluido.',
    ], ['Se ven 5 piezas en la foto; códigos legibles: AK24, AK25, AK26 y AK27.', 'Qué es cada brocha: por confirmar con Ani-K.']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-BROCHA-SETOJOS', hex: null, family: null, image: img('brochas-set-de-ojos', 'Set de brochas para ojos Ani-K') }],
  }),
  product({
    id: 'anik-pincel-de-cejas-ak14', handle: 'anik-pincel-de-cejas-ak14',
    name: 'Pincel de Cejas AK14', brand: 'Ani-K Makeup', category: 'brochas',
    productType: 'Pincel', price: 15000,
    optionName: null,
    descriptionHtml: draft([
      'Doble punta, doble intención: cepillito de un lado, pincel del otro. Para dibujar las cejas con más precisión que la que él tuvo para explicar dónde estaba.',
    ], ['Referencia: AK14 (según el nombre en el PDF).']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-BROCHA-AK14', hex: null, family: null, image: img('pincel-cejas-ak14', 'Pincel de cejas Ani-K AK14') }],
  }),
  product({
    id: 'anik-brocha-base-ak2', handle: 'anik-brocha-base-ak2',
    name: 'Brocha para Base AK2', brand: 'Ani-K Makeup', category: 'brochas',
    productType: 'Brocha', price: 28000,
    optionName: null,
    descriptionHtml: draft([
      'La brocha que sí sabe difuminar: lo único que él nunca supo hacer con sus errores. Mango dorado, virola rosa metalizada y cerdas bicolor.',
    ], ['Referencia: AK2 (según el nombre en el PDF).']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-BROCHA-AK2', hex: null, family: null, image: img('brocha-base-ak2', 'Brocha para base Ani-K AK2') }],
  }),
  product({
    id: 'anik-mini-iconi-k-x-juanito', handle: 'anik-mini-iconi-k-x-juanito',
    name: 'Mini Iconi-k x Juanito', brand: 'Ani-K Makeup', category: 'brochas',
    productType: 'Brocha', price: 25000,
    optionName: null,
    descriptionHtml: draft([
      'Pequeña, rosada y con colaboración incluida: la brocha más tierna de esta lista. Cerdas color durazno y mango metalizado, para que hasta los retoques en el carro se vean con estilo.',
    ], ['Nombre tal como aparece en el PDF. Uso exacto de la brocha: por confirmar con Ani-K.']),
    tones: [{ name: 'Única', sku: 'LAB-ANIK-BROCHA-MINIICONIK', hex: null, family: null, image: img('brocha-mini-iconi-k-x-juanito', 'Brocha Mini Iconi-k x Juanito de Ani-K') }],
  }),
];

export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();

/** Variante elegida (o la primera). */
export const variantOf = (p, tone) => p?.tones?.find((t) => t.name === tone) || p?.tones?.[0] || null;
/** Foto de la línea del carrito: la del tono elegido, si existe. */
export const imageFor = (p, tone) => variantOf(p, tone)?.image || p?.images?.[0] || null;
/** ¿El producto tiene selector de tono/versión? (una sola variante «Única» = no). */
export const hasOptions = (p) => (p?.tones?.length || 0) > 1;
