import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { LineConfig, Product } from '../lib/types';
import { formatRD, unitPrice } from '../lib/pricing';
import { micro, popSpring } from '../lib/motion';
import { IconCheck } from './icons';

interface Props {
  product: Product;
  config: LineConfig;
  onChange: (c: LineConfig) => void;
  showErrors: boolean;
}

/** Posiciones fijas dentro del bowl para cada ingrediente elegido (en orden de selección). */
const SPOTS = [
  [92, 66],
  [128, 60],
  [74, 84],
  [110, 84],
  [146, 80],
  [92, 100],
  [128, 100],
];

export function SaladBuilder({ product: p, config, onChange, showErrors }: Props) {
  const b = p.builder!;
  const selected = config.ingredients ?? [];
  const max = b.maxIngredients;
  const full = selected.length >= max;
  const [limitHit, setLimitHit] = useState(false);
  const total = unitPrice(p, config) ?? 0;

  useEffect(() => {
    if (!full) setLimitHit(false);
  }, [full]);

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange({ ...config, ingredients: selected.filter((x) => x !== id) });
      return;
    }
    if (full) {
      setLimitHit(true);
      return;
    }
    onChange({ ...config, ingredients: [...selected, id] });
  };

  const chosen = selected.map((id) => b.ingredients.find((i) => i.id === id)!).filter(Boolean);
  const emptyError = showErrors && selected.length === 0;
  const vinError = showErrors && !config.vinaigrette;

  return (
    <div className="builder">
      <div className="builder-top">
        <Bowl colors={chosen.map((c) => c.color)} ids={chosen.map((c) => c.id)} />
        <div className="builder-status">
          <p className="builder-count" aria-live="polite">
            <strong>{selected.length}</strong> de {max} ingredientes
          </p>
          <div
            className="progress"
            role="progressbar"
            aria-label="Ingredientes elegidos"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={selected.length}
          >
            <motion.span
              className="progress-fill"
              initial={false}
              animate={{ scaleX: selected.length / max }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            />
          </div>
          <p className="builder-hint">El precio es la suma de lo que elijas. La vinagreta no suma.</p>
        </div>
      </div>

      <fieldset className="field" data-invalid={emptyError}>
        <legend className="field-label">
          Ingredientes <span className="req">hasta {max}</span>
        </legend>
        <div className="ing-grid">
          {b.ingredients.map((ing) => {
            const on = selected.includes(ing.id);
            const blocked = !on && full;
            return (
              <motion.button
                key={ing.id}
                type="button"
                className={`ing${on ? ' is-on' : ''}${blocked ? ' is-blocked' : ''}`}
                aria-pressed={on}
                aria-disabled={blocked || undefined}
                onClick={() => toggle(ing.id)}
                whileTap={{ scale: 0.95 }}
                style={{ ['--ing' as string]: ing.color }}
                data-testid={`ing-${ing.id}`}
              >
                <span className="ing-check" aria-hidden="true">
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={popSpring}
                      >
                        <IconCheck size={14} strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="ing-name">{ing.label}</span>
                <span className="ing-price">{formatRD(ing.price)}</span>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence>
          {limitHit && (
            <motion.p
              className="limit-msg"
              role="status"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={micro}
            >
              Ya tienes {max} ingredientes. Quita uno para cambiarlo.
            </motion.p>
          )}
        </AnimatePresence>
        {emptyError && (
          <p className="field-error" role="alert">
            Elige al menos un ingrediente.
          </p>
        )}
      </fieldset>

      <fieldset className="field" data-invalid={vinError}>
        <legend className="field-label">
          Vinagreta <span className="req">obligatorio</span>
        </legend>
        <div className="choice-row">
          {b.vinaigrettes.map((v) => (
            <label key={v} className="choice-chip">
              <input
                type="radio"
                name="vinagreta"
                value={v}
                checked={config.vinaigrette === v}
                onChange={() => onChange({ ...config, vinaigrette: v })}
              />
              <span>
                <IconCheck size={16} className="choice-check" />
                {v}
              </span>
            </label>
          ))}
        </div>
        {vinError && (
          <p className="field-error" role="alert">
            Elige tu vinagreta.
          </p>
        )}
      </fieldset>

      <section className="builder-summary" aria-label="Resumen de tu ensalada">
        <h3 className="field-label">Tu ensalada</h3>
        {chosen.length === 0 ? (
          <p className="muted">Todavía no has elegido ingredientes.</p>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {chosen.map((c) => (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={micro}
                >
                  <span className="dot" style={{ background: c.color }} />
                  {c.label}
                  <span className="summary-price">{formatRD(c.price)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
            {config.vinaigrette && (
              <li className="summary-vin">
                <span className="dot dot-vin" />
                Vinagreta {config.vinaigrette}
                <span className="summary-price">incluida</span>
              </li>
            )}
          </ul>
        )}
        <p className="summary-total">
          Subtotal por ensalada <strong>{formatRD(total)}</strong>
        </p>
      </section>
    </div>
  );
}

function Bowl({ colors, ids }: { colors: string[]; ids: string[] }) {
  return (
    <svg className="bowl" viewBox="0 0 220 150" role="img" aria-label={`Bowl con ${ids.length} ingredientes`}>
      <defs>
        <clipPath id="bowl-clip">
          <path d="M28 70h164c0 40-36 66-82 66S28 110 28 70z" />
        </clipPath>
        <clipPath id="bowl-fill-clip">
          <path d="M32 0h156v70c0 40-34 64-78 64S32 110 32 70z" />
        </clipPath>
      </defs>
      <ellipse cx="110" cy="142" rx="70" ry="6" fill="rgba(0,0,0,.08)" />
      <rect x="20" y="40" width="180" height="110" fill="#F3EEE2" clipPath="url(#bowl-clip)" />
      <g clipPath="url(#bowl-fill-clip)">
        <AnimatePresence>
          {ids.map((id, i) => {
            const [x, y] = SPOTS[i % SPOTS.length];
            return (
              <motion.g
                key={id}
                initial={{ y: -70, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -30, opacity: 0 }}
                transition={popSpring}
              >
                <circle cx={x} cy={y} r="17" fill={colors[i]} />
                <circle cx={x - 5} cy={y - 5} r="5" fill="rgba(255,255,255,.35)" />
              </motion.g>
            );
          })}
        </AnimatePresence>
      </g>
      <path d="M28 70h164c0 40-36 66-82 66S28 110 28 70z" fill="none" stroke="#0B7468" strokeWidth="5" />
      <path d="M22 70h176" stroke="#0B7468" strokeWidth="6" strokeLinecap="round" />
      <path className="bowl-leaf" d="M160 40c10-14 26-18 36-16-4 12-16 22-36 16z" fill="#3DBFB8" />
    </svg>
  );
}
