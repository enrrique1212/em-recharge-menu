/** Precio en pesos dominicanos. `null` = precio pendiente / a consultar (nunca 0). */
export type Price = number | null;

/** Elección sin costo (por ejemplo, el tipo de pan). */
export interface ChoiceGroup {
  id: string;
  label: string;
  options: string[];
}

/** Variante con precio propio (por ejemplo, batida con leche / yogurt / proteína). */
export interface VariantOption {
  id: string;
  label: string;
  price: number;
}

export interface VariantGroup {
  label: string;
  options: VariantOption[];
}

/**
 * Opción que aparece en la carta pero cuyo precio no está claro.
 * Se puede pedir como nota, pero nunca cambia el total.
 */
export interface PendingOption {
  id: string;
  label: string;
  detail: string;
}

export interface BuilderIngredient {
  id: string;
  label: string;
  price: number;
  /** Color decorativo para el bowl ilustrado. */
  color: string;
}

export interface BuilderConfig {
  maxIngredients: number;
  ingredients: BuilderIngredient[];
  vinaigrettes: string[];
}

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Product {
  id: string;
  name: string;
  /** Nombre completo para el pedido y WhatsApp cuando `name` es corto (ej. "Fresa" → "Batida de fresa"). */
  orderName?: string;
  /** Texto corto opcional (solo si viene de la carta). */
  description?: string;
  ingredients?: string[];
  /** Precio fijo. Si el producto tiene variantes o es la ensalada personalizable, queda `null`. */
  price: Price;
  /** Dato informativo de la carta, por ejemplo "680 cal según la carta". */
  note?: string;
  choices?: ChoiceGroup[];
  variants?: VariantGroup;
  pendingOption?: PendingOption;
  builder?: BuilderConfig;
  /** Color decorativo para la presentación tipográfica. */
  accent?: string;
  image?: ProductImage;
}

export type SectionLayout =
  | 'rows'
  | 'feature'
  | 'builder'
  | 'spotlight'
  | 'tiles'
  | 'matrix'
  | 'dark'
  | 'list';

export interface Category {
  id: string;
  name: string;
  /** Nombre corto para la barra de categorías. */
  navLabel: string;
  kicker?: string;
  layout: SectionLayout;
  products: Product[];
}

/** Configuración elegida por el cliente para una línea del pedido. */
export interface LineConfig {
  /** id del grupo → opción elegida */
  choices?: Record<string, string>;
  variantId?: string;
  ingredients?: string[];
  vinaigrette?: string;
  pendingOption?: boolean;
}

export interface CartLine {
  key: string;
  productId: string;
  qty: number;
  config: LineConfig;
  note: string;
}
