/*
 * REGLAS DE PRECIO PROMOCIONAL (transparentes):
 * 1) products.precio_promo (si es_promo = true y > 0) es un PRECIO FINAL en Bs.
 * 2) promotions (activas y vigentes, por product_id):
 *    - type 'percent' -> value = % de descuento sobre price
 *    - cualquier otro (ej. 'price') -> value = PRECIO FINAL en Bs.
 * 3) Si hay varias fuentes, gana el precio más bajo.
 * 4) Solo se considera descuento si el precio final es menor que price.
 * 5) Si es_promo = true o hay promoción pero sin precio menor, solo se muestra el badge.
 */
const r2 = (n) => Math.round(n * 100) / 100

export function getPricing(product, promos) {
  const price = Number(product.price) || 0
  const mine = promos.filter((x) => x.product_id === product.id)
  let best = null
  let label = 'Promo'

  if (product.es_promo && Number(product.precio_promo) > 0) {
    best = Number(product.precio_promo)
  }
  for (const pr of mine) {
    const v = Number(pr.value)
    const candidate = pr.type === 'percent' ? price * (1 - v / 100) : v
    if (candidate >= 0 && (best === null || candidate < best)) {
      best = candidate
      label = pr.name || 'Promo'
    }
  }
  if (mine.length > 0 && best === null) label = mine[0].name || 'Promo'

  const hasDiscount = best !== null && best < price
  return {
    price,
    final: hasDiscount ? r2(best) : price,
    hasDiscount,
    isPromo: Boolean(product.es_promo) || mine.length > 0,
    label,
  }
}

export const bs = (n) => `Bs. ${Number(n).toFixed(2)}`
