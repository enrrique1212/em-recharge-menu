import type { CartLine, LineConfig, Product } from './types';
import { validateConfig } from './pricing';

export const STORAGE_KEY = 'em-recharge:pedido:v1';
export const MAX_QTY = 99;

export interface CartState {
  lines: CartLine[];
  customerName: string;
  generalNote: string;
}

export const emptyCart: CartState = { lines: [], customerName: '', generalNote: '' };

/** Normaliza la configuración para que dos configuraciones iguales den la misma clave. */
export function normalizeConfig(c: LineConfig): LineConfig {
  const out: LineConfig = {};
  if (c.choices && Object.keys(c.choices).length) {
    out.choices = Object.fromEntries(
      Object.entries(c.choices)
        .filter(([, v]) => !!v)
        .sort(([a], [b]) => a.localeCompare(b)),
    );
  }
  if (c.variantId) out.variantId = c.variantId;
  if (c.ingredients && c.ingredients.length) out.ingredients = [...c.ingredients].sort();
  if (c.vinaigrette) out.vinaigrette = c.vinaigrette;
  if (c.pendingOption) out.pendingOption = true;
  return out;
}

/** Clave de agrupación: mismo producto + misma configuración + misma nota. */
export function lineKey(productId: string, config: LineConfig, note: string): string {
  return JSON.stringify([productId, normalizeConfig(config), note.trim()]);
}

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n) || 1));

export type CartAction =
  | { type: 'add'; productId: string; config: LineConfig; qty: number; note: string }
  | { type: 'setQty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'setNote'; key: string; note: string }
  | { type: 'setCustomer'; name: string }
  | { type: 'setGeneralNote'; note: string }
  | { type: 'clear' }
  | { type: 'replace'; state: CartState };

function mergeInto(lines: CartLine[], line: CartLine): CartLine[] {
  const idx = lines.findIndex((l) => l.key === line.key);
  if (idx === -1) return [...lines, line];
  const copy = [...lines];
  copy[idx] = { ...copy[idx], qty: clampQty(copy[idx].qty + line.qty) };
  return copy;
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const config = normalizeConfig(action.config);
      const note = action.note.trim();
      const line: CartLine = {
        key: lineKey(action.productId, config, note),
        productId: action.productId,
        qty: clampQty(action.qty),
        config,
        note,
      };
      return { ...state, lines: mergeInto(state.lines, line) };
    }
    case 'setQty':
      if (action.qty <= 0) return { ...state, lines: state.lines.filter((l) => l.key !== action.key) };
      return {
        ...state,
        lines: state.lines.map((l) => (l.key === action.key ? { ...l, qty: clampQty(action.qty) } : l)),
      };
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.key !== action.key) };
    case 'setNote': {
      const current = state.lines.find((l) => l.key === action.key);
      if (!current) return state;
      const newKey = lineKey(current.productId, current.config, action.note);
      const others = state.lines.filter((l) => l.key !== action.key);
      const twin = others.find((l) => l.key === newKey);
      if (twin) {
        // Si al cambiar la nota queda idéntica a otra línea, se agrupan.
        return {
          ...state,
          lines: state.lines
            .filter((l) => l.key !== action.key)
            .map((l) => (l.key === newKey ? { ...l, qty: clampQty(l.qty + current.qty) } : l)),
        };
      }
      return {
        ...state,
        lines: state.lines.map((l) => (l.key === action.key ? { ...l, note: action.note.trim().slice(0, 200), key: newKey } : l)),
      };
    }
    case 'setCustomer':
      return { ...state, customerName: action.name.slice(0, 60) };
    case 'setGeneralNote':
      return { ...state, generalNote: action.note.slice(0, 300) };
    case 'clear':
      return { ...emptyCart };
    case 'replace':
      return action.state;
  }
}

/** Lee el pedido guardado y descarta lo que ya no existe o no es válido. */
export function loadCart(raw: string | null, find: (id: string) => Product | undefined): CartState {
  if (!raw) return { ...emptyCart };
  try {
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.lines)) return { ...emptyCart };
    let lines: CartLine[] = [];
    for (const l of data.lines) {
      if (!l || typeof l.productId !== 'string') continue;
      const p = find(l.productId);
      if (!p) continue;
      const config = normalizeConfig(typeof l.config === 'object' && l.config ? l.config : {});
      if (validateConfig(p, config).length) continue;
      const note = typeof l.note === 'string' ? l.note.slice(0, 200) : '';
      const qty = clampQty(Number(l.qty));
      lines = mergeInto(lines, { key: lineKey(p.id, config, note), productId: p.id, qty, config, note });
    }
    return {
      lines,
      customerName: typeof data.customerName === 'string' ? data.customerName.slice(0, 60) : '',
      generalNote: typeof data.generalNote === 'string' ? data.generalNote.slice(0, 300) : '',
    };
  } catch {
    return { ...emptyCart };
  }
}

export function serializeCart(state: CartState): string {
  return JSON.stringify({ version: 1, ...state });
}
