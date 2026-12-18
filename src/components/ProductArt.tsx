import type { Category, Product } from '../lib/types';

/**
 * Presentación gráfica de un producto cuando no hay foto real.
 * Si el producto tiene `image` en los datos, se muestra la foto (diferida y con dimensiones).
 */
export function ProductArt({
  product: p,
  category,
  variant,
}: {
  product: Product;
  category: Category;
  variant: 'sheet' | 'card';
}) {
  if (p.image) {
    return (
      <img
        className={`art art-${variant} art-photo`}
        src={p.image.src}
        alt={p.image.alt}
        width={p.image.width}
        height={p.image.height}
        loading="lazy"
        decoding="async"
      />
    );
  }
  const accent = p.accent ?? 'var(--green)';
  return (
    <div className={`art art-${variant} art-${category.layout}`} style={{ ['--accent' as string]: accent }} aria-hidden="true">
      <Motif layout={category.layout} />
    </div>
  );
}

export function Motif({ layout }: { layout: Category['layout'] }) {
  switch (layout) {
    case 'rows':
      // capas de sándwich
      return (
        <svg className="motif" viewBox="0 0 120 80">
          <path d="M14 30c0-14 20-22 46-22s46 8 46 22z" fill="var(--accent)" />
          <path d="M10 38q12-8 25 0t25 0 25 0 25 0" stroke="#7BC043" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="14" y="44" width="92" height="8" rx="4" fill="#E5484D" opacity=".85" />
          <rect x="12" y="56" width="96" height="14" rx="7" fill="var(--accent)" />
        </svg>
      );
    case 'feature':
      return (
        <svg className="motif" viewBox="0 0 120 80">
          <path d="M18 40h84c0 20-18 32-42 32S18 60 18 40z" fill="var(--accent)" />
          <path d="M40 38c-6-14 4-26 18-28-2 14-6 22-18 28zM62 38c2-14 14-22 28-20-6 12-14 18-28 20z" fill="#2E9E4F" />
          <circle cx="76" cy="34" r="6" fill="#F25C54" />
        </svg>
      );
    case 'spotlight':
      return (
        <svg className="motif" viewBox="0 0 120 80">
          <rect x="22" y="10" width="76" height="60" rx="16" fill="var(--accent)" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}${c}`} x={30 + c * 17} y={18 + r * 16} width="11" height="10" rx="3" fill="rgba(0,0,0,.14)" />
            )),
          )}
        </svg>
      );
    case 'tiles':
    case 'matrix':
    case 'dark':
      return (
        <svg className="motif" viewBox="0 0 120 80">
          <path d="M42 10h36l-5 62H47z" fill="rgba(255,255,255,.55)" />
          <path d="M44.6 34h30.8l-2.9 38H47.5z" fill="var(--accent)" />
          <path d="M66 4l-4 30" stroke="#1B1F1C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'list':
      return (
        <svg className="motif" viewBox="0 0 120 80">
          <path d="M34 28h46v22a20 20 0 0 1-20 20h-6a20 20 0 0 1-20-20z" fill="#6B4A32" />
          <path d="M80 34h6a8 8 0 0 1 0 16h-6" stroke="#6B4A32" strokeWidth="5" fill="none" />
          <path d="M48 20c-4-6 4-8 0-14M60 20c-4-6 4-8 0-14" stroke="#B5835A" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}
