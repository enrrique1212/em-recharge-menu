import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Category, LineConfig, Product } from '../lib/types';
import { configDetails, displayPriceText, formatRD, orderName, unitPrice, validateConfig } from '../lib/pricing';
import { business } from '../config/business';
import { buildInquiryMessage, buildWhatsAppUrl } from '../lib/whatsapp';
import { micro, popSpring } from '../lib/motion';
import { Modal, SheetHandle } from './Modal';
import { Amount, Stepper } from './Bits';
import { SaladBuilder } from './SaladBuilder';
import { ProductArt } from './ProductArt';
import { IconCheck, IconClose, IconInfo, IconWhatsApp } from './icons';

export interface SheetRequest {
  product: Product;
  category: Category;
  preset?: LineConfig;
}

interface Props {
  request: SheetRequest | null;
  onClose: () => void;
  onAdd: (productId: string, config: LineConfig, qty: number, note: string) => void;
}

export function ProductSheet({ request, onClose, onAdd }: Props) {
  const titleId = useId();
  return (
    <Modal open={!!request} onClose={onClose} labelledBy={titleId} testId="product-sheet">
      {(startDrag) =>
        request && (
          <SheetBody
            key={request.product.id + JSON.stringify(request.preset ?? {})}
            request={request}
            titleId={titleId}
            onClose={onClose}
            onAdd={onAdd}
            startDrag={startDrag}
          />
        )
      }
    </Modal>
  );
}

function SheetBody({
  request,
  titleId,
  onClose,
  onAdd,
  startDrag,
}: Props & { request: SheetRequest; titleId: string; startDrag: (e: React.PointerEvent) => void }) {
  const { product: p, category } = request;
  const [config, setConfig] = useState<LineConfig>(() => request.preset ?? {});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [added, setAdded] = useState(false);
  const [shake, setShake] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  const errors = useMemo(() => validateConfig(p, config), [p, config]);
  const unit = unitPrice(p, config);
  const isConsult = !p.builder && !p.variants && p.price === null;
  const waNumber = business.whatsapp;
  const inquiryUrl = isConsult ? buildWhatsAppUrl(waNumber, buildInquiryMessage(business.name, orderName(p))) : '';

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(onClose, 650);
    return () => window.clearTimeout(t);
  }, [added, onClose]);

  const submit = () => {
    if (added) return;
    if (errors.length) {
      setShowErrors(true);
      setShake((n) => n + 1);
      const firstInvalid = bodyRef.current?.querySelector<HTMLElement>('[data-invalid="true"]');
      firstInvalid?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      firstInvalid?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true });
      return;
    }
    onAdd(p.id, config, qty, note);
    setAdded(true);
  };

  const choiceMissing = (gid: string) => showErrors && !config.choices?.[gid];
  const variantMissing = showErrors && !!p.variants && !config.variantId;

  return (
    <>
      <SheetHandle onPointerDown={startDrag} />
      <header className="sheet-head" onPointerDown={startDrag}>
        <div>
          <p className="sheet-kicker">{category.name}</p>
          <h2 id={titleId} className="sheet-title">
            {p.builder ? 'Arma tu ensalada' : orderName(p)}
          </h2>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
          <IconClose />
        </button>
      </header>

      <div className="sheet-body" ref={bodyRef}>
        {p.builder ? (
          <SaladBuilder product={p} config={config} onChange={setConfig} showErrors={showErrors} />
        ) : (
          <>
            <ProductArt product={p} category={category} variant="sheet" />
            {p.note && <p className="note-badge">{p.note}</p>}
            {p.description && <p className="sheet-desc">{p.description}</p>}
            {p.ingredients && p.ingredients.length > 0 && (
              <section className="field">
                <h3 className="field-label">Lleva</h3>
                <ul className="ingredient-chips">
                  {p.ingredients.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </section>
            )}

            {p.choices?.map((g) => (
              <fieldset className="field" key={g.id} data-invalid={choiceMissing(g.id)}>
                <legend className="field-label">
                  Escoge tu {g.label.toLowerCase()} <span className="req">obligatorio</span>
                </legend>
                <div className="choice-row">
                  {g.options.map((o) => (
                    <label key={o} className="choice-chip">
                      <input
                        type="radio"
                        name={`${p.id}-${g.id}`}
                        value={o}
                        checked={config.choices?.[g.id] === o}
                        onChange={() => setConfig((c) => ({ ...c, choices: { ...c.choices, [g.id]: o } }))}
                      />
                      <span>
                        <IconCheck size={16} className="choice-check" />
                        {o}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="field-hint">Sin costo adicional.</p>
                {choiceMissing(g.id) && (
                  <p className="field-error" role="alert">
                    Elige tu {g.label.toLowerCase()} para continuar.
                  </p>
                )}
              </fieldset>
            ))}

            {p.variants && (
              <fieldset className="field" data-invalid={variantMissing}>
                <legend className="field-label">
                  ¿Cómo la quieres? <span className="req">obligatorio</span>
                </legend>
                <div className="variant-list">
                  {p.variants.options.map((o) => (
                    <label key={o.id} className="variant-card">
                      <input
                        type="radio"
                        name={`${p.id}-variant`}
                        value={o.id}
                        checked={config.variantId === o.id}
                        onChange={() => setConfig((c) => ({ ...c, variantId: o.id }))}
                      />
                      <span className="variant-inner">
                        <span className="radio-dot" aria-hidden="true" />
                        <span className="variant-label">{o.label}</span>
                        <span className="variant-price">{formatRD(o.price)}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {variantMissing && (
                  <p className="field-error" role="alert">
                    Elige cómo quieres tu batida.
                  </p>
                )}
              </fieldset>
            )}

            {p.pendingOption && (
              <div className="field">
                <label className="pending-option">
                  <input
                    type="checkbox"
                    checked={!!config.pendingOption}
                    onChange={(e) => setConfig((c) => ({ ...c, pendingOption: e.target.checked }))}
                  />
                  <span className="pending-box" aria-hidden="true">
                    <IconCheck size={14} />
                  </span>
                  <span className="pending-text">
                    <span className="pending-title">
                      {p.pendingOption.label} <span className="tag-pending">Por confirmar</span>
                    </span>
                    <span className="pending-detail">{p.pendingOption.detail}</span>
                  </span>
                </label>
              </div>
            )}

            {isConsult && (
              <div className="consult-box">
                <IconInfo size={20} />
                <div>
                  <p>
                    <strong>Precio a consultar.</strong> Puedes añadirla a tu pedido; el precio se confirma por WhatsApp
                    y no se suma al total.
                  </p>
                  {inquiryUrl && (
                    <a className="link-btn" href={inquiryUrl} target="_blank" rel="noopener noreferrer">
                      <IconWhatsApp size={18} /> Consultar precio por WhatsApp
                    </a>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <div className="field qty-field">
          <span className="field-label" id={`${titleId}-qty`}>
            Cantidad
          </span>
          <Stepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(99, n)))} label="Cantidad" />
        </div>

        <div className="field">
          <label className="field-label" htmlFor={`${titleId}-note`}>
            Nota para este producto <span className="optional">opcional</span>
          </label>
          <textarea
            id={`${titleId}-note`}
            className="textarea"
            rows={2}
            maxLength={200}
            placeholder={p.builder ? 'Ej.: la vinagreta aparte' : 'Ej.: sin cebolla'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      <footer className="sheet-foot">
        <div className="foot-price" aria-live="polite">
          <span className="foot-price-label">{qty > 1 ? `${qty} × ` : ''}Total</span>
          {unit === null ? (
            <span className="foot-price-value is-consult">
              {p.variants ? displayPriceText(p) : 'Precio a consultar'}
            </span>
          ) : (
            <Amount className="foot-price-value" value={unit * qty} />
          )}
        </div>
        <motion.button
          type="button"
          className={`btn btn-primary btn-add${added ? ' is-added' : ''}`}
          onClick={submit}
          whileTap={{ scale: 0.97 }}
          animate={shake ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
          transition={{ duration: 0.32 }}
          key={`add-${shake}`}
          aria-describedby={showErrors && errors.length ? `${titleId}-err` : undefined}
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span
                key="ok"
                className="btn-add-inner"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={popSpring}
              >
                <IconCheck size={20} /> ¡Añadido!
              </motion.span>
            ) : (
              <motion.span key="add" className="btn-add-inner" exit={{ opacity: 0, y: -6 }} transition={micro}>
                {isConsult ? 'Añadir para consultar' : 'Añadir al pedido'}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
        {showErrors && errors.length > 0 && (
          <p id={`${titleId}-err`} className="sr-only">
            {errors.join(' ')}
          </p>
        )}
        {!p.builder && configDetails(p, config).length > 0 && !added && (
          <p className="foot-summary">{configDetails(p, config).join(' · ')}</p>
        )}
      </footer>
    </>
  );
}
