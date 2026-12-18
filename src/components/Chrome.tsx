import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import type { Category } from '../lib/types';
import { business } from '../config/business';
import { usePauseOffscreen } from '../hooks/hooks';
import { EASE_OUT, micro, popSpring } from '../lib/motion';
import { Amount, Wordmark } from './Bits';
import { IconArrowDown, IconBag, IconClose, IconSearch } from './icons';

/* ───────────── Cabecera ───────────── */

export function Header({ count, onOpenCart }: { count: number; onOpenCart: () => void }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#inicio" className="brand-link">
          <Wordmark />
        </a>
        <motion.button
          type="button"
          className="cart-btn"
          onClick={onOpenCart}
          whileTap={{ scale: 0.94 }}
          aria-label={count ? `Ver pedido, ${count} ${count === 1 ? 'producto' : 'productos'}` : 'Ver pedido, vacío'}
          data-testid="header-cart"
        >
          <IconBag size={20} />
          <span className="cart-btn-text">Pedido</span>
          <AnimatePresence initial={false}>
            {count > 0 && (
              <motion.span
                className="badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={popSpring}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 12, opacity: 0 }}
                    transition={micro}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  );
}

/* ───────────── Portada ───────────── */

const stagger = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: EASE_OUT, delay: 0.06 + i * 0.07 },
});

export function Hero({ onExplore }: { onExplore: () => void }) {
  const decoRef = usePauseOffscreen<HTMLDivElement>();
  const words = business.tagline.split(' ');
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero-deco" ref={decoRef} aria-hidden="true">
        <svg className="deco-waves" viewBox="0 0 400 200" preserveAspectRatio="none">
          <path d="M0 120 C 80 80, 160 160, 240 110 S 360 70, 400 100" />
          <path d="M0 150 C 90 110, 170 190, 250 140 S 360 100, 400 130" />
          <path d="M0 180 C 100 140, 180 210, 260 170 S 360 130, 400 160" />
        </svg>
        <svg className="deco-leaf deco-leaf-1" viewBox="0 0 60 60">
          <path d="M8 52C8 26 24 10 54 6c-2 30-18 46-46 46z" />
          <path d="M8 52c10-14 22-24 34-32" fill="none" />
        </svg>
        <svg className="deco-leaf deco-leaf-2" viewBox="0 0 60 60">
          <path d="M8 52C8 26 24 10 54 6c-2 30-18 46-46 46z" />
          <path d="M8 52c10-14 22-24 34-32" fill="none" />
        </svg>
        <svg className="deco-bolt" viewBox="0 0 24 24">
          <path d="M13.5 2 5 13.5h6L9.8 22 19 10h-6.2z" />
        </svg>
        <span className="deco-ring" />
      </div>
      <div className="container hero-inner">
        <motion.p className="hero-eyebrow" {...stagger(0)}>
          Comida fresca · Bebidas · Fitness
        </motion.p>
        <h1 id="hero-title" className="hero-title">
          {words.map((w, i) => (
            <motion.span key={i} className="hero-word" {...stagger(i + 1)}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </motion.span>
          ))}
        </h1>
        <motion.p className="hero-intro" {...stagger(words.length + 1)}>
          {business.intro}
        </motion.p>
        <motion.button
          type="button"
          className="btn btn-lime hero-cta"
          onClick={onExplore}
          whileTap={{ scale: 0.96 }}
          {...stagger(words.length + 2)}
        >
          Explorar menú <IconArrowDown size={18} />
        </motion.button>
      </div>
    </section>
  );
}

/* ───────────── Buscador ───────────── */

export function SearchBar({
  value,
  onChange,
  resultCount,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  resultCount: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className="search" role="search">
      <label htmlFor="buscar" className="sr-only">
        Buscar en el menú
      </label>
      <IconSearch className="search-icon" size={20} />
      <input
        ref={inputRef}
        id="buscar"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Busca plato o ingrediente…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
      />
      <AnimatePresence>
        {value && (
          <motion.button
            type="button"
            className="search-clear"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            aria-label="Limpiar búsqueda"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={micro}
          >
            <IconClose size={16} />
          </motion.button>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {value.trim()
          ? resultCount === 0
            ? 'Sin resultados'
            : `${resultCount} ${resultCount === 1 ? 'resultado' : 'resultados'}`
          : ''}
      </p>
    </div>
  );
}

/* ───────────── Barra de categorías ───────────── */

export function CategoryNav({
  categories,
  active,
  onJump,
}: {
  categories: Category[];
  active: string;
  onJump: (id: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = scroller.current;
    const btn = box?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!box || !btn) return;
    const target = btn.offsetLeft - (box.clientWidth - btn.offsetWidth) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' });
  }, [active]);

  return (
    <nav className="cat-nav" aria-label="Categorías del menú">
      <div className="cat-scroll" ref={scroller}>
        <LayoutGroup id="cats">
          <ul className="cat-list">
            {categories.map((c) => {
              const on = c.id === active;
              return (
                <li key={c.id}>
                  <a
                    href={`#cat-${c.id}`}
                    data-cat={c.id}
                    className={`cat-link${on ? ' is-active' : ''}`}
                    aria-current={on ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onJump(c.id);
                    }}
                  >
                    {on && (
                      <motion.span
                        layoutId="cat-indicator"
                        className="cat-indicator"
                        transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                      />
                    )}
                    <span className="cat-label">{c.navLabel}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </LayoutGroup>
      </div>
    </nav>
  );
}

/* ───────────── Barra flotante del pedido ───────────── */

export function FloatingCart({
  visible,
  count,
  total,
  partial,
  onOpen,
}: {
  visible: boolean;
  count: number;
  total: number;
  partial: boolean;
  onOpen: () => void;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="floating-cart-wrap"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        >
          <motion.button
            type="button"
            className="floating-cart"
            onClick={onOpen}
            whileTap={{ scale: 0.97 }}
            data-testid="floating-cart"
          >
            <span className="fc-count">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  initial={{ y: -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 14, opacity: 0 }}
                  transition={micro}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="fc-label">Ver pedido</span>
            <span className="fc-total">
              {partial && total === 0 ? (
                <small>Precio a consultar</small>
              ) : (
                <>
                  {partial && <small>Parcial </small>}
                  <Amount value={total} />
                </>
              )}
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────── Aviso breve ───────────── */

export function Toast({ message }: { message: { id: number; text: string } | null }) {
  // Fuera de #root: así se anuncia aunque haya un panel abierto (el fondo queda `inert`).
  return createPortal(
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {message && (
          <motion.p
            key={message.id}
            className="toast"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={micro}
          >
            {message.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

/* ───────────── Pie ───────────── */

export function Footer() {
  const { address, mapsUrl, hours, delivery, social } = business;
  const socials = (
    [
      ['Instagram', social.instagram],
      ['Facebook', social.facebook],
      ['TikTok', social.tiktok],
    ] as const
  ).filter(([, url]) => !!url);
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Wordmark size="lg" onDark />
        <p className="footer-tag">{business.tagline}</p>
        {(address || hours || delivery) && (
          <dl className="footer-info">
            {address && (
              <div>
                <dt>Dirección</dt>
                <dd>{mapsUrl ? <a href={mapsUrl} target="_blank" rel="noopener noreferrer">{address}</a> : address}</dd>
              </div>
            )}
            {hours && (
              <div>
                <dt>Horario</dt>
                <dd>{hours}</dd>
              </div>
            )}
            {delivery && (
              <div>
                <dt>Entregas</dt>
                <dd>{delivery}</dd>
              </div>
            )}
          </dl>
        )}
        {socials.length > 0 && (
          <ul className="footer-social">
            {socials.map(([name, url]) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="footer-small">Precios en pesos dominicanos (RD$).</p>
      </div>
    </footer>
  );
}
