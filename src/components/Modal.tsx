import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { useMediaQuery } from '../hooks/hooks';
import { panel, sheetSpring } from '../lib/motion';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  /** sheet: hoja inferior en móvil / diálogo centrado en escritorio. drawer: panel lateral en escritorio. */
  variant?: 'sheet' | 'drawer';
  /** Elemento a enfocar al abrir (por defecto, el primero enfocable). */
  initialFocus?: React.RefObject<HTMLElement | null>;
  children: (startDrag: (e: React.PointerEvent) => void) => ReactNode;
  testId?: string;
}

/**
 * Diálogo modal accesible: foco atrapado, Escape, devolución de foco,
 * bloqueo del scroll de fondo y fondo `inert`.
 */
export function Modal({ open, onClose, labelledBy, variant = 'sheet', initialFocus, children, testId }: ModalProps) {
  const desktop = useMediaQuery('(min-width: 768px)');
  const panelRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const drag = useDragControls();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const target =
        initialFocus?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? panelRef.current;
      target?.focus({ preventScroll: true });
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (n) => n.offsetParent !== null || n === document.activeElement,
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const activeEl = document.activeElement;
      if (e.shiftKey && (activeEl === first || !panelRef.current.contains(activeEl))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (activeEl === last || !panelRef.current.contains(activeEl))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      root?.removeAttribute('inert');
      html.style.overflow = prevOverflow;
      const back = returnTo.current;
      if (back && document.contains(back)) back.focus({ preventScroll: true });
    };
  }, [open, initialFocus]);

  const mobileSheet = !desktop;
  const asDrawer = desktop && variant === 'drawer';

  const motionProps = mobileSheet
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: sheetSpring }
    : asDrawer
      ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: sheetSpring }
      : {
          initial: { opacity: 0, scale: 0.96, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.97, y: 8 },
          transition: panel,
        };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`modal-layer ${mobileSheet ? 'is-sheet' : asDrawer ? 'is-drawer' : 'is-dialog'}`}>
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={panel}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            tabIndex={-1}
            className="modal-panel"
            data-testid={testId}
            {...motionProps}
            drag={mobileSheet ? 'y' : false}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={mobileSheet ? onDragEnd : undefined}
          >
            {children((e) => mobileSheet && drag.start(e))}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function SheetHandle({ onPointerDown }: { onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <div className="sheet-handle" onPointerDown={onPointerDown} aria-hidden="true">
      <span />
    </div>
  );
}
