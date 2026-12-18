import { AnimatePresence, motion } from 'motion/react';
import type { Category, LineConfig, Product } from '../lib/types';
import { displayPrice, displayPriceText, formatRD } from '../lib/pricing';
import { useReveal } from '../hooks/hooks';
import { micro } from '../lib/motion';
import { Motif } from './ProductArt';
import { IconArrowDown, IconBolt, IconLeaf, IconPlus } from './icons';

export type OpenProduct = (product: Product, category: Category, preset?: LineConfig) => void;

const press = { whileTap: { scale: 0.975 }, transition: micro };

function PriceTag({ p, className = '' }: { p: Product; className?: string }) {
  const d = displayPrice(p);
  if (d.kind === 'consult') return <span className={`price price-consult ${className}`}>Consultar precio</span>;
  if (d.kind === 'from')
    return (
      <span className={`price ${className}`}>
        <small>Desde</small> {formatRD(d.amount)}
      </span>
    );
  return <span className={`price ${className}`}>{displayPriceText(p)}</span>;
}

function AddPill({ label = 'Añadir' }: { label?: string }) {
  return (
    <span className="add-pill" aria-hidden="true">
      {label === 'Añadir' && <IconPlus size={18} strokeWidth={2.5} />}
      <span className="add-pill-text">{label}</span>
    </span>
  );
}

const listAnim = {
  layout: true,
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: micro,
} as const;

export function MenuSection({ category, index, onOpen }: { category: Category; index: number; onOpen: OpenProduct }) {
  const ref = useReveal<HTMLElement>();
  const titleId = `title-${category.id}`;
  return (
    <section
      id={`cat-${category.id}`}
      ref={ref}
      className={`menu-section layout-${category.layout}`}
      aria-labelledby={titleId}
    >
      <header className="section-head">
        <span className="section-index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <h2 id={titleId} className="section-title">
            {category.name}
          </h2>
          {category.kicker && <p className="section-kicker">{category.kicker}</p>}
        </div>
      </header>
      <SectionBody category={category} onOpen={onOpen} />
    </section>
  );
}

function SectionBody({ category: c, onOpen }: { category: Category; onOpen: OpenProduct }) {
  switch (c.layout) {
    case 'rows':
      return (
        <ul className="rows">
          <AnimatePresence initial={false} mode="popLayout">
            {c.products.map((p) => (
              <motion.li key={p.id} {...listAnim}>
                <motion.button type="button" className="row-item" onClick={() => onOpen(p, c)} {...press}>
                  <span className="row-badge" style={{ ['--accent' as string]: p.accent }} aria-hidden="true">
                    <Motif layout="rows" />
                  </span>
                  <span className="row-main">
                    <span className="row-name">{p.name}</span>
                    <span className="row-ings">{p.ingredients?.join(' · ')}</span>
                  </span>
                  <span className="row-side">
                    <PriceTag p={p} />
                    <AddPill />
                  </span>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      );

    case 'feature':
      return (
        <ul className="features">
          <AnimatePresence initial={false} mode="popLayout">
            {c.products.map((p, i) => (
              <motion.li key={p.id} {...listAnim} className={i === 0 ? 'is-first' : ''}>
                <motion.button
                  type="button"
                  className="feature-card"
                  style={{ ['--accent' as string]: p.accent }}
                  onClick={() => onOpen(p, c)}
                  {...press}
                >
                  <span className="feature-art" aria-hidden="true">
                    <Motif layout="feature" />
                  </span>
                  <span className="feature-name">{p.name}</span>
                  {p.description && <span className="feature-desc">{p.description}</span>}
                  <span className="feature-ings">
                    {p.ingredients?.map((i) => (
                      <span key={i}>{i}</span>
                    ))}
                  </span>
                  <span className="feature-foot">
                    <PriceTag p={p} />
                    <AddPill />
                  </span>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      );

    case 'builder': {
      const p = c.products[0];
      const b = p.builder!;
      return (
        <div className="builder-teaser">
          <div className="teaser-copy">
            <p className="teaser-lead">{p.description}</p>
            <ol className="teaser-steps">
              <li>
                <span>1</span> Escoge hasta {b.maxIngredients} ingredientes
              </li>
              <li>
                <span>2</span> Elige tu vinagreta
              </li>
              <li>
                <span>3</span> Listo: el total se calcula solo
              </li>
            </ol>
            <motion.button type="button" className="btn btn-aqua teaser-cta" onClick={() => onOpen(p, c)} {...press}>
              <IconLeaf size={20} /> Arma tu ensalada
            </motion.button>
          </div>
          <div className="teaser-prices">
            <p className="teaser-prices-title">Ingredientes</p>
            <ul>
              {b.ingredients.map((i) => (
                <li key={i.id}>
                  <span className="dot" style={{ background: i.color }} aria-hidden="true" />
                  <span className="tp-name">{i.label}</span>
                  <span className="tp-price">{formatRD(i.price)}</span>
                </li>
              ))}
            </ul>
            <p className="teaser-vin">
              <strong>Vinagretas:</strong> {b.vinaigrettes.join(' · ')}
            </p>
          </div>
        </div>
      );
    }

    case 'spotlight':
      return (
        <div className="spotlights">
          {c.products.map((p) => (
            <motion.button
              key={p.id}
              type="button"
              className="spotlight"
              style={{ ['--accent' as string]: p.accent }}
              onClick={() => onOpen(p, c)}
              {...press}
            >
              <span className="spotlight-art" aria-hidden="true">
                <Motif layout="spotlight" />
              </span>
              <span className="spotlight-copy">
                <span className="spotlight-name">{p.name}</span>
                <span className="spotlight-ings">
                  {p.ingredients?.map((i) => (
                    <span key={i}>{i}</span>
                  ))}
                </span>
                <span className="spotlight-foot">
                  <PriceTag p={p} className="price-xl" />
                  <AddPill />
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      );

    case 'tiles':
      return (
        <ul className="tiles">
          <AnimatePresence initial={false} mode="popLayout">
            {c.products.map((p) => (
              <motion.li key={p.id} {...listAnim}>
                <motion.button
                  type="button"
                  className="tile"
                  style={{ ['--accent' as string]: p.accent }}
                  onClick={() => onOpen(p, c)}
                  {...press}
                >
                  <span className="tile-glass" aria-hidden="true">
                    <span className="tile-liquid" />
                  </span>
                  <span className="tile-name">
                    <span className="sr-only">Jugo de </span>
                    {p.name}
                  </span>
                  <PriceTag p={p} />
                  <span className="tile-plus" aria-hidden="true">
                    <IconPlus size={16} strokeWidth={2.6} />
                  </span>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      );

    case 'matrix':
      return (
        <div className="matrix">
          <div className="matrix-head" aria-hidden="true">
            <span />
            {c.products[0]?.variants?.options.map((o) => <span key={o.id}>{o.label}</span>)}
          </div>
          <ul>
            <AnimatePresence initial={false} mode="popLayout">
              {c.products.map((p) => (
                <motion.li key={p.id} className="matrix-row" style={{ ['--accent' as string]: p.accent }} {...listAnim}>
                  <span className="matrix-name">
                    <span className="dot dot-lg" aria-hidden="true" />
                    {p.name}
                  </span>
                  <span className="matrix-opts">
                    {p.variants?.options.map((o) => (
                      <motion.button
                        key={o.id}
                        type="button"
                        className="matrix-btn"
                        onClick={() => onOpen(p, c, { variantId: o.id })}
                        aria-label={`Batida de ${p.name} ${o.label.toLowerCase()}, ${formatRD(o.price)}`}
                        {...press}
                      >
                        <span className="matrix-btn-label">{o.label.replace('Con ', '')}</span>
                        <span className="matrix-btn-price">{formatRD(o.price)}</span>
                      </motion.button>
                    ))}
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <p className="matrix-foot">Toca un precio para añadirla.</p>
        </div>
      );

    case 'dark':
      return (
        <ul className="darks">
          <AnimatePresence initial={false} mode="popLayout">
            {c.products.map((p) => (
              <motion.li key={p.id} {...listAnim}>
                <motion.button
                  type="button"
                  className="dark-card"
                  style={{ ['--accent' as string]: p.accent }}
                  onClick={() => onOpen(p, c)}
                  {...press}
                >
                  <span className="dark-top">
                    <IconBolt size={22} className="dark-bolt" />
                    {p.note && <span className="note-badge on-dark">{p.note}</span>}
                  </span>
                  <span className="dark-name">{p.name}</span>
                  <span className="dark-ings">{p.ingredients?.join(' · ')}</span>
                  {p.pendingOption && (
                    <span className="dark-pending">
                      {p.pendingOption.label}: <em>precio por confirmar</em>
                    </span>
                  )}
                  <span className="dark-foot">
                    <PriceTag p={p} />
                    <AddPill label={p.price === null ? 'Ver detalles' : 'Añadir'} />
                  </span>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      );

    case 'list':
      return (
        <ul className="list">
          <AnimatePresence initial={false} mode="popLayout">
            {c.products.map((p) => (
              <motion.li key={p.id} {...listAnim}>
                <motion.button type="button" className="list-item" onClick={() => onOpen(p, c)} {...press}>
                  <span className="list-name">{p.name}</span>
                  <span className="list-dots" aria-hidden="true" />
                  <PriceTag p={p} />
                  <span className="list-plus" aria-hidden="true">
                    <IconPlus size={16} strokeWidth={2.6} />
                  </span>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      );
  }
}

export function ScrollCue() {
  return <IconArrowDown size={18} />;
}
