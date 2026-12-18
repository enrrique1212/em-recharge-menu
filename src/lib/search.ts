import type { Category, Product } from './types';

/** Minúsculas y sin tildes: "Piñones" → "pinones", "MELÓN" → "melon". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function haystack(category: Category, p: Product): string {
  const parts = [p.name, p.description ?? '', ...(p.ingredients ?? [])];
  if (category.layout === 'tiles' || category.layout === 'matrix') {
    // "jugo de fresa", "batida de guineo"
    parts.push(`${category.navLabel} ${p.name}`);
  }
  if (p.variants) parts.push(...p.variants.options.map((o) => o.label));
  if (p.builder) {
    parts.push(...p.builder.ingredients.map((i) => i.label), ...p.builder.vinaigrettes, 'ensalada');
  }
  if (p.choices) parts.push(...p.choices.flatMap((g) => g.options));
  return normalize(parts.join(' | '));
}

export function productMatches(category: Category, p: Product, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const h = haystack(category, p);
  return q.split(' ').every((word) => h.includes(word));
}

export function filterMenu(menu: Category[], query: string): Category[] {
  if (!normalize(query)) return menu;
  return menu
    .map((c) => ({ ...c, products: c.products.filter((p) => productMatches(c, p, query)) }))
    .filter((c) => c.products.length > 0);
}
