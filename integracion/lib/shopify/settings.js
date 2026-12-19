// BLASI × Shopify — ajustes de la integración headless (BLASI es el frontend, Shopify el motor comercial).
//
// SEGURIDAD
//  · Aquí solo van valores PÚBLICOS. El «Storefront API access token» público está hecho para vivir en el
//    navegador (solo lee catálogo y crea carritos). NUNCA poner aquí el token de Admin API, claves secretas
//    ni contraseñas: esos van en variables de entorno de un servidor, jamás en GitHub.
//  · Dominio y token se leen de lib/config.js (CONFIG.shopify), que ya existía. Vacíos = sin conexión.
//
// CANDADOS (todos cerrados hasta que Carolina los autorice uno por uno):
import { CONFIG } from '../config.js';

export const SHOPIFY = {
  domain: CONFIG.shopify?.domain || '',            // ej. 'blasi-xxxx.myshopify.com'
  token: CONFIG.shopify?.storefrontToken || '',    // token PÚBLICO de Storefront API
  apiVersion: '2026-10',                           // versión estable de Storefront API (confirmar en el panel)

  // Precios: los decide Shopify, producto por producto. Un precio se muestra SOLO si el producto ya NO tiene la
  // etiqueta «precio-pendiente» y su precio es mayor que 0. Hoy todos la tienen → ningún precio se ve.
  // false = candado total (ningún precio, pase lo que pase en Shopify).
  showPrices: 'por-etiqueta',
  // Autorizado por Carolina (19-dic) SOLO en BLASI LAB, para la compra de prueba con el pago de prueba de Shopify
  // (Bogus Gateway: no cobra). La página oficial tiene su propio settings.js con realCheckout: false.
  realCheckout: true,
  realDiscounts: false,  // ⛔ los descuentos de BLASI PLAY siguen simulados

  pendingPriceTag: 'precio-pendiente', // etiqueta que llevan los productos importados sin precio comercial
  categoryTagPrefix: 'categoria-',     // etiqueta con la categoría BLASI (ej. categoria-labiales)
};

const DOMAIN_OK = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/;

/** Hay dominio y token públicos configurados (y el dominio es de Shopify: el token no se manda a otro lado). */
export const isConnected = () => Boolean(SHOPIFY.token && DOMAIN_OK.test(SHOPIFY.domain));
export const domainLooksValid = () => DOMAIN_OK.test(SHOPIFY.domain);
