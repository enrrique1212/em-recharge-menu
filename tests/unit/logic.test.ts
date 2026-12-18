import { describe, expect, it } from 'vitest';
import { findProduct, menu, allProducts } from '../../src/data/menu';
import { cartTotals, displayPriceText, formatRD, unitPrice, validateConfig, configDetails } from '../../src/lib/pricing';
import { cartReducer, emptyCart, loadCart, serializeCart, lineKey, type CartState } from '../../src/lib/cart';
import { filterMenu, normalize } from '../../src/lib/search';
import { buildOrderMessage, buildWhatsAppUrl, normalizePhone } from '../../src/lib/whatsapp';

const P = (id: string) => {
  const p = findProduct(id);
  if (!p) throw new Error(`no existe ${id}`);
  return p;
};
const add = (s: CartState, productId: string, config = {}, qty = 1, note = '') =>
  cartReducer(s, { type: 'add', productId, config, qty, note });

describe('datos del menú', () => {
  it('ningún precio es 0 y los ids son únicos', () => {
    const ids = new Set<string>();
    for (const p of allProducts) {
      expect(p.price).not.toBe(0);
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      for (const o of p.variants?.options ?? []) expect(o.price).toBeGreaterThan(0);
    }
  });
  it('tiene las 8 categorías en orden', () => {
    expect(menu.map((c) => c.navLabel)).toEqual([
      'Sándwiches', 'Ensaladas', 'Crea tu ensalada', 'Waffles', 'Jugos', 'Batidas', 'Especiales', 'Café',
    ]);
  });
  it('la tostada de aguacate no tiene selector de pan', () => {
    expect(P('tostada-aguacate').choices).toBeUndefined();
    expect(P('sandwich-pollo').choices?.[0].options).toEqual(['Baguette', 'Pan de molde integral', 'Wraps']);
  });
  it('las batidas especiales sin precio quedan en null', () => {
    expect(P('batida-gana-musculo').price).toBeNull();
    expect(P('batida-pierde-grasa').price).toBeNull();
  });
});

describe('precios', () => {
  it('formatea RD$', () => {
    expect(formatRD(250)).toBe('RD$250');
    expect(formatRD(1250)).toBe('RD$1,250');
    expect(formatRD(1234567)).toBe('RD$1,234,567');
  });
  it('muestra "Desde" con variantes y "Consultar precio" sin precio', () => {
    expect(displayPriceText(P('batida-fresa'))).toBe('Desde RD$150');
    expect(displayPriceText(P('batida-frutos-bosque'))).toBe('Desde RD$200');
    expect(displayPriceText(P('batida-gana-musculo'))).toBe('Consultar precio');
    expect(displayPriceText(P('espresso'))).toBe('RD$50');
  });
  it('precio de variantes de batida', () => {
    const p = P('batida-frutos-bosque');
    expect(unitPrice(p, { variantId: 'leche' })).toBe(200);
    expect(unitPrice(p, { variantId: 'yogurt' })).toBe(250);
    expect(unitPrice(p, { variantId: 'proteina' })).toBe(300);
  });
  it('sándwich exige pan y no cobra por él', () => {
    const p = P('sandwich-atun');
    expect(validateConfig(p, {})).not.toHaveLength(0);
    expect(validateConfig(p, { choices: { pan: 'Wraps' } })).toHaveLength(0);
    expect(validateConfig(p, { choices: { pan: 'Pan sobao' } })).not.toHaveLength(0);
    expect(unitPrice(p, { choices: { pan: 'Wraps' } })).toBe(350);
  });
  it('crea tu ensalada: suma de ingredientes, sin cobrar vinagreta', () => {
    const p = P('crea-tu-ensalada');
    const c = { ingredients: ['lechuga', 'maiz', 'pepino-persa'], vinaigrette: 'Balsámico' };
    expect(validateConfig(p, c)).toHaveLength(0);
    expect(unitPrice(p, c)).toBe(50 + 30 + 40);
    expect(unitPrice(p, { ...c, vinaigrette: 'Asiática' })).toBe(120);
  });
  it('crea tu ensalada: no vacía, máximo 6, sin repetir, vinagreta obligatoria', () => {
    const p = P('crea-tu-ensalada');
    expect(validateConfig(p, { ingredients: [], vinaigrette: 'Balsámico' })).not.toHaveLength(0);
    const seven = ['lechuga', 'tomate', 'tomate-cherry', 'pepino-persa', 'cebolla-morada', 'aguacate', 'maiz'];
    expect(validateConfig(p, { ingredients: seven, vinaigrette: 'Balsámico' })).not.toHaveLength(0);
    expect(validateConfig(p, { ingredients: seven.slice(0, 6), vinaigrette: 'Balsámico' })).toHaveLength(0);
    expect(validateConfig(p, { ingredients: ['maiz', 'maiz'], vinaigrette: 'Balsámico' })).not.toHaveLength(0);
    expect(validateConfig(p, { ingredients: ['maiz'] })).not.toHaveLength(0);
  });
  it('la opción ambigua +1 scoop no altera el precio', () => {
    const p = P('batida-energia');
    expect(unitPrice(p, {})).toBe(350);
    expect(unitPrice(p, { pendingOption: true })).toBe(350);
    expect(configDetails(p, { pendingOption: true })).toEqual(['+1 scoop de proteína (precio por confirmar)']);
  });
});

describe('carrito', () => {
  it('agrupa solo configuraciones idénticas', () => {
    let s = add(emptyCart, 'sandwich-pollo', { choices: { pan: 'Baguette' } });
    s = add(s, 'sandwich-pollo', { choices: { pan: 'Baguette' } }, 2);
    s = add(s, 'sandwich-pollo', { choices: { pan: 'Wraps' } });
    s = add(s, 'sandwich-pollo', { choices: { pan: 'Baguette' } }, 1, 'sin tomate');
    expect(s.lines).toHaveLength(3);
    expect(s.lines[0].qty).toBe(3);
  });
  it('ingredientes en distinto orden son la misma ensalada', () => {
    let s = add(emptyCart, 'crea-tu-ensalada', { ingredients: ['maiz', 'lechuga'], vinaigrette: 'Balsámico' });
    s = add(s, 'crea-tu-ensalada', { ingredients: ['lechuga', 'maiz'], vinaigrette: 'Balsámico' });
    expect(s.lines).toHaveLength(1);
    expect(s.lines[0].qty).toBe(2);
  });
  it('dos variantes distintas de batida son líneas distintas y el total es correcto', () => {
    let s = add(emptyCart, 'batida-fresa', { variantId: 'leche' });
    s = add(s, 'batida-fresa', { variantId: 'proteina' }, 2);
    expect(s.lines).toHaveLength(2);
    expect(cartTotals(s.lines, findProduct)).toEqual({ total: 150 + 460, count: 3, hasPending: false });
  });
  it('cambia cantidades, elimina con 0 y vacía', () => {
    let s = add(emptyCart, 'espresso');
    const key = s.lines[0].key;
    s = cartReducer(s, { type: 'setQty', key, qty: 4 });
    expect(cartTotals(s.lines, findProduct).total).toBe(200);
    s = cartReducer(s, { type: 'setQty', key, qty: 0 });
    expect(s.lines).toHaveLength(0);
    s = add(add(s, 'espresso'), 'mocaccino');
    s = cartReducer(s, { type: 'clear' });
    expect(s.lines).toHaveLength(0);
  });
  it('limita la cantidad a 99', () => {
    const s = add(emptyCart, 'espresso', {}, 500);
    expect(s.lines[0].qty).toBe(99);
  });
  it('al editar la nota y quedar igual a otra línea, se agrupan', () => {
    let s = add(emptyCart, 'espresso', {}, 1, 'doble');
    s = add(s, 'espresso', {}, 2, '');
    const first = s.lines[0].key;
    s = cartReducer(s, { type: 'setNote', key: first, note: '  ' });
    expect(s.lines).toHaveLength(1);
    expect(s.lines[0].qty).toBe(3);
  });
  it('productos sin precio nunca suman RD$0 a un total cerrado', () => {
    let s = add(emptyCart, 'batida-gana-musculo');
    s = add(s, 'espresso');
    const t = cartTotals(s.lines, findProduct);
    expect(t.total).toBe(50);
    expect(t.hasPending).toBe(true);
  });
  it('la opción +1 scoop no altera el total', () => {
    const a = add(emptyCart, 'batida-energia', { pendingOption: true });
    const b = add(emptyCart, 'batida-energia', {});
    expect(cartTotals(a.lines, findProduct).total).toBe(350);
    expect(cartTotals(b.lines, findProduct).total).toBe(350);
    expect(a.lines[0].key).not.toBe(b.lines[0].key);
  });
  it('guarda y recupera; descarta lo inválido', () => {
    let s = add(emptyCart, 'sandwich-pollo', { choices: { pan: 'Wraps' } }, 2, 'sin cebolla');
    s = cartReducer(s, { type: 'setCustomer', name: 'Ana' });
    const restored = loadCart(serializeCart(s), findProduct);
    expect(restored).toEqual(s);
    const broken = JSON.stringify({
      lines: [
        { productId: 'no-existe', qty: 1, config: {} },
        { productId: 'sandwich-pollo', qty: 1, config: {} },
        { productId: 'espresso', qty: -3, config: {}, note: '' },
      ],
    });
    const r = loadCart(broken, findProduct);
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].qty).toBe(1);
    expect(loadCart('{no es json', findProduct).lines).toEqual([]);
    expect(loadCart(null, findProduct).lines).toEqual([]);
  });
  it('la clave ignora espacios de la nota', () => {
    expect(lineKey('espresso', {}, ' hola ')).toBe(lineKey('espresso', {}, 'hola'));
  });
});

describe('búsqueda', () => {
  it('normaliza tildes y mayúsculas', () => {
    expect(normalize('  MELÓN  Piñones ')).toBe('melon pinones');
  });
  it('encuentra con y sin tildes, por nombre e ingrediente', () => {
    const names = (q: string) => filterMenu(menu, q).flatMap((c) => c.products.map((p) => p.name));
    expect(names('melon')).toContain('Melón');
    expect(names('MELÓN')).toContain('Melón');
    expect(names('atun')).toEqual(expect.arrayContaining(['Sándwich de atún', 'Taco Tuna Salad']));
    expect(names('canela')).toEqual(expect.arrayContaining(['Batida Pierde Grasa', 'Batida de Energía']));
    expect(names('pinones')).toContain('Crea tu ensalada');
    expect(names('xyzxyz')).toEqual([]);
    expect(filterMenu(menu, '')).toBe(menu);
  });
});

describe('mensaje de WhatsApp', () => {
  it('valida números', () => {
    expect(normalizePhone('')).toBe('');
    expect(normalizePhone('809-555-1234')).toBe('18095551234');
    expect(normalizePhone('+1 (829) 555 1234')).toBe('18295551234');
    expect(normalizePhone('123')).toBe('');
    expect(buildWhatsAppUrl('', 'hola')).toBe('');
  });
  it('arma un mensaje legible con tildes, variantes, ensalada, notas y total', () => {
    let s = add(emptyCart, 'sandwich-atun', { choices: { pan: 'Pan de molde integral' } }, 2, 'sin cebolla');
    s = add(s, 'batida-lechosa', { variantId: 'yogurt' });
    s = add(s, 'crea-tu-ensalada', { ingredients: ['pinones', 'lechuga'], vinaigrette: 'Limón y hierbas' });
    const msg = buildOrderMessage(s.lines, findProduct, {
      businessName: 'EM Recharge',
      customerName: 'José Peña',
    });
    expect(msg).toBe(
      [
        '¡Hola, EM Recharge! Quiero hacer este pedido:',
        '',
        '1. 2 × Sándwich de atún — RD$700',
        '   • Pan: Pan de molde integral',
        '   • Nota: sin cebolla',
        '2. 1 × Batida de lechosa — RD$200',
        '   • Con yogurt',
        '3. 1 × Crea tu ensalada — RD$100',
        '   • Ingredientes: Lechuga, Piñones',
        '   • Vinagreta: Limón y hierbas',
        '',
        'Total: RD$1,000',
        '',
        'Nombre: José Peña',
        '',
        'Quedo atento/a a la confirmación. ¡Gracias!',
      ].join('\n'),
    );
    const url = buildWhatsAppUrl('18095551234', msg);
    expect(url.startsWith('https://wa.me/18095551234?text=')).toBe(true);
    expect(decodeURIComponent(url.split('text=')[1])).toBe(msg);
    expect(url).toContain('%0A');
    expect(url).not.toMatch(/[ \n]/);
  });
  it('marca el total como parcial cuando hay precios a consultar', () => {
    let s = add(emptyCart, 'batida-pierde-grasa');
    s = add(s, 'batida-energia', { pendingOption: true });
    const msg = buildOrderMessage(s.lines, findProduct, { businessName: 'EM Recharge' });
    expect(msg).toContain('1. 1 × Batida Pierde Grasa — precio a consultar');
    expect(msg).toContain('   • +1 scoop de proteína (precio por confirmar)');
    expect(msg).toContain('Total parcial: RD$350');
    expect(msg).not.toContain('RD$0');
  });
  it('si todo es a consultar, el total no aparece como RD$0', () => {
    const s = add(emptyCart, 'batida-gana-musculo', {}, 2);
    const msg = buildOrderMessage(s.lines, findProduct, { businessName: 'EM Recharge' });
    expect(msg).toContain('Total: precio a consultar');
    expect(msg).not.toContain('RD$0');
  });
});
