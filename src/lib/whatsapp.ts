import type { CartLine, Product } from './types';
import { cartTotals, configDetails, formatRD, lineTotal, orderName } from './pricing';

/**
 * Normaliza un número para wa.me: solo dígitos, con código de país.
 * Números dominicanos de 10 dígitos (809/829/849) reciben el 1 delante.
 * Devuelve '' si no es válido.
 */
export function normalizePhone(input: string | undefined | null): string {
  if (!input) return '';
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 10 && /^(809|829|849)/.test(digits)) digits = `1${digits}`;
  if (!/^[1-9]\d{10,14}$/.test(digits)) return '';
  return digits;
}

export interface MessageOptions {
  businessName: string;
  customerName?: string;
  generalNote?: string;
}

export function buildOrderMessage(
  lines: CartLine[],
  find: (id: string) => Product | undefined,
  opts: MessageOptions,
): string {
  const out: string[] = [];
  out.push(`¡Hola, ${opts.businessName}! Quiero hacer este pedido:`);
  out.push('');
  let n = 0;
  for (const l of lines) {
    const p = find(l.productId);
    if (!p) continue;
    n += 1;
    const t = lineTotal(p, l);
    const price = t === null ? 'precio a consultar' : formatRD(t);
    out.push(`${n}. ${l.qty} × ${orderName(p)} — ${price}`);
    for (const d of configDetails(p, l.config)) out.push(`   • ${d}`);
    if (l.note.trim()) out.push(`   • Nota: ${l.note.trim()}`);
  }
  const totals = cartTotals(lines, find);
  out.push('');
  if (totals.hasPending && totals.total === 0) {
    out.push('Total: precio a consultar');
  } else if (totals.hasPending) {
    out.push(`Total parcial: ${formatRD(totals.total)}`);
    out.push('(Hay productos con precio a consultar.)');
  } else {
    out.push(`Total: ${formatRD(totals.total)}`);
  }
  const name = opts.customerName?.trim();
  const note = opts.generalNote?.trim();
  if (name || note) out.push('');
  if (name) out.push(`Nombre: ${name}`);
  if (note) out.push(`Nota: ${note}`);
  out.push('');
  out.push('Quedo atento/a a la confirmación. ¡Gracias!');
  return out.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const p = normalizePhone(phone);
  if (!p) return '';
  return `https://wa.me/${p}?text=${encodeURIComponent(message)}`;
}

export function buildInquiryMessage(businessName: string, productName: string): string {
  return `¡Hola, ${businessName}! Quisiera saber el precio de: ${productName}.`;
}
