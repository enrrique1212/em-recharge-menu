import { expect, test } from '@playwright/test';

let errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`);
  });
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
});
test.afterEach(() => expect(errors).toEqual([]));

test('el logo real está en la cabecera, el pie, el favicon y la imagen para compartir', async ({ page, request }) => {
  await page.goto('/');
  const logo = page.locator('.site-header img.logo');
  await expect(logo).toHaveAttribute('alt', 'EM Recharge');
  expect(await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  // nunca más grande que su resolución nítida (el archivo grande mide 621 px de ancho)
  const box = await logo.boundingBox();
  const dpr = await page.evaluate(() => window.devicePixelRatio);
  expect(box!.height).toBeLessThanOrEqual(60);
  expect(box!.width * dpr).toBeLessThanOrEqual(621);
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  const badge = page.locator('.site-footer img.logo');
  await expect(badge).toBeVisible();
  expect(await badge.evaluate((img: HTMLImageElement) => img.naturalWidth > 0)).toBe(true);
  for (const href of await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"]').evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href))) {
    expect((await request.get(href)).status(), href).toBe(200);
  }
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/);
  expect((await request.get('/og-image.png')).status()).toBe(200);
  // la demo no se enlaza desde el menú público
  expect(await page.locator('a[href*="demo"]').count()).toBe(0);
});

test('demo: pasos, mensaje real de ejemplo, noindex y enlace al menú', async ({ page }) => {
  await page.goto('/demo-pedido/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Así te llegan los pedidos');
  await expect(page.getByRole('list', { name: 'Cómo funciona' }).getByRole('listitem')).toHaveCount(3);
  await expect(page.getByText('Pedido de ejemplo', { exact: true })).toBeVisible();
  await page.locator('.phone').scrollIntoViewIfNeeded();
  const msg = page.getByTestId('demo-message');
  await expect(msg).toBeVisible({ timeout: 8000 });
  const text = await page.locator('.demo-raw pre').textContent();
  expect(text).toBe(await msg.locator('pre').textContent());
  expect(text).toContain('1. 1 × Sándwich de pollo — RD$300\n   • Pan: Baguette');
  expect(text).toContain('2. 1 × Batida de fresa — RD$150\n   • Con leche');
  expect(text).toContain('3. 1 × Batida de fresa — RD$230\n   • Con proteína');
  expect(text).toContain('   • Vinagreta: Miel y mostaza\n   • Nota: La vinagreta aparte');
  expect(text).toContain('5. 1 × Batida Gana Músculo — precio a consultar');
  expect(text).toContain('Total parcial: RD$');
  expect(text).not.toMatch(/RD\$0(?!\d)/);
  await expect(page.getByRole('link', { name: 'Abrir el menú' })).toHaveAttribute('href', '../');
});

test('demo: probar con mi número arma el enlace sin abrir WhatsApp', async ({ page }) => {
  await page.goto('/demo-pedido/');
  const input = page.getByLabel('Probar con mi número');
  await expect(page.getByTestId('try-link')).toHaveCount(0);
  await input.fill('809 55');
  await expect(page.getByText('Escribe el número completo')).toBeVisible();
  await input.fill('809-555-1234');
  const link = page.getByTestId('try-link');
  await expect(link).toHaveAttribute('target', '_blank');
  const href = (await link.getAttribute('href'))!;
  expect(href.startsWith('https://wa.me/18095551234?text=')).toBe(true);
  const sent = decodeURIComponent(href.split('?text=')[1]);
  expect(sent).toBe(await page.locator('.demo-raw pre').textContent());
  // no se guarda nada
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('5551234');
});

test('demo: movimiento reducido muestra el chat completo de inmediato', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/demo-pedido/');
  await page.locator('.phone').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('demo-message')).toBeVisible({ timeout: 1500 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
