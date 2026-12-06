import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CENTER, MAJOR, MINOR, PARK, WALK } from '@/lib/pracaStreets';
import { EASE_OUT } from '@/lib/motion';

/*
  O mapa do hero de quem vende.

  Não é desenho inventado: são as ruas de verdade em volta da Praça
  Cívica, em Goiânia (OpenStreetMap, gerado uma vez em
  src/lib/pracaStreets.js), pintadas nas cores da marca. Ponto público,
  nada de endereço de ninguém.

  O que acontece:
  - Quando chega na tela, o mapa assenta (sai de um zoom leve) e o
    pino da barraca cai com mola no meio da praça.
  - Em volta do pino aparecem os pontinhos de quem está por perto.
  - O cartão embaixo tem a chave "Aberta / Fechada", igual à do app:
    fechar tira o pino e as pessoas param de ver a barraca. É o
    "no mapa só enquanto vende" mostrado em vez de dito.
  - Rolando a página, o mapa aproxima devagar do pino.

  Com menos movimento, tudo já nasce no lugar e a chave troca sem
  animação. O pré-render sai com a barraca aberta.
*/

const SIZE = 560;
const [CX, CY] = CENTER;
const VIEW = `${CX - SIZE / 2} ${CY - SIZE / 2} ${SIZE} ${SIZE}`;

/* Quem está por perto: posições em volta do pino, em unidades do mapa. */
const PEOPLE = [
  [-120, -70], [95, -110], [150, 60], [-70, 130], [40, 175], [-180, 40],
];

const Pin = () => (
  <g>
    <ellipse cx="0" cy="2" rx="9" ry="3.5" fill="#1D1611" opacity="0.18" />
    <path
      d="M0 0 C -4 -10, -20 -20, -20 -36 A 20 20 0 1 1 20 -36 C 20 -20, 4 -10, 0 0 Z"
      fill="#F85A35"
      stroke="#FBF7F2"
      strokeWidth="3"
    />
    {/* Toldinho dentro do pino: a marca da barraca. */}
    <g transform="translate(-10 -45)" fill="#FBF7F2">
      <path d="M0 6 L3 0 H17 L20 6 Z" />
      <rect x="2" y="8" width="16" height="10" rx="1.5" />
    </g>
  </g>
);

const VendorMap = ({ className }) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(true);
  const live = seen || reduceMotion;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  /* Depois do primeiro pouso, a chave é da pessoa. */
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!live) return undefined;
    const timer = setTimeout(() => setLanded(true), reduceMotion ? 0 : 1400);
    return () => clearTimeout(timer);
  }, [live, reduceMotion]);

  const showPin = open && live;

  return (
    <div ref={ref} className={className}>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] bg-[#EFE7DE] sm:aspect-square">
        <motion.svg
          viewBox={VIEW}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
          initial={reduceMotion ? false : { scale: 1.12, opacity: 0 }}
          animate={live ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 1.1, ease: EASE_OUT }}
        >
          <motion.g style={reduceMotion ? undefined : { scale: zoom, transformOrigin: `${CX}px ${CY}px` }}>
            <path d={PARK} fill="#DCE0C4" />
            <path d={MINOR} fill="none" stroke="#FBF7F2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={WALK} fill="none" stroke="#FBF7F2" strokeWidth="3" strokeDasharray="2 5" strokeLinecap="round" />
            <path d={MAJOR} fill="none" stroke="#DFD5C9" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <path d={MAJOR} fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />

            {/* Raio de quem enxerga a barraca: um círculo que se abre. */}
            <AnimatePresence>
              {showPin ? (
                <motion.circle
                  key="raio"
                  cx={CX}
                  cy={CY}
                  r="210"
                  fill="#F85A35"
                  fillOpacity="0.07"
                  stroke="#F85A35"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                  style={{ transformOrigin: `${CX}px ${CY}px` }}
                  initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.9, delay: landed ? 0 : 0.7, ease: EASE_OUT }}
                />
              ) : null}
            </AnimatePresence>

            {/* Gente por perto. Com a barraca aberta, cada um "vê" ela. */}
            {live
              ? PEOPLE.map(([dx, dy], i) => (
                  <motion.g
                    key={i}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0 }}
                    animate={{ opacity: open ? 1 : 0.45, scale: 1 }}
                    transition={{ duration: 0.4, delay: landed ? 0 : 0.9 + i * 0.08, ease: EASE_OUT }}
                    style={{ transformOrigin: `${CX + dx}px ${CY + dy}px` }}
                  >
                    <circle cx={CX + dx} cy={CY + dy} r="9" fill="#2F6FED" fillOpacity="0.18" />
                    <circle cx={CX + dx} cy={CY + dy} r="5" fill="#2F6FED" stroke="#FFFFFF" strokeWidth="2" />
                  </motion.g>
                ))
              : null}

            <AnimatePresence>
              {showPin ? (
                <motion.g
                  key="pino"
                  initial={reduceMotion ? false : { y: -60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { y: -24, opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: landed ? 0 : 0.45 }}
                >
                  <g transform={`translate(${CX} ${CY}) scale(1.15)`}>
                    <Pin />
                  </g>
                </motion.g>
              ) : null}
            </AnimatePresence>
          </motion.g>
        </motion.svg>

        {/* O cartão da barraca, com a mesma chave do app. */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-[10px] bg-paper px-4 py-3 sm:inset-x-5 sm:bottom-5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <p className="font-display text-[16px] font-bold leading-tight text-ink sm:text-[18px]">Sua barraca</p>
            <p className="mt-0.5 text-[14px] leading-snug text-ink-muted" aria-live="polite">
              {open ? 'Aberta. Quem está por perto vê você no mapa.' : 'Fechada. Ela sai do mapa até você abrir.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={open}
            aria-label="Barraca aberta"
            onClick={() => setOpen((v) => !v)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${open ? 'bg-ember' : 'bg-line-strong'}`}
          >
            <motion.span
              className="absolute left-1 top-1 block h-6 w-6 rounded-full bg-white"
              animate={{ x: open ? 24 : 0 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 32 }}
            />
          </button>
        </div>

        <p className="absolute right-2 top-2 rounded bg-paper/80 px-1.5 text-[10px] text-ink-muted">© OpenStreetMap</p>
      </div>
    </div>
  );
};

export default VendorMap;
