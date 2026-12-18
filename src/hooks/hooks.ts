import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { cartReducer, emptyCart, loadCart, serializeCart, STORAGE_KEY } from '../lib/cart';
import { cartTotals } from '../lib/pricing';
import { findProduct } from '../data/menu';

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Carrito persistido en localStorage. */
export function useCart() {
  const [state, dispatch] = useReducer(cartReducer, emptyCart, () => loadCart(readStorage(), findProduct));
  useEffect(() => {
    try {
      if (state.lines.length || state.customerName || state.generalNote)
        window.localStorage.setItem(STORAGE_KEY, serializeCart(state));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* almacenamiento no disponible (modo privado): el pedido vive solo en esta pestaña */
    }
  }, [state]);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: 'replace', state: loadCart(e.newValue, findProduct) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const totals = useMemo(() => cartTotals(state.lines, findProduct), [state.lines]);
  return { state, dispatch, totals };
}

export function useMediaQuery(query: string): boolean {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/**
 * Aparición breve al entrar en el viewport, con CSS.
 * El contenido es visible por defecto: solo se oculta si JS confirma que está fuera de pantalla.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return; // ya visible: sin animación
    el.classList.add('reveal');
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('reveal-in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Pausa las animaciones decorativas cuando el elemento sale de pantalla. */
export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Categoría activa según la posición del scroll. */
export function useScrollSpy(ids: string[], offset: number) {
  const [active, setActive] = useState(ids[0] ?? '');
  const lockUntil = useRef(0);
  const idsKey = ids.join('|');
  useEffect(() => {
    let frame = 0;
    const compute = () => {
      frame = 0;
      if (Date.now() < lockUntil.current) return;
      let current = ids[0] ?? '';
      for (const id of ids) {
        const el = document.getElementById(`cat-${id}`);
        if (el && el.getBoundingClientRect().top - offset <= 12) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && ids.length) current = ids[ids.length - 1];
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, offset]);

  const jumpTo = useCallback(
    (id: string, smooth: boolean) => {
      const el = document.getElementById(`cat-${id}`);
      if (!el) return;
      setActive(id);
      lockUntil.current = Date.now() + (smooth ? 900 : 100);
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
      const release = () => {
        lockUntil.current = 0;
        window.removeEventListener('scrollend', release);
      };
      window.addEventListener('scrollend', release);
    },
    [offset],
  );
  return { active, jumpTo };
}
