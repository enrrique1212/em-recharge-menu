import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { business } from '../config/business';
import { buildWhatsAppUrl, normalizePhone } from '../lib/whatsapp';
import { formatRD } from '../lib/pricing';
import { EASE_OUT, micro } from '../lib/motion';
import { useReducedMotion } from '../hooks/hooks';
import { Wordmark } from '../components/Bits';
import { IconArrowDown, IconBag, IconCheck } from '../components/icons';
import { sampleMessage, sampleTotals } from './sampleOrder';

const STEPS = [
  {
    title: 'El cliente arma su pedido',
    text: 'Desde el menú en su celular elige productos, pan, variantes y su ensalada. El total se calcula solo.',
  },
  {
    title: 'Toca “Enviar pedido por WhatsApp”',
    text: 'Se abre su WhatsApp con el pedido ya escrito, dirigido al número del negocio. Solo tiene que enviarlo.',
  },
  {
    title: 'Te llega el mensaje y confirmas',
    text: 'Recibes el detalle completo en el chat. Confirmas disponibilidad, el precio de lo que esté “a consultar” y la hora.',
  },
];

const REPLY = '¡Hola! Recibimos tu pedido. Te confirmamos la disponibilidad y el precio de la batida especial en un momento.';

type Stage = 0 | 1 | 2 | 3 | 4;

export default function DemoApp() {
  const reduce = useReducedMotion();
  return (
    <>
      <header className="demo-top">
        <div className="container demo-top-inner">
          <Wordmark />
          <span className="demo-tag">Demo para el negocio</span>
        </div>
      </header>
      <main className="demo">
        <section className="container demo-hero">
          <motion.p
            className="demo-kicker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
          >
            Pedidos por WhatsApp
          </motion.p>
          <motion.h1
            className="demo-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
          >
            Así te llegan los pedidos
          </motion.h1>
          <motion.p
            className="demo-lead"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.12 }}
          >
            Sin apps nuevas ni pagos en línea: el pedido llega como un mensaje normal a tu WhatsApp, ordenado y con
            el total calculado.
          </motion.p>
        </section>

        <section className="container demo-grid">
          <ol className="demo-steps" aria-label="Cómo funciona">
            {STEPS.map((s, i) => (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT, delay: 0.18 + i * 0.08 }}
              >
                <span className="demo-step-n" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h2>{s.title}</h2>
                  <p>{s.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>

          <PhoneDemo reduce={reduce} />
        </section>

        <section className="container demo-actions">
          <a className="btn btn-primary" href="../">
            <IconBag size={20} /> Abrir el menú
          </a>
          <TryWithMyNumber />
          <p className="demo-fine">
            Para que el botón “Enviar pedido por WhatsApp” aparezca en el menú, solo falta configurar el número de
            WhatsApp del negocio. {business.whatsapp ? '' : 'Hoy el menú permite copiar el resumen del pedido.'}
          </p>
        </section>
      </main>
    </>
  );
}

function PhoneDemo({ reduce }: { reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [stage, setStage] = useState<Stage>(0);
  const [run, setRun] = useState(0);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setStage(4);
      return;
    }
    setStage(1);
    const t = [
      window.setTimeout(() => setStage(2), 1100),
      window.setTimeout(() => setStage(3), 2600),
      window.setTimeout(() => setStage(4), 3700),
    ];
    return () => t.forEach(window.clearTimeout);
  }, [inView, reduce, run]);

  useEffect(() => {
    const el = chatRef.current;
    if (!el || stage < 3) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [stage, reduce]);

  const replay = () => {
    setStage(0);
    chatRef.current?.scrollTo({ top: 0 });
    setRun((n) => n + 1);
  };

  const bubbleIn = { initial: { opacity: 0, y: 18, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.38, ease: EASE_OUT } };

  return (
    <div className="phone-wrap" ref={ref}>
      <p className="sample-flag">
        <span>Pedido de ejemplo</span> Datos ficticios para mostrar el formato
      </p>
      <div className="phone" role="img" aria-label="Simulación de un chat en el teléfono del negocio recibiendo un pedido de ejemplo">
        <div className="phone-notch" aria-hidden="true" />
        <div className="chat-bar" aria-hidden="true">
          <span className="chat-avatar">C</span>
          <div>
            <p className="chat-name">Cliente de ejemplo</p>
            <p className="chat-status">{stage === 1 ? 'escribiendo…' : 'en línea'}</p>
          </div>
        </div>
        <div className="chat-body" ref={chatRef} aria-hidden="true">
          <p className="chat-day">Hoy</p>
          <AnimatePresence>
            {stage === 1 && <Typing key="t1" side="in" />}
          </AnimatePresence>
          {stage >= 2 && (
            <motion.div className="bubble bubble-in" {...bubbleIn} data-testid="demo-message">
              <pre>{sampleMessage}</pre>
              <span className="bubble-time">10:24</span>
            </motion.div>
          )}
          <AnimatePresence>
            {stage === 3 && <Typing key="t2" side="out" />}
          </AnimatePresence>
          {stage >= 4 && (
            <motion.div className="bubble bubble-out" {...bubbleIn}>
              <p>{REPLY}</p>
              <span className="bubble-time">
                10:25 <IconCheck size={13} />
              </span>
            </motion.div>
          )}
        </div>
        <div className="chat-input" aria-hidden="true">
          <span>Mensaje</span>
        </div>
      </div>
      {/* Texto accesible del mensaje (el teléfono es decorativo) */}
      <details className="demo-raw">
        <summary>Ver el texto del mensaje</summary>
        <pre>{sampleMessage}</pre>
      </details>
      <p className="demo-summary">
        Total del ejemplo: <strong>{formatRD(sampleTotals.total)}</strong>
        {sampleTotals.hasPending ? ' (parcial: la batida especial es “a consultar”)' : ''}
      </p>
      <button type="button" className="text-btn replay" onClick={replay}>
        <IconArrowDown size={16} style={{ transform: 'rotate(180deg)' }} /> Ver la animación de nuevo
      </button>
    </div>
  );
}

function Typing({ side }: { side: 'in' | 'out' }) {
  return (
    <motion.div
      className={`bubble bubble-${side} typing`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={micro}
    >
      <span />
      <span />
      <span />
    </motion.div>
  );
}

/** Prueba real: abre wa.me hacia TU número con el mensaje de ejemplo. El número no se guarda. */
function TryWithMyNumber() {
  const id = useId();
  const [phone, setPhone] = useState('');
  const normalized = normalizePhone(phone);
  const url = normalized ? buildWhatsAppUrl(normalized, sampleMessage) : '';
  return (
    <form className="try" onSubmit={(e) => e.preventDefault()} autoComplete="off">
      <label htmlFor={id} className="field-label">
        Probar con mi número
      </label>
      <p className="field-hint">
        Escribe tu número y se abrirá WhatsApp con este mensaje de ejemplo dirigido a ti. No se guarda en ningún
        lado.
      </p>
      <div className="try-row">
        <input
          id={id}
          className="input"
          type="tel"
          inputMode="tel"
          placeholder="809 555 1234"
          value={phone}
          maxLength={20}
          onChange={(e) => setPhone(e.target.value)}
          aria-describedby={`${id}-state`}
        />
        <AnimatePresence initial={false}>
          {url ? (
            <motion.a
              key="go"
              className="btn btn-wa"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={micro}
              data-testid="try-link"
            >
              Abrir WhatsApp
            </motion.a>
          ) : (
            <button key="off" type="button" className="btn btn-ghost" disabled>
              Abrir WhatsApp
            </button>
          )}
        </AnimatePresence>
      </div>
      <p id={`${id}-state`} className="field-hint" aria-live="polite">
        {phone && !normalized ? 'Escribe el número completo (10 dígitos, ej. 809 555 1234).' : ''}
      </p>
    </form>
  );
}
