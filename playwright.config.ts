import { defineConfig, devices } from '@playwright/test';

/**
 * Dos compilaciones:
 *  - dist     → configuración real (sin número de WhatsApp), puerto 4173
 *  - dist-wa  → número de PRUEBA (18095550000) para verificar el enlace wa.me sin abrirlo, puerto 4174
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    locale: 'es-DO',
  },
  projects: [
    { name: 'movil', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 760 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 860 } } },
  ],
  webServer: [
    {
      command: 'npx vite build && npx vite preview --port 4173 --strictPort --bypass-lock',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npx vite build --outDir dist-wa && npx vite preview --outDir dist-wa --port 4174 --strictPort --bypass-lock',
      url: 'http://localhost:4174',
      reuseExistingServer: true,
      timeout: 120_000,
      env: { VITE_WHATSAPP: '18095550000' },
    },
  ],
});
