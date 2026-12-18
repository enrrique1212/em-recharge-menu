import { test } from '@playwright/test';

// Capturas para revisión visual (no son aserciones). Se guardan en /capturas.
test('capturas', async ({ page }, info) => {
  test.setTimeout(120_000);
  const p = info.project.name;
  await page.goto('/');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `capturas/${p}-01-inicio.png` });
  for (const id of ['sandwiches', 'ensaladas', 'crea-tu-ensalada', 'waffles', 'jugos', 'batidas', 'especiales', 'cafe']) {
    await page.locator(`.cat-link[data-cat="${id}"]`).click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `capturas/${p}-02-${id}.png` });
  }
  await page.locator('.cat-link[data-cat="sandwiches"]').click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Sándwich de pollo/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `capturas/${p}-03-sheet.png` });
  await page.getByText('Baguette', { exact: true }).click();
  await page.getByRole('button', { name: 'Añadir al pedido' }).click();
  await page.waitForTimeout(1200);
  await page.locator('.cat-link[data-cat="crea-tu-ensalada"]').click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: /Arma tu ensalada/ }).click();
  await page.waitForTimeout(500);
  for (const id of ['lechuga', 'tomate-cherry', 'aguacate', 'maiz', 'zanahoria', 'almendras', 'mani']) {
    await page.getByTestId(`ing-${id}`).click({ force: true });
  }
  await page.waitForTimeout(700);
  await page.screenshot({ path: `capturas/${p}-04-ensalada.png` });
  await page.getByText('Balsámico', { exact: true }).click();
  await page.getByRole('button', { name: 'Añadir al pedido' }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `capturas/${p}-05-flotante.png` });
  await page.getByTestId('header-cart').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `capturas/${p}-06-carrito.png` });
  await page.keyboard.press('Escape');
  await page.locator('#buscar').fill('xyz');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `capturas/${p}-07-busqueda-vacia.png` });
});

test('capturas demo', async ({ page }, info) => {
  const p = info.project.name;
  await page.goto('/demo-pedido/');
  await page.waitForTimeout(700);
  await page.screenshot({ path: `capturas/${p}-10-demo-inicio.png` });
  await page.locator('.phone').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2300);
  await page.screenshot({ path: `capturas/${p}-11-demo-mensaje.png` });
  await page.waitForTimeout(2200);
  await page.locator('.phone').screenshot({ path: `capturas/${p}-12-demo-telefono.png` });
  await page.screenshot({ path: `capturas/${p}-13-demo-chat.png`, fullPage: true });
});
