import type { CartLine, LineConfig, Product } from './types';

/** RD$1,250 — separador de miles con coma, sin decimales. */
export function formatRD(amount: number): string {
  const n = Math.round(amount);
  const s = Math.abs(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${n < 0 ? '-' : ''}RD$${s}`;
}

export type DisplayPrice =
  | { kind: 'fixed'; amount: number }
  | { kind: 'from'; amount: number }
  | { kind: 'builder'; min: number; max: number }
  | { kind: 'consult' };

export function displayPrice(p: Product): DisplayPrice {
  if (p.builder) {
    const prices = p.builder.ingredients.map((i) => i.price);
    return { kind: 'builder', min: Math.min(...prices), max: Math.max(...prices) };
  }
  if (p.variants && p.variants.options.length) {
    const prices = p.variants.options.map((o) => o.price);
    const min = Math.min(...prices);
    const allSame = prices.every((x) => x === min);
    return allSame ? { kind: 'fixed', amount: min } : { kind: 'from', amount: min };
  }
  if (p.price === null) return { kind: 'consult' };
  return { kind: 'fixed', amount: p.price };
}

export function displayPriceText(p: Product): string {
  const d = displayPrice(p);
  switch (d.kind) {
    case 'fixed':
      return formatRD(d.amount);
    case 'from':
      return `Desde ${formatRD(d.amount)}`;
    case 'builder':
      return `${formatRD(d.min)}–${d.max} por ingrediente`;
    case 'consult':
      return 'Consultar precio';
  }
}

/** Devuelve la lista de problemas de una configuración; vacía = válida. */
export function validateConfig(p: Product, c: LineConfig): string[] {
  const errors: string[] = [];
  for (const g of p.choices ?? []) {
    const v = c.choices?.[g.id];
    if (!v) errors.push(`Elige ${g.label.toLowerCase()}.`);
    else if (!g.options.includes(v)) errors.push(`Opción de ${g.label.toLowerCase()} no válida.`);
  }
  if (p.variants) {
    if (!c.variantId) errors.push('Elige una preparación.');
    else if (!p.variants.options.some((o) => o.id === c.variantId)) errors.push('Preparación no válida.');
  }
  if (p.builder) {
    const ids = c.ingredients ?? [];
    const unique = new Set(ids);
    if (ids.length === 0) errors.push('Elige al menos un ingrediente.');
    if (unique.size !== ids.length) errors.push('Ingrediente repetido.');
    if (ids.length > p.builder.maxIngredients)
      errors.push(`Máximo ${p.builder.maxIngredients} ingredientes.`);
    if (ids.some((id) => !p.builder!.ingredients.some((i) => i.id === id)))
      errors.push('Ingrediente no válido.');
    if (!c.vinaigrette) errors.push('Elige una vinagreta.');
    else if (!p.builder.vinaigrettes.includes(c.vinaigrette)) errors.push('Vinagreta no válida.');
  }
  if (c.pendingOption && !p.pendingOption) errors.push('Opción no válida.');
  return errors;
}

/**
 * Precio unitario de una configuración.
 * `null` = precio a consultar (no se suma a ningún total).
 * La opción pendiente (`pendingOption`) NUNCA altera el precio.
 */
export function unitPrice(p: Product, c: LineConfig): number | null {
  if (p.builder) {
    // Interpretación a confirmar: total = suma de ingredientes, sin precio base ni recargo por vinagreta.
    return (c.ingredients ?? []).reduce((sum, id) => {
      const ing = p.builder!.ingredients.find((i) => i.id === id);
      return sum + (ing ? ing.price : 0);
    }, 0);
  }
  if (p.variants) {
    const v = p.variants.options.find((o) => o.id === c.variantId);
    return v ? v.price : null;
  }
  return p.price;
}

export function lineTotal(p: Product, line: Pick<CartLine, 'qty' | 'config'>): number | null {
  const u = unitPrice(p, line.config);
  return u === null ? null : u * line.qty;
}

export interface Totals {
  /** Suma de todo lo que tiene precio. */
  total: number;
  /** Unidades en el pedido. */
  count: number;
  /** Hay productos con precio a consultar → el total es parcial. */
  hasPending: boolean;
}

export function cartTotals(lines: CartLine[], find: (id: string) => Product | undefined): Totals {
  let total = 0;
  let count = 0;
  let hasPending = false;
  for (const l of lines) {
    const p = find(l.productId);
    if (!p) continue;
    count += l.qty;
    const t = lineTotal(p, l);
    if (t === null) hasPending = true;
    else total += t;
  }
  return { total, count, hasPending };
}

/** Descripción legible de la configuración (para el carrito y el mensaje). */
export function configDetails(p: Product, c: LineConfig): string[] {
  const out: string[] = [];
  for (const g of p.choices ?? []) {
    const v = c.choices?.[g.id];
    if (v) out.push(`${g.label}: ${v}`);
  }
  if (p.variants) {
    const v = p.variants.options.find((o) => o.id === c.variantId);
    if (v) out.push(v.label);
  }
  if (p.builder) {
    // En el orden de la carta, no en el orden interno.
    const chosen = new Set(c.ingredients ?? []);
    const names = p.builder.ingredients.filter((i) => chosen.has(i.id)).map((i) => i.label);
    if (names.length) out.push(`Ingredientes: ${names.join(', ')}`);
    if (c.vinaigrette) out.push(`Vinagreta: ${c.vinaigrette}`);
  }
  if (c.pendingOption && p.pendingOption) {
    out.push(`${p.pendingOption.label} (precio por confirmar)`);
  }
  return out;
}

/** Nombre sin ambigüedad para el carrito y el mensaje. */
export const orderName = (p: Product) => p.orderName ?? p.name;
