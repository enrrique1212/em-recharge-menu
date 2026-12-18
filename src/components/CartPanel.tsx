import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CartAction, CartState } from '../lib/cart';
import type { CartLine } from '../lib/types';
import type { Totals } from '../lib/pricing';
import { configDetails, lineTotal, orderName } from '../lib/pricing';
import { findProduct } from '../data/menu';
import { business } from '../config/business';
import { buildOrderMessage, buildWhatsAppUrl, normalizePhone } from '../lib/whatsapp';
import { micro, panel } from '../lib/motion';
import { Modal, SheetHandle } from './Modal';
import { Amount, Stepper } from './Bits';
import { IconBag, IconCheck, IconClose, IconCopy, IconInfo, IconNote, IconTrash, IconWhatsApp } from './icons';

interface Props {
  open: boolean;
  onClose: () => void;
  state: CartState;
  totals: Totals;
  dispatch: React.Dispatch<CartAction>;
  onExplore: () => void;
}

export function CartPanel(props: Props) {
  const titleId = useId();
  return (
    <Modal open={props.open} onClose={props.onClose} labelledBy={titleId} variant="drawer" testId="cart-panel">
      {(startDrag) => <CartBody {...props} titleId={titleId} startDrag={startDrag} />}
    </Modal>
  );
}

function CartBody({
  onClose,
  state,
  totals,
  dispatch,
  onExplore,
  titleId,
  startDrag,
}: Props & { titleId: string; startDrag: (e: React.PointerEvent) => void }) {
  const empty = state.lines.length === 0;
  const [confirmClear, setConfirmClear] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'manual'>('idle');
  const phone = normalizePhone(business.whatsapp);
  const message = useMemo(
    () =>
      buildOrderMessage(state.lines, findProduct, {
        businessName: business.name,
        customerName: state.customerName,
        generalNote: state.generalNote,
      }),
    [state],
  );
  const waUrl = phone ? buildWhatsAppUrl(phone, message) : '';
  const manualRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCopyState('idle');
  }, [message]);

  useEffect(() => {
    if (copyState === 'manual') manualRef.current?.select();
  }, [copyState]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopyState('ok');
    } catch {
      setCopyState('manual');
    }
  };

  return (
    <>
      <SheetHandle onPointerDown={startDrag} />
      <header className="sheet-head" onPointerDown={startDrag}>
        <div>
          <p className="sheet-kicker">{totals.count ? `${totals.count} ${totals.count === 1 ? 'producto' : 'productos'}` : 'EM Recharge'}</p>
          <h2 id={titleId} className="sheet-title">
            Tu pedido
          </h2>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar pedido">
          <IconClose />
        </button>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {empty ? (
          <motion.div
            key="empty"
            className="sheet-body cart-empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={panel}
          >
            <div className="empty-art" aria-hidden="true">
              <IconBag size={44} />
            </div>
            <p className="empty-title">Tu pedido está vacío</p>
            <p className="muted">Explora el menú y añade lo que te provoque.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onExplore();
              }}
            >
              Explorar menú
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="full"
            className="sheet-body cart-full"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={panel}
          >
            <ul className="cart-lines" aria-label="Productos del pedido">
              <AnimatePresence initial={false}>
                {state.lines.map((l) => (
                  <CartLineItem key={l.key} line={l} dispatch={dispatch} />
                ))}
              </AnimatePresence>
            </ul>

            <div className="cart-extra">
              <div className="field">
                <label className="field-label" htmlFor={`${titleId}-name`}>
                  Tu nombre <span className="optional">opcional</span>
                </label>
                <input
                  id={`${titleId}-name`}
                  className="input"
                  value={state.customerName}
                  maxLength={60}
                  autoComplete="given-name"
                  onChange={(e) => dispatch({ type: 'setCustomer', name: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor={`${titleId}-gnote`}>
                  Nota general <span className="optional">opcional</span>
                </label>
                <textarea
                  id={`${titleId}-gnote`}
                  className="textarea"
                  rows={2}
                  maxLength={300}
                  placeholder="Ej.: paso a recogerlo"
                  value={state.generalNote}
                  onChange={(e) => dispatch({ type: 'setGeneralNote', note: e.target.value })}
                />
              </div>
            </div>

            <details className="msg-preview">
              <summary>Ver el mensaje del pedido</summary>
              <pre data-testid="order-message">{message}</pre>
            </details>

            <div className="clear-zone">
              <AnimatePresence mode="wait" initial={false}>
                {confirmClear ? (
                  <motion.div
                    key="confirm"
                    className="clear-confirm"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={micro}
                  >
                    <span>¿Vaciar todo el pedido?</span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        dispatch({ type: 'clear' });
                        setConfirmClear(false);
                      }}
                    >
                      Sí, vaciar
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(false)}>
                      Cancelar
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="ask"
                    type="button"
                    className="text-btn"
                    onClick={() => setConfirmClear(true)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={micro}
                  >
                    <IconTrash size={16} /> Vaciar pedido
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!empty && (
        <footer className="sheet-foot cart-foot">
          <div className="foot-price">
            <span className="foot-price-label">
              {totals.hasPending && totals.total > 0 ? 'Total parcial' : 'Total'}
            </span>
            {totals.hasPending && totals.total === 0 ? (
              <span className="foot-price-value is-consult">Precio a consultar</span>
            ) : (
              <Amount className="foot-price-value" value={totals.total} />
            )}
          </div>
          {totals.hasPending && totals.total > 0 && (
            <p className="foot-note">No incluye los productos con precio a consultar.</p>
          )}
          {waUrl ? (
            <a className="btn btn-wa" href={waUrl} target="_blank" rel="noopener noreferrer" data-testid="wa-link">
              <IconWhatsApp size={20} /> Enviar pedido por WhatsApp
            </a>
          ) : (
            <p className="no-contact" data-testid="no-contact">
              <IconInfo size={18} />
              <span>
                El contacto por WhatsApp aún no está disponible. Puedes copiar el resumen de tu pedido.
              </span>
            </p>
          )}
          <button
            type="button"
            className={`btn ${waUrl ? 'btn-ghost' : 'btn-primary'} btn-copy`}
            onClick={copy}
            data-testid="copy-summary"
          >
            <AnimatePresence mode="wait" initial={false}>
              {copyState === 'ok' ? (
                <motion.span key="ok" className="btn-add-inner" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={micro}>
                  <IconCheck size={18} /> Resumen copiado
                </motion.span>
              ) : (
                <motion.span key="copy" className="btn-add-inner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={micro}>
                  <IconCopy size={18} /> Copiar resumen
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <span className="sr-only" aria-live="polite">
            {copyState === 'ok' ? 'Resumen copiado al portapapeles' : ''}
          </span>
          {copyState === 'manual' && (
            <div className="manual-copy">
              <label htmlFor={`${titleId}-manual`} className="field-hint">
                No se pudo copiar automáticamente. Selecciona el texto y cópialo:
              </label>
              <textarea id={`${titleId}-manual`} ref={manualRef} className="textarea" rows={5} readOnly value={message} />
            </div>
          )}
          <p className="foot-legal">La disponibilidad y el pedido se confirman por WhatsApp.</p>
        </footer>
      )}
    </>
  );
}

function CartLineItem({ line, dispatch }: { line: CartLine; dispatch: React.Dispatch<CartAction> }) {
  const p = findProduct(line.productId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(line.note);
  const noteId = useId();
  if (!p) return null;
  const total = lineTotal(p, line);
  const details = configDetails(p, line.config);
  const name = orderName(p);
  const commit = () => {
    setEditing(false);
    if (draft.trim() !== line.note) dispatch({ type: 'setNote', key: line.key, note: draft });
  };
  return (
    <motion.li
      layout
      className="cart-line"
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      transition={micro}
      data-testid="cart-line"
    >
      <div className="cl-top">
        <p className="cl-name">{name}</p>
        <span className="cl-total">
          {total === null ? <span className="price-consult">Precio a consultar</span> : <Amount value={total} />}
        </span>
      </div>
      {details.length > 0 && (
        <ul className="cl-details">
          {details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {editing && (
        <div className="cl-note-edit">
          <label htmlFor={noteId} className="sr-only">
            Nota para {name}
          </label>
          <textarea
            id={noteId}
            className="textarea"
            rows={2}
            maxLength={200}
            value={draft}
            autoFocus
            placeholder="Ej.: sin cebolla"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commit();
              }
              if (e.key === 'Escape') {
                e.stopPropagation();
                e.preventDefault();
                setDraft(line.note);
                setEditing(false);
              }
            }}
          />
        </div>
      )}
      <div className="cl-bottom">
        {editing ? (
          <span className="field-hint">Enter para guardar</span>
        ) : line.note ? (
          <button type="button" className="cl-note" onClick={() => setEditing(true)} aria-label={`Editar nota: ${line.note}`}>
            <IconNote size={14} /> <span>{line.note}</span>
          </button>
        ) : (
          <button type="button" className="cl-add-note" onClick={() => setEditing(true)}>
            <IconNote size={14} /> Añadir nota
          </button>
        )}
        <div className="cl-controls">
          <Stepper
            size="sm"
            value={line.qty}
            min={1}
            onChange={(n) => dispatch({ type: 'setQty', key: line.key, qty: n })}
            label={`Cantidad de ${name}`}
          />
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={() => dispatch({ type: 'remove', key: line.key })}
            aria-label={`Eliminar ${name}`}
          >
            <IconTrash size={16} />
          </button>
        </div>
      </div>
    </motion.li>
  );
}
