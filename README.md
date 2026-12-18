# EM Recharge — menú digital

Menú web interactivo de EM Recharge (“Recarga tu día.”): consulta del menú, búsqueda, configurador de ensalada y pedido que se arma en el navegador y se envía por WhatsApp. Sitio estático, sin backend.

React + TypeScript + Vite · CSS con variables · Motion · iconos SVG propios.

## Ejecutar

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173
npm run build      # compila a /dist (comprueba tipos)
npm run preview    # sirve /dist en http://localhost:4173
npm test           # pruebas unitarias (precios, carrito, búsqueda, mensaje)
npm run test:e2e   # pruebas de navegador (móvil 360 px, tablet 768 px, escritorio 1280 px)
```

`npm run test:e2e` compila dos versiones: la real (sin número) y otra con un número de **prueba** (`18095550000`) solo para comprobar el enlace `wa.me`; nunca se abre WhatsApp. `e2e/capturas.spec.ts` guarda capturas en `/capturas` para revisión visual.

## Publicar

El build usa rutas relativas (`base: './'`), así que la carpeta `dist` funciona en la raíz de un dominio o en una subcarpeta.

- **Netlify**: arrastra la carpeta `dist` a app.netlify.com/drop, o conecta el repositorio con build `npm run build` y carpeta `dist`.
- **GitHub Pages**: sube el contenido de `dist` a la rama `gh-pages` (o usa una acción que ejecute `npm run build` y publique `dist`).
- **QR**: genera el código con la URL final publicada. Para poner el número de WhatsApp en el momento de compilar: `VITE_WHATSAPP=1809XXXXXXX npm run build`.

Si falla JavaScript, la página muestra una versión de solo lectura del menú (generada desde los mismos datos).

## Editar

| Qué | Dónde |
| --- | --- |
| Productos, precios, ingredientes, variantes, categorías | `src/data/menu.ts` |
| Nombre, logo, WhatsApp, dirección, horario, redes, entregas | `src/config/business.ts` |
| Colores, tipografías, radios, sombras | variables al inicio de `src/styles/global.css` |
| Reglas de precio (variantes, ensalada, opción pendiente) | `src/lib/pricing.ts` |
| Carrito y guardado en el navegador | `src/lib/cart.ts` |
| Texto del mensaje de WhatsApp | `src/lib/whatsapp.ts` |

Reglas de los datos:

- Precios en RD$ como número entero. **Precio desconocido = `null`**, nunca `0`: se muestra “Consultar precio” y no se suma al total.
- Variantes con precio propio (batidas) en `variants`; elecciones sin costo (pan) en `choices`.
- Para una foto real: copia el archivo a `public/fotos/` y añade al producto `image: { src: 'fotos/archivo.webp', alt: '…', width: 800, height: 600 }`. Sin `image`, el producto se presenta con su composición gráfica.
- Logo real: ponlo en `public/` y rellena `logo` en `src/config/business.ts`; sustituye la composición tipográfica “EM RECHARGE”.
- Cualquier dato vacío en `business.ts` (dirección, horario, redes, entregas) no se muestra.

Datos pendientes de confirmar: ver [PENDIENTES.md](PENDIENTES.md).

## Estructura

```
src/
  config/business.ts     configuración del negocio
  data/menu.ts           datos del menú
  lib/                   tipos, precios, carrito, búsqueda, mensaje de WhatsApp, tiempos de animación
  hooks/hooks.ts         carrito persistente, scroll-spy, aparición al entrar en pantalla
  components/            cabecera, portada, buscador, categorías, secciones, hoja de producto,
                         configurador de ensalada, carrito, modal accesible
  styles/global.css      identidad y estilos
tests/unit/              Vitest
e2e/                     Playwright
```
