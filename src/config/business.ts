import logoSm from '../assets/marca/logo-em-recharge-sm.webp';
import logoMd from '../assets/marca/logo-em-recharge.webp';
import logoCircle from '../assets/marca/logo-circulo-512.webp';
import { brandText } from './text';

/**
 * CONFIGURACIÓN DEL NEGOCIO — separada de los datos del menú.
 *
 * Todo lo que está vacío ('' o null) se oculta en la página.
 * No inventes datos: rellena solo lo que el negocio confirme (ver PENDIENTES.md).
 */
export interface BusinessConfig {
  name: string;
  /**
   * Logo real. Mientras sea null se usa la composición tipográfica `wordmark`.
   * `src`/`srcSet`: versión horizontal (cabecera). `badge`: versión circular (pie de página).
   * Los archivos están en src/assets/marca; el favicon y la imagen para compartir, en /public.
   */
  logo: {
    src: string;
    srcSet?: string;
    alt: string;
    width: number;
    height: number;
    badge?: { src: string; width: number; height: number };
  } | null;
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
  name: brandText.name,
  // Recortado de la foto de perfil del negocio (resolución limitada: no mostrar a más de ~300 px de ancho).
  logo: {
    src: logoSm,
    srcSet: `${logoSm} 310w, ${logoMd} 621w`,
    alt: 'EM Recharge',
    width: 310,
    height: 182,
    badge: { src: logoCircle, width: 512, height: 512 },
  },
  wordmark: { strong: 'EM', rest: 'RECHARGE' },
  tagline: brandText.tagline,
  intro: brandText.intro,
  whatsapp: (import.meta.env?.VITE_WHATSAPP as string | undefined) ?? '',
  address: '',
  mapsUrl: '',
  hours: '',
  delivery: '',
  social: { instagram: '', facebook: '', tiktok: '' },
};
