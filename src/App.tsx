import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { findProduct, menu } from './data/menu';
import { orderName } from './lib/pricing';
import { filterMenu } from './lib/search';
import type { Category, LineConfig, Product } from './lib/types';
import { useCart, useReducedMotion, useScrollSpy } from './hooks/hooks';
import { CategoryNav, FloatingCart, Footer, Header, Hero, SearchBar, Toast } from './components/Chrome';
import { MenuSection } from './components/MenuSections';
import { ProductSheet, type SheetRequest } from './components/ProductSheet';
import { CartPanel } from './components/CartPanel';
import { panel } from './lib/motion';

const SUGGESTIONS = ['pollo', 'aguacate', 'fresa', 'proteína', 'café'];

export default function App() {
  const { state, dispatch, totals } = useCart();
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState<SheetRequest | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [offset, setOffset] = useState(120);
  const searchRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const visible = useMemo(() => filterMenu(menu, query), [query]);
  const resultCount = visible.reduce((n, c) => n + c.products.length, 0);
  const { active, jumpTo } = useScrollSpy(
    visible.map((c) => c.id),
    offset,
  );

  // Altura real de cabecera + barra de categorías, para que los saltos no tapen los títulos.
  useLayoutEffect(() => {
    const measure = () => {
      const h = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 56;
      const n = document.querySelector('.cat-nav')?.getBoundingClientRect().height ?? 56;
      const total = Math.round(h + n + 8);
      setOffset(total);
      document.documentElement.style.setProperty('--header-h', `${Math.round(h)}px`);
      document.documentElement.style.setProperty('--sticky-offset', `${total}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Deja espacio al final para la barra flotante del pedido.
  const showFloating = totals.count > 0 && !cartOpen && !sheet;
  useEffect(() => {
    document.documentElement.classList.toggle('has-floating-cart', totals.count > 0);
  }, [totals.count]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const openProduct = useCallback((product: Product, category: Category, preset?: LineConfig) => {
    setSheet({ product, category, preset });
  }, []);
  const closeSheet = useCallback(() => setSheet(null), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const addToCart = useCallback(
    (productId: string, config: LineConfig, qty: number, note: string) => {
      dispatch({ type: 'add', productId, config, qty, note });
      const prod = findProduct(productId);
      const name = prod ? orderName(prod) : '';
      setToast({ id: Date.now(), text: `Añadido al pedido: ${qty > 1 ? `${qty} × ` : ''}${name}` });
    },
    [dispatch],
  );

  const explore = useCallback(() => {
    const el = document.getElementById('menu');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 56) - 8;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }, [reduce]);

  const onSearch = (v: string) => {
    setQuery(v);
  };

  return (
    <>
      <a className="skip-link" href="#menu">
        Saltar al menú
      </a>
      <Header count={totals.count} onOpenCart={() => setCartOpen(true)} />
      <main>
        <Hero onExplore={explore} />
        <div id="menu" className="menu-wrap">
          <div className="container">
            <SearchBar value={query} onChange={onSearch} resultCount={resultCount} inputRef={searchRef} />
          </div>
          <CategoryNav categories={visible} active={active} onJump={(id) => jumpTo(id, !reduce)} />
          <div className="container sections">
            <AnimatePresence mode="wait" initial={false}>
              {visible.length === 0 ? (
                <motion.div
                  key="empty"
                  className="search-empty"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={panel}
                  role="status"
                >
                  <p className="empty-title">
                    No encontramos “{query.trim()}”
                  </p>
                  <p className="muted">Prueba con otro nombre o un ingrediente:</p>
                  <div className="suggestions">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" className="chip-btn" onClick={() => setQuery(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setQuery('');
                      searchRef.current?.focus();
                    }}
                  >
                    Ver todo el menú
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {visible.map((c) => (
                    <MenuSection
                      key={c.id}
                      category={c}
                      index={menu.findIndex((m) => m.id === c.id)}
                      onOpen={openProduct}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <Footer />
      <FloatingCart
        visible={showFloating}
        count={totals.count}
        total={totals.total}
        partial={totals.hasPending}
        onOpen={() => setCartOpen(true)}
      />
      <Toast message={toast} />
      <ProductSheet request={sheet} onClose={closeSheet} onAdd={addToCart} />
      <CartPanel
        open={cartOpen}
        onClose={closeCart}
        state={state}
        totals={totals}
        dispatch={dispatch}
        onExplore={explore}
      />
    </>
  );
}
