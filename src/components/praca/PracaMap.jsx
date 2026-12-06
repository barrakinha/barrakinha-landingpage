import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { CENTER, MAJOR, MINOR, PARK, WALK } from '@/lib/pracaStreets';
import { EASE_OUT } from '@/lib/motion';

/*
  O mapa da página /barrakinha-x-ifood, no mesmo desenho do mapa de
  quem vende (VendorMap): as ruas de verdade em volta da Praça Cívica,
  em Goiânia (OpenStreetMap), chapadas nas cores da marca. Ponto
  público, nada de endereço de ninguém. Substitui a praça isométrica em
  3D, que parecia ilustração de banco de imagem.

  Aqui o mapa é o de quem compra: você (o ponto azul) no meio da praça
  e as barracas abertas em volta, cada uma com o nome da comida. Quando
  o mapa chega na tela, os pinos caem um a um e a linha até a barraca
  mais perto se desenha. Tocar (ou passar o mouse) em outro pino troca
  a linha e o cartão de baixo, com a distância e o tempo a pé.

  Os nomes são tipos de comida, não barracas inventadas. A distância é
  a reta no mapa (1 unidade ≈ 1 m); o tempo, a 80 m por minuto.
*/

const SIZE = 640;
const [CX, CY] = CENTER;
const viewBox = (size, dy) => `${CX - size / 2} ${CY + dy - size / 2} ${size} ${size}`;

const ME = { x: CX + 10, y: CY + 70 };

const PINS = [
  { label: 'Pastel', dx: 165, dy: -60 },
  { label: 'Espetinho', dx: -175, dy: -40 },
  { label: 'Churros', dx: 30, dy: -105 },
  { label: 'Açaí', dx: 195, dy: 140 },
  { label: 'Tapioca', dx: -165, dy: 135 },
].map((pin) => {
  const x = CX + pin.dx;
  const y = CY + pin.dy;
  const meters = Math.round(Math.hypot(x - ME.x, y - ME.y) / 10) * 10;
  return { ...pin, x, y, meters, minutes: Math.max(1, Math.round(meters / 80)) };
});

const NEAREST = PINS.reduce((best, pin, i) => (pin.meters < PINS[best].meters ? i : best), 0);

const Pin = ({ scale, pin, index, selected, live, landed, reduceMotion, onSelect }) => (
  <motion.g
    role="button"
    tabIndex={0}
    aria-label={`${pin.label}, aberta, a ${pin.meters} metros`}
    aria-pressed={selected}
    onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(index)}
    onClick={() => onSelect(index)}
    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(index))}
    className="cursor-pointer outline-none"
    initial={reduceMotion ? false : { y: -50, opacity: 0 }}
    animate={live ? { y: 0, opacity: 1 } : undefined}
    transition={{ type: 'spring', stiffness: 420, damping: 17, delay: landed ? 0 : 0.35 + index * 0.12 }}
  >
    <g transform={`translate(${pin.x} ${pin.y}) scale(${scale})`}>
      <ellipse cx="0" cy="2" rx="7" ry="2.8" fill="#1D1611" opacity="0.16" />
      <motion.g
        animate={{ scale: selected ? 1.18 : 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        style={{ transformOrigin: '0px 0px' }}
      >
        <path
          d="M0 0 C -3 -8, -15 -15, -15 -27 A 15 15 0 1 1 15 -27 C 15 -15, 3 -8, 0 0 Z"
          fill={selected ? '#F85A35' : '#FFFFFF'}
          stroke={selected ? '#FBF7F2' : '#F85A35'}
          strokeWidth="2.5"
        />
        <g transform="translate(-7.5 -34)" fill={selected ? '#FBF7F2' : '#F85A35'}>
          <path d="M0 4.5 L2.2 0 H12.8 L15 4.5 Z" />
          <rect x="1.5" y="6" width="12" height="7.5" rx="1.2" />
        </g>
      </motion.g>
      {/* O nome da comida, numa etiqueta de papel em cima do pino. */}
      <g transform="translate(0 -52)">
        <rect
          x={-(pin.label.length * 4.6 + 12)}
          y="-12"
          width={pin.label.length * 9.2 + 24}
          height="22"
          rx="11"
          fill={selected ? '#1D1611' : '#FBF7F2'}
          stroke={selected ? '#1D1611' : '#DFD5C9'}
          strokeWidth="1"
        />
        <text
          x="0"
          y="4"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fontFamily="Figtree, system-ui, sans-serif"
          fill={selected ? '#FBF7F2' : '#1D1611'}
        >
          {pin.label}
        </text>
      </g>
    </g>
  </motion.g>
);

const PracaMap = ({ className }) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const live = seen || reduceMotion;
  const [selected, setSelected] = useState(NEAREST);

  /* Depois que os pinos caem, mexer neles não espera mais nada. */
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!live) return undefined;
    const timer = setTimeout(() => setLanded(true), reduceMotion ? 0 : 1400);
    return () => clearTimeout(timer);
  }, [live, reduceMotion]);

  /* No celular o mapa encolhe pra ~335 px e o nome dos pinos virava
     texto de 7 px: aproxima o enquadramento e engorda os pinos. */
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const pin = PINS[selected];

  return (
    <div ref={ref} className={className}>
      <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-[#EFE7DE]">
        <motion.svg
          viewBox={compact ? viewBox(480, 40) : viewBox(SIZE, 20)}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          initial={reduceMotion ? false : { scale: 1.1, opacity: 0 }}
          animate={live ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 1.1, ease: EASE_OUT }}
        >
          <g aria-hidden="true">
            <path d={PARK} fill="#DCE0C4" />
            <path d={MINOR} fill="none" stroke="#FBF7F2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={WALK} fill="none" stroke="#FBF7F2" strokeWidth="3" strokeDasharray="2 5" strokeLinecap="round" />
            <path d={MAJOR} fill="none" stroke="#DFD5C9" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
            <path d={MAJOR} fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* A linha de você até a barraca escolhida, desenhada da ponta. */}
          <AnimatePresence initial={false}>
            {live ? (
              <motion.line
                key={selected}
                aria-hidden="true"
                x1={ME.x}
                y1={ME.y}
                x2={pin.x}
                y2={pin.y - 4}
                stroke="#F85A35"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="1 8"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.6, delay: landed ? 0 : 1.1, ease: EASE_OUT }}
              />
            ) : null}
          </AnimatePresence>

          {/* Você: o ponto azul, com uma onda leve em volta. */}
          <g aria-hidden="true">
            {!reduceMotion && live ? (
              <motion.circle
                cx={ME.x}
                cy={ME.y}
                r="10"
                fill="#2F6FED"
                initial={{ scale: 1, opacity: 0.35 }}
                animate={{ scale: 3.2, opacity: 0 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                style={{ transformOrigin: `${ME.x}px ${ME.y}px` }}
              />
            ) : null}
            <circle cx={ME.x} cy={ME.y} r="13" fill="#2F6FED" fillOpacity="0.18" />
            <circle cx={ME.x} cy={ME.y} r="7.5" fill="#2F6FED" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>

          {live
            ? PINS.map((p, index) => (
                <Pin
                  key={p.label}
                  pin={p}
                  scale={compact ? 1.35 : 1}
                  index={index}
                  selected={selected === index}
                  live={live}
                  landed={landed}
                  reduceMotion={reduceMotion}
                  onSelect={setSelected}
                />
              ))
            : null}
        </motion.svg>

        {/* O cartão da barraca escolhida: o que o app mostra ao tocar no pino. */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-[14px] bg-paper px-4 py-3 sm:inset-x-4 sm:bottom-4 sm:px-5 sm:py-4">
          <div className="min-w-0" aria-live="polite">
            <p className="font-display text-[16px] font-bold leading-tight text-ink sm:text-[19px]">{pin.label}</p>
            <p className="mt-0.5 text-[13px] text-ink-muted sm:text-[14px]">
              <span className="font-semibold text-[#1E7B46]">Aberta agora</span> · {pin.meters} m de você
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="display-wide block text-[24px] leading-none tracking-[-0.02em] text-ember-text sm:text-[28px]">{pin.minutes} min</span>
            <span className="text-[12px] text-ink-muted sm:text-[13px]">a pé</span>
          </p>
        </div>

        <p className="absolute right-2 top-2 rounded bg-paper/80 px-1.5 text-[10px] text-ink-muted">© OpenStreetMap</p>
      </div>
    </div>
  );
};

export default PracaMap;
