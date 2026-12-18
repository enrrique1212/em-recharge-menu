# Datos pendientes de confirmar

Nada de esto se inventó: lo que falta queda vacío, oculto o marcado “por confirmar” en la página.

| # | Pendiente | Estado actual en la web | Dónde se cambia |
| --- | --- | --- | --- |
| 1 | **Número de WhatsApp** del negocio | Vacío. El carrito explica que el contacto aún no está disponible y ofrece “Copiar resumen”. No aparece el botón “Enviar pedido por WhatsApp” ni “Consultar precio por WhatsApp”. | `whatsapp` en `src/config/business.ts` (solo dígitos con código de país, ej. `18095551234`) o `VITE_WHATSAPP` al compilar |
| 2 | **Logo en alta resolución** | Ya está el logo real, recortado de la foto de perfil (621×365 px, resolución limitada: se muestra pequeño). Si el negocio tiene el archivo original (PNG/SVG), conviene reemplazarlo. | `src/assets/marca/`, favicons y `og-image.png` en `public/` |
| 3 | **Precios de Batida Gana Músculo y Batida Pierde Grasa** | `price: null` → “Consultar precio”. Se pueden añadir al pedido, pero no suman; el total pasa a “Total parcial” (o “Precio a consultar” si es lo único del pedido). | `price` en `src/data/menu.ts` |
| 4 | **Batida de Energía: “+1 scoop de proteína” (RD$375)** | La carta no deja claro si RD$375 es el precio total con el scoop o un extra. Se ofrece como opción “Por confirmar”: aparece en el pedido como nota y **no cambia el total** (RD$350). | `pendingOption` en `src/data/menu.ts`; si se confirma, convertirla en variante con precio |
| 5 | **Interpretación de “Crea tu ensalada”** | Total = suma de los ingredientes elegidos (máx. 6, distintos). Sin precio base y la vinagreta no suma. Hay que confirmar: ¿hay precio base o mínimo? ¿la vinagreta tiene costo? ¿se puede pedir sin vinagreta? (hoy es obligatoria elegir una de las 4). ¿“Aceitunas negras y pimiento” es una sola opción? (hoy sí, RD$50). | `builder` en `src/data/menu.ts` y `unitPrice` en `src/lib/pricing.ts` |
| 6 | **Fotos reales** de los productos | No hay. Cada producto tiene una presentación gráfica propia (sin repetir fotos de archivo). | `image` de cada producto en `src/data/menu.ts` |
| 7 | **Dirección, horario, redes sociales, entregas** | Ocultos (no se muestra “abierto ahora” ni delivery). | `address`, `mapsUrl`, `hours`, `social`, `delivery` en `src/config/business.ts` |
| 8 | Ortografía de la carta: “Lechoza” (jugo) y “Lechosa” (batida) | Se respetó tal como venía en la transcripción. | `src/data/menu.ts` |
| 9 | Calorías de las batidas especiales | Se muestran como “680 cal según la carta” / “220 cal según la carta”, sin promesas de salud. | `note` en `src/data/menu.ts` |

Antes de publicar: confirmar 1–5, poner el número, compilar (`npm run build`) y revisar el mensaje con un pedido de prueba enviado a un número propio.
