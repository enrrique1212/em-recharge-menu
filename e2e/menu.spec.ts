import { expect, test, type Page } from '@playwright/test';

const WA = 'http://localhost:4174';

/** Abre el producto por su nombre visible en el menú. */
async function openProduct(page: Page, name: RegExp | string) {
  await page.getByRole('button', { name }).first().click();
  await expect(page.getByTestId('product-sheet')).toBeVisible();
}
const sheet = (page: Page) => page.getByTestId('product-sheet');
const cart = (page: Page) => page.getByTestId('cart-panel');

async function addFromSheet(page: Page) {
  await sheet(page).getByRole('button', { name: /Añadir (al pedido|para consultar)/ }).click();
  await expect(sheet(page)).toBeHidden();
}
async function openCart(page: Page) {
  await page.getByTestId('header-cart').click();
  await expect(cart(page)).toBeVisible();
}
async function cartFootTotal(page: Page) {
  return (await cart(page).locator('.cart-foot .foot-price').innerText()).replace(/\s+/g, ' ').trim();
}

let errors: string[] = [];
test.beforeEach(async ({ page, javaScriptEnabled }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`);
  });
  // Nunca salir a internet (ni a WhatsApp).
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  if (!javaScriptEnabled) return;
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Recarga tu día.');
});
test.afterEach(() => {
  expect(errors, 'la consola debe estar limpia').toEqual([]);
});

test('sándwich con pan: exige pan, cantidad, nota y total', async ({ page }) => {
  await openProduct(page, /Sándwich de pollo/);
  await sheet(page).getByRole('button', { name: 'Añadir al pedido' }).click();
  await expect(sheet(page).getByRole('alert')).toContainText('Elige tu pan');
  await sheet(page).getByText('Wraps', { exact: true }).click();
  await sheet(page).getByRole('button', { name: 'Sumar uno' }).click();
  await expect(sheet(page).locator('.foot-price')).toContainText('RD$600');
  await sheet(page).getByLabel(/Nota para este producto/).fill('Sin tomate, por favor');
  await addFromSheet(page);
  await expect(page.getByTestId('header-cart')).toHaveAccessibleName('Ver pedido, 2 productos');
  await openCart(page);
  const line = cart(page).getByTestId('cart-line');
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('Pan: Wraps');
  await expect(line).toContainText('Sin tomate, por favor');
  await expect(line).toContainText('RD$600');
});

test('la tostada de aguacate no pide pan', async ({ page }) => {
  await openProduct(page, /Tostada de aguacate/);
  await expect(sheet(page).getByText('Escoge tu pan')).toHaveCount(0);
  await addFromSheet(page);
});

test('dos variantes distintas de batida, cambiar cantidades e importes', async ({ page }) => {
  await page.getByRole('button', { name: 'Batida de Fresa con leche, RD$150' }).click();
  await expect(sheet(page).getByRole('radio', { name: /Con leche/ })).toBeChecked();
  await addFromSheet(page);
  await page.getByRole('button', { name: 'Batida de Fresa con proteína, RD$230' }).click();
  await addFromSheet(page);
  await openCart(page);
  await expect(cart(page).getByTestId('cart-line')).toHaveCount(2);
  expect(await cartFootTotal(page)).toContain('RD$380');
  await cart(page).getByRole('group', { name: 'Cantidad de Batida de fresa' }).first().getByRole('button', { name: 'Sumar uno' }).click();
  await expect.poll(() => cartFootTotal(page)).toContain('RD$530');
  await cart(page).getByRole('button', { name: 'Eliminar Batida de fresa' }).last().click();
  await expect(cart(page).getByTestId('cart-line')).toHaveCount(1);
  await expect.poll(() => cartFootTotal(page)).toContain('RD$300');
});

test('configuraciones idénticas se agrupan', async ({ page }) => {
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Batida de Guineo con yogurt, RD$200' }).click();
    await addFromSheet(page);
  }
  await openCart(page);
  await expect(cart(page).getByTestId('cart-line')).toHaveCount(1);
  expect(await cartFootTotal(page)).toContain('RD$400');
});

test('crea tu ensalada: máximo 6, desmarcar, vinagreta y total', async ({ page }) => {
  await page.getByRole('button', { name: /Arma tu ensalada/ }).click();
  const s = sheet(page);
  await expect(s.getByText('0 de 6 ingredientes')).toBeVisible();
  // no se permite ensalada vacía
  await s.getByRole('button', { name: 'Añadir al pedido' }).click();
  await expect(s.getByText('Elige al menos un ingrediente.', { exact: true })).toBeVisible();
  for (const id of ['lechuga', 'tomate-cherry', 'pepino-persa', 'cebolla-morada', 'maiz', 'zanahoria']) {
    await s.getByTestId(`ing-${id}`).click();
  }
  await expect(s.getByText('6 de 6 ingredientes')).toBeVisible();
  await expect(s.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');
  // 7º ingrediente bloqueado
  await s.getByTestId('ing-almendras').click({ force: true });
  await expect(s.getByText('Ya tienes 6 ingredientes. Quita uno para cambiarlo.')).toBeVisible();
  await expect(s.getByTestId('ing-almendras')).toHaveAttribute('aria-pressed', 'false');
  await expect(s.getByText('6 de 6 ingredientes')).toBeVisible();
  // 50 + 50 + 40 + 30 + 30 + 30
  await expect(s.locator('.foot-price')).toContainText('RD$230');
  // cambiar ingredientes
  await s.getByTestId('ing-maiz').click();
  await s.getByTestId('ing-almendras').click();
  await expect(s.locator('.foot-price')).toContainText('RD$250');
  await s.getByRole('button', { name: 'Añadir al pedido' }).click();
  await expect(s.getByText('Elige tu vinagreta.', { exact: true })).toBeVisible();
  await s.getByText('Asiática', { exact: true }).click();
  await expect(s.locator('.foot-price')).toContainText('RD$250');
  await addFromSheet(page);
  await openCart(page);
  const line = cart(page).getByTestId('cart-line');
  await expect(line).toContainText('Ingredientes: Lechuga, Tomate cherry, Pepino persa, Cebolla morada, Zanahoria, Almendras');
  await expect(line).toContainText('Vinagreta: Asiática');
  await expect(line).toContainText('RD$250');
});

test('búsqueda con y sin tildes, vacía y limpiar', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Buscar en el menú' });
  await search.fill('melon');
  await expect(page.getByRole('button', { name: /Jugo de Melón/ })).toBeVisible();
  await expect(page.locator('.menu-section')).toHaveCount(1);
  await search.fill('MELÓN');
  await expect(page.getByRole('button', { name: /Jugo de Melón/ })).toBeVisible();
  await search.fill('atun');
  await expect(page.getByRole('button', { name: /Sándwich de atún/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Taco Tuna Salad/ })).toBeVisible();
  await search.fill('canela');
  await expect(page.getByRole('button', { name: /Batida Pierde Grasa/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Batida de Energía/ })).toBeVisible();
  await search.fill('zzzz');
  await expect(page.getByText('No encontramos “zzzz”')).toBeVisible();
  await page.getByRole('button', { name: 'fresa' }).click();
  await expect(search).toHaveValue('fresa');
  await page.getByRole('button', { name: 'Limpiar búsqueda' }).click();
  await expect(search).toHaveValue('');
  await expect(page.locator('.menu-section')).toHaveCount(8);
});

test('recargar recupera el pedido y se puede vaciar', async ({ page }) => {
  await openProduct(page, /Espresso/);
  await sheet(page).getByRole('button', { name: 'Sumar uno' }).click();
  await addFromSheet(page);
  await page.reload();
  await expect(page.getByTestId('header-cart')).toHaveAccessibleName('Ver pedido, 2 productos');
  await openCart(page);
  expect(await cartFootTotal(page)).toContain('RD$100');
  await cart(page).getByRole('button', { name: 'Vaciar pedido' }).click();
  await cart(page).getByRole('button', { name: 'Sí, vaciar' }).click();
  await expect(cart(page).getByText('Tu pedido está vacío')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('header-cart')).toHaveAccessibleName('Ver pedido, vacío');
});

test('teclado: abrir, foco atrapado, Escape y devolución de foco', async ({ page }) => {
  const trigger = page.getByRole('button', { name: /Derretido de queso/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toBeHidden();
  await expect(trigger).toBeFocused();
  // carrito con teclado
  await page.getByTestId('header-cart').focus();
  await page.keyboard.press('Enter');
  await expect(cart(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(cart(page)).toBeHidden();
  await expect(page.getByTestId('header-cart')).toBeFocused();
});

test('sin número: no hay enlace a WhatsApp y se puede copiar el resumen', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openProduct(page, /Mocaccino/);
  await addFromSheet(page);
  await openCart(page);
  await expect(cart(page).getByTestId('wa-link')).toHaveCount(0);
  await expect(cart(page).getByTestId('no-contact')).toContainText('aún no está disponible');
  await expect(cart(page)).toContainText('La disponibilidad y el pedido se confirman por WhatsApp.');
  await cart(page).getByTestId('copy-summary').click();
  await expect(cart(page).getByTestId('copy-summary')).toHaveText(/Resumen copiado/);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain('1. 1 × Mocaccino — RD$150');
  expect(clip).toContain('Total: RD$150');
});

test('productos sin precio nunca como RD$0; total parcial', async ({ page }) => {
  await openProduct(page, /Batida Gana Músculo/);
  await expect(sheet(page)).toContainText('680 cal según la carta');
  await expect(sheet(page).locator('.foot-price')).toContainText('Precio a consultar');
  await addFromSheet(page);
  await expect(page.getByTestId('floating-cart')).toContainText('Precio a consultar');
  await expect(page.getByTestId('floating-cart')).not.toContainText('RD$0');
  await openCart(page);
  expect(await cartFootTotal(page)).toContain('Precio a consultar');
  expect(await cartFootTotal(page)).not.toContain('RD$0');
  await page.keyboard.press('Escape');
  await openProduct(page, /Espresso/);
  await addFromSheet(page);
  await openCart(page);
  expect(await cartFootTotal(page)).toContain('Total parcial');
  expect(await cartFootTotal(page)).toContain('RD$50');
  await expect(cart(page).getByTestId('cart-line').first()).toContainText('Precio a consultar');
  await expect(cart(page)).toContainText('No incluye los productos con precio a consultar.');
  expect(await cart(page).innerText()).not.toMatch(/RD\$0(?!\d)/);
});

test('la opción +1 scoop de proteína no altera el total', async ({ page }) => {
  await openProduct(page, /Batida de Energía/);
  await expect(sheet(page).locator('.foot-price')).toContainText('RD$350');
  await sheet(page).getByText('+1 scoop de proteína').click();
  await expect(sheet(page).getByText('Por confirmar', { exact: true })).toBeVisible();
  await expect(sheet(page).locator('.foot-price')).toContainText('RD$350');
  await addFromSheet(page);
  await openCart(page);
  await expect(cart(page).getByTestId('cart-line')).toContainText('+1 scoop de proteína (precio por confirmar)');
  expect(await cartFootTotal(page)).toContain('RD$350');
  expect(await cartFootTotal(page)).not.toContain('375');
});

test('sin scroll horizontal y la barra flotante no tapa el final', async ({ page }) => {
  await openProduct(page, /Espresso/);
  await addFromSheet(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  const bar = await page.getByTestId('floating-cart').boundingBox();
  const last = await page.locator('.footer-small').boundingBox();
  expect(bar && last).toBeTruthy();
  expect(last!.y + last!.height).toBeLessThanOrEqual(bar!.y);
});

test('barra de categorías: salto sin tapar el título y scroll-spy', async ({ page }) => {
  await page.locator('.cat-link[data-cat="batidas"]').click();
  await expect(page.locator('.cat-link[data-cat="batidas"]')).toHaveAttribute('aria-current', 'true');
  await page.waitForTimeout(1200);
  const title = await page.locator('#title-batidas').boundingBox();
  const nav = await page.locator('.cat-nav').boundingBox();
  expect(title!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height - 1);
  await page.locator('#cat-cafe').scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 2000);
  await expect(page.locator('.cat-link[data-cat="cafe"]')).toHaveAttribute('aria-current', 'true');
});

test('movimiento reducido: el contenido aparece y los paneles funcionan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.locator('.cat-link[data-cat="cafe"]').click();
  const op = await page.locator('#cat-cafe').evaluate((el) => getComputedStyle(el).opacity);
  expect(op).toBe('1');
  const anim = await page.locator('.deco-bolt').evaluate((el) => getComputedStyle(el).animationDuration);
  expect(parseFloat(anim)).toBeLessThan(0.01);
  await openProduct(page, /Frappé mixto/);
  await addFromSheet(page);
  await openCart(page);
  expect(await cartFootTotal(page)).toContain('RD$280');
});

test.describe('con número de prueba', () => {
  test.use({ baseURL: WA });
  test('mensaje de WhatsApp con tildes y saltos de línea (sin abrirlo)', async ({ page }) => {
    await page.goto(WA);
    await openProduct(page, /Sándwich de atún/);
    await sheet(page).getByText('Pan de molde integral', { exact: true }).click();
    await sheet(page).getByLabel(/Nota para este producto/).fill('Cebolla aparte');
    await addFromSheet(page);
    await page.getByRole('button', { name: 'Batida de Lechosa con yogurt, RD$200' }).click();
    await addFromSheet(page);
    await openCart(page);
    await cart(page).getByLabel(/Tu nombre/).fill('José Peña');
    const link = cart(page).getByTestId('wa-link');
    await expect(link).toHaveText(/Enviar pedido por WhatsApp/);
    await expect(link).toHaveAttribute('target', '_blank');
    const href = (await link.getAttribute('href'))!;
    expect(href.startsWith('https://wa.me/18095550000?text=')).toBe(true);
    expect(href).not.toMatch(/\s/);
    const text = decodeURIComponent(href.split('?text=')[1]);
    expect(text).toBe(
      [
        '¡Hola, EM Recharge! Quiero hacer este pedido:',
        '',
        '1. 1 × Sándwich de atún — RD$350',
        '   • Pan: Pan de molde integral',
        '   • Nota: Cebolla aparte',
        '2. 1 × Batida de lechosa — RD$200',
        '   • Con yogurt',
        '',
        'Total: RD$550',
        '',
        'Nombre: José Peña',
        '',
        'Quedo atento/a a la confirmación. ¡Gracias!',
      ].join('\n'),
    );
    // Consultar precio solo aparece cuando hay número
    await page.keyboard.press('Escape');
    await openProduct(page, /Batida Pierde Grasa/);
    const ask = sheet(page).getByRole('link', { name: /Consultar precio por WhatsApp/ });
    await expect(ask).toHaveAttribute('href', /^https:\/\/wa\.me\/18095550000\?text=/);
  });
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('el menú se puede leer', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.noscript-menu')).toContainText('Sándwich de pollo — RD$300');
    await expect(page.locator('.noscript-menu')).toContainText('Batida Gana Músculo — Consultar precio');
    errors = [];
  });
});
