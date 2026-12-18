/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { menu } from './src/data/menu.ts';
import { brandText as business } from './src/config/text.ts';
import { displayPriceText } from './src/lib/pricing.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Inserta una versión estática del menú dentro de <noscript>,
 * para que el menú se pueda leer aunque falle JavaScript.
 */
function staticMenuFallback(): Plugin {
  return {
    name: 'em-static-menu',
    transformIndexHtml(html) {
      if (!html.includes('<!--static-menu-->')) return html;
      const body = menu
        .map((c) => {
          const items = c.products
            .map((p) => {
              const detail = p.builder
                ? `Ingredientes: ${p.builder.ingredients.map((i) => `${i.label} (RD$${i.price})`).join(', ')}. Vinagretas: ${p.builder.vinaigrettes.join(', ')}.`
                : p.variants
                  ? p.variants.options.map((o) => `${o.label}: RD$${o.price}`).join(' · ')
                  : (p.ingredients ?? []).join(', ');
              return `<li><strong>${esc(p.name)}</strong> — ${esc(displayPriceText(p))}${detail ? `<br><small>${esc(detail)}</small>` : ''}</li>`;
            })
            .join('');
          return `<h2>${esc(c.name)}</h2><ul>${items}</ul>`;
        })
        .join('');
      const block = `<noscript><div class="noscript-menu"><h1>${esc(business.name)}</h1><p>${esc(business.tagline)} ${esc(business.intro)}</p>${body}<p>Activa JavaScript para armar tu pedido.</p></div></noscript>`;
      return html.replace('<!--static-menu-->', block);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), staticMenuFallback()],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: 'index.html',
        demo: 'demo-pedido/index.html',
      },
    },
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
