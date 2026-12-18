/**
 * Pedido de EJEMPLO para la demo (datos ficticios).
 * Se arma con el mismo carrito y el mismo generador de mensajes que usa el menú real,
 * así el texto que se ve en la demo es exactamente el formato que recibirá el negocio.
 */
import { cartReducer, emptyCart, type CartState } from '../lib/cart';
import { findProduct } from '../data/menu';
import { buildOrderMessage } from '../lib/whatsapp';
import { cartTotals } from '../lib/pricing';
import { brandText } from '../config/text';

export function buildSampleOrder(): CartState {
  const steps = [
    { productId: 'sandwich-pollo', config: { choices: { pan: 'Baguette' } }, qty: 1, note: '' },
    { productId: 'batida-fresa', config: { variantId: 'leche' }, qty: 1, note: '' },
    { productId: 'batida-fresa', config: { variantId: 'proteina' }, qty: 1, note: '' },
    {
      productId: 'crea-tu-ensalada',
      config: {
        ingredients: ['lechuga', 'tomate-cherry', 'aguacate', 'maiz', 'almendras'],
        vinaigrette: 'Miel y mostaza',
      },
      qty: 1,
      note: 'La vinagreta aparte',
    },
    { productId: 'batida-gana-musculo', config: {}, qty: 1, note: '' },
  ];
  let s = emptyCart;
  for (const st of steps) s = cartReducer(s, { type: 'add', ...st });
  return cartReducer(s, { type: 'setCustomer', name: 'Cliente de ejemplo' });
}

export const sampleOrder = buildSampleOrder();

export const sampleMessage = buildOrderMessage(sampleOrder.lines, findProduct, {
  businessName: brandText.name,
  customerName: sampleOrder.customerName,
  generalNote: sampleOrder.generalNote,
});

export const sampleTotals = cartTotals(sampleOrder.lines, findProduct);
