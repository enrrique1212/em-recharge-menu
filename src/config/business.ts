/**
 * CONFIGURACIÓN DEL NEGOCIO — separada de los datos del menú.
 *
 * Todo lo que está vacío ('' o null) se oculta en la página.
 * No inventes datos: rellena solo lo que el negocio confirme (ver PENDIENTES.md).
 */
export interface BusinessConfig {
  name: string;
  /** Logo real. Mientras sea null se usa la composición tipográfica `wordmark`. */
  logo: { src: string; alt: string; width: number; height: number } | null;
  wordmark: { strong: string; rest: string };
  tagline: string;
  intro: string;
  /**
   * Número de WhatsApp con código de país, solo dígitos. Ej.: '18095551234'.
   * Vacío = no se ofrece abrir WhatsApp; el cliente puede copiar el resumen.
   * En compilación se puede pasar con la variable de entorno VITE_WHATSAPP.
   */
  whatsapp: string;
  address: string;
  mapsUrl: string;
  hours: string;
  /** Texto sobre entregas, solo si se confirma. */
  delivery: string;
  social: { instagram: string; facebook: string; tiktok: string };
}

export const business: BusinessConfig = {
  name: 'EM Recharge',
  logo: null,
  wordmark: { strong: 'EM', rest: 'RECHARGE' },
  tagline: 'Recarga tu día.',
  intro: 'Sándwiches, ensaladas y bebidas para disfrutar a tu ritmo.',
  whatsapp: (import.meta.env?.VITE_WHATSAPP as string | undefined) ?? '',
  address: '',
  mapsUrl: '',
  hours: '',
  delivery: '',
  social: { instagram: '', facebook: '', tiktok: '' },
};
