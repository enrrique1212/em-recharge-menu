import { AnimatePresence, motion } from 'motion/react';
import { business } from '../config/business';
import { formatRD } from '../lib/pricing';
import { quick } from '../lib/motion';
import { IconMinus, IconPlus } from './icons';

/** Marca: logo real si existe en la config; si no, composición tipográfica. */
export function Wordmark({ size = 'md', onDark = false }: { size?: 'md' | 'lg'; onDark?: boolean }) {
  if (business.logo) {
    const { src, srcSet, alt, width, height, badge } = business.logo;
    if (size === 'lg' && badge) {
      return (
        <img className="logo logo-lg" src={badge.src} alt={alt} width={badge.width} height={badge.height} loading="lazy" decoding="async" />
      );
    }
    return (
      <img
        className={`logo logo-${size}`}
        src={src}
        srcSet={srcSet}
        sizes="80px"
        alt={alt}
        width={width}
        height={height}
        decoding="async"
      />
    );
  }
  return (
    <span className={`wordmark wordmark-${size}${onDark ? ' on-dark' : ''}`} aria-label={business.name}>
      <span className="wordmark-em" aria-hidden="true">
        {business.wordmark.strong}
      </span>
      <span className="wordmark-rest" aria-hidden="true">
        {business.wordmark.rest}
      </span>
    </span>
  );
}

/** Importe que cambia con un desplazamiento discreto. */
export function Amount({ value, className }: { value: number; className?: string }) {
  const text = formatRD(value);
  return (
    <span className={`amount ${className ?? ''}`}>
      <span className="sr-only">{text}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          aria-hidden="true"
          className="amount-inner"
          initial={{ y: '-45%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '45%', opacity: 0 }}
          transition={quick}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  size = 'md',
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={label}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={value <= 1 && min === 0 ? 'Quitar' : 'Restar uno'}
      >
        <IconMinus size={size === 'sm' ? 16 : 18} />
      </motion.button>
      <span className="stepper-value" aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={quick}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Sumar uno"
      >
        <IconPlus size={size === 'sm' ? 16 : 18} />
      </motion.button>
    </div>
  );
}
