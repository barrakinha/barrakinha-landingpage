import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { CENTER, MAJOR, MINOR, PARK } from '@/lib/pracaStreets';

/*
  Versão de celular (abaixo de md) de "O que muda com a Barrakinha".

  O título fica preso no alto da tela e a rolagem passa um assunto de
  cada vez embaixo dele, um só na tela: o jeito de hoje aparece e leva o
  risco laranja, e logo depois o jeito com o app acende palavra por
  palavra. Quando o assunto termina, ele sai e entra o próximo. É a
  mesma ideia da versão de desktop (a rolagem é o relógio), só que sem
  quatro linhas ao mesmo tempo, que no celular enchiam a tela e deixavam
  metade do texto apagada.

  No HTML pré-renderizado o primeiro assunto já nasce visível e os outros
  em 0.001 (e não 0: o pré-render reabre todo `opacity:0`). Com menos
  movimento a lista vem inteira e parada, já riscada.
*/
export const rows = [
  {
    topic: 'Achar',
    before: 'Rodar a praça atrás de uma barraca.',
    after: 'Abre o app e vê todas, no mapa.',
  },
  {
    topic: 'Saber se abriu',
    before: 'Chegar lá e dar de cara com ela fechada.',
    after: 'Só aparece no mapa quem está aberto.',
  },
  {
    topic: 'Escolher',
    before: 'Ler o cardápio na fila, na hora de pedir.',
    after: 'Cardápio e preço na mão, antes de sair.',
  },
  {
    topic: 'Pedir',
    before: 'Esperar a vez e contar o troco.',
    after: 'Pede no app, paga no Pix e só busca.',
  },
];

const N = rows.length;

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {children}
    </motion.span>
  );
};

/* Um pedaço do app por assunto, no lugar de um ícone: o mapa com a
   barraca, o "aberta agora", o cardápio com preço e o pedido pronto.
   Desenhados em SVG/HTML, sem imagem, no mesmo traço do resto. */
const CARD = 'h-[148px] w-full max-w-[340px] overflow-hidden rounded-[10px] border border-line-strong bg-white';
const [CX, CY] = CENTER;

const Visual = ({ index }) => {
  if (index === 0) {
    return (
      <div aria-hidden="true" className={`relative ${CARD} bg-[#EFE7DE]`}>
        <svg viewBox={`${CX - 150} ${CY - 20 - 74} 300 148`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <path d={PARK} fill="#DCE0C4" />
          <path d={MINOR} fill="none" stroke="#FBF7F2" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={MAJOR} fill="none" stroke="#DFD5C9" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
          <path d={MAJOR} fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(${CX + 20} ${CY - 5})`}>
            <path d="M0 0 C -3 -8, -15 -15, -15 -27 A 15 15 0 1 1 15 -27 C 15 -15, 3 -8, 0 0 Z" fill="#F85A35" stroke="#FBF7F2" strokeWidth="2.5" />
            <g transform="translate(-7.5 -34)" fill="#FBF7F2"><path d="M0 4.5 L2.2 0 H12.8 L15 4.5 Z" /><rect x="1.5" y="6" width="12" height="7.5" rx="1.2" /></g>
          </g>
          <g transform={`translate(${CX - 70} ${CY + 25})`}>
            <path d="M0 0 C -3 -8, -15 -15, -15 -27 A 15 15 0 1 1 15 -27 C 15 -15, 3 -8, 0 0 Z" fill="#fff" stroke="#F85A35" strokeWidth="2.5" />
            <g transform="translate(-7.5 -34)" fill="#F85A35"><path d="M0 4.5 L2.2 0 H12.8 L15 4.5 Z" /><rect x="1.5" y="6" width="12" height="7.5" rx="1.2" /></g>
          </g>
        </svg>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div aria-hidden="true" className={`${CARD} flex flex-col justify-center gap-3 px-4`}>
        {[['Espetinho', true], ['Pastel', true], ['Açaí', false]].map(([name, open]) => (
          <div key={name} className="flex items-center justify-between">
            <span className={`font-display text-[17px] font-bold ${open ? 'text-ink' : 'text-ink-muted'}`}>{name}</span>
            <span className={`flex items-center gap-1.5 text-[14px] font-semibold ${open ? 'text-[#1E7B46]' : 'text-ink-muted'}`}>
              <span className={`h-2 w-2 rounded-full ${open ? 'bg-[#1E7B46]' : 'bg-ink/25'}`} />
              {open ? 'Aberta agora' : 'Fechada'}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (index === 2) {
    return (
      <div aria-hidden="true" className={`${CARD} flex flex-col justify-center gap-3 px-4`}>
        {[['Espetinho de carne', 'R$ 10,00'], ['Espetinho de frango', 'R$ 9,00'], ['Refrigerante', 'R$ 5,00']].map(([name, price]) => (
          <div key={name} className="flex items-center justify-between text-[16px]">
            <span className="font-semibold text-ink">{name}</span>
            <span className="text-ink-muted">{price}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${CARD} flex items-center gap-4 px-4`}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1E7B46] text-white">
        <svg viewBox="0 0 16 16" className="h-6 w-6"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <div>
        <p className="font-display text-[18px] font-bold leading-tight text-ink">Pedido pronto</p>
        <p className="mt-0.5 text-[14px] text-ink-muted">Pago no Pix · é só retirar</p>
      </div>
    </div>
  );
};

/* O cartão do app em perspectiva: entra deitado, endireita quando o
   assunto chega e vai girando um pouco enquanto a rolagem passa por
   ele. É profundidade de verdade (rotateX/rotateY com perspective), mas
   a peça é o próprio cartão do app, não uma ilustração em 3D. */
const Icon = ({ index, t, first, last }) => {
  const rotateX = useTransform(t, [0, 0.14, 0.86, 1], [first ? 0 : 38, 0, 0, last ? 0 : -30]);
  const rotateY = useTransform(t, [0, 0.14, 0.5, 0.86, 1], [first ? -8 : -22, -8, 0, 8, last ? 8 : 20]);
  const scale = useTransform(t, [0, 0.14, 0.86, 1], [first ? 1 : 0.92, 1, 1, last ? 1 : 0.94]);
  return (
    <div className="mb-8" style={{ perspective: 800 }}>
      <motion.div style={{ rotateX, rotateY, scale, transformStyle: 'preserve-3d', transformOrigin: '50% 60%' }} className="drop-shadow-[0_18px_22px_rgba(29,22,17,0.14)]">
        <Visual index={index} />
      </motion.div>
    </div>
  );
};

const Slide = ({ row, index, progress }) => {
  const a = index / N;
  const b = (index + 1) / N;
  const w = 1 / N;
  const first = index === 0;
  const last = index === N - 1;

  /* Cada assunto entra, fica e sai; o primeiro já nasce visível e o
     último fica até o fim da cena. */
  const opacity = useTransform(
    progress,
    [a, a + 0.1 * w, b - 0.12 * w, b],
    [first ? 1 : 0.001, 1, 1, last ? 1 : 0.001],
  );
  const y = useTransform(progress, [a, a + 0.1 * w, b - 0.12 * w, b], [first ? 0 : 18, 0, 0, last ? 0 : -18]);
  const t = useTransform(progress, [a, b], [0, 1]);

  const strike = useTransform(t, [0.12, 0.4], ['0% 3px', '100% 3px']);
  const beforeColor = useTransform(t, (v) => {
    const k = Math.min(1, Math.max(0, (v - 0.15) / 0.3));
    return `rgb(var(--ink-muted) / ${1 - 0.45 * k})`;
  });
  const words = row.after.split(' ');
  const span = 0.38 / words.length;

  return (
    <motion.li className="[grid-area:1/1]" style={{ opacity, y }} aria-hidden={undefined}>
      <Icon index={index} t={t} first={first} last={last} />
      <p className="text-[21px] leading-snug">
        <motion.span className="strike text-ink-muted" style={{ backgroundSize: strike, color: beforeColor, transition: 'none' }}>
          <span className="sr-only">Sem a Barrakinha: </span>
          {row.before}
        </motion.span>
      </p>
      <p className="mt-6 font-display text-[34px] font-bold leading-[1.12] tracking-[-0.015em] text-ink">
        <span className="sr-only">Com a Barrakinha: </span>
        {words.map((word, i) => (
          <React.Fragment key={i}>
            <Word progress={t} range={[0.48 + i * span, 0.48 + (i + 1.6) * span]}>{word}</Word>
            {i < words.length - 1 ? ' ' : null}
          </React.Fragment>
        ))}
      </p>
    </motion.li>
  );
};

const Dots = ({ active }) => (
  <div aria-hidden="true" className="flex gap-1.5">
    {rows.map((row, i) => (
      <span
        key={row.topic}
        className={`h-1 rounded-full transition-all duration-300 ${i === active ? 'w-7 bg-ember' : 'w-1.5 bg-ink/20'}`}
      />
    ))}
  </div>
);

/* Sem animação: a lista inteira, já riscada. */
const StaticList = () => (
  <ul className="mt-8 border-b border-line-strong">
    {rows.map((row) => (
      <li key={row.topic} className="border-t border-line-strong py-6">
        <p className="text-[18px] leading-snug">
          <span className="strike is-struck text-ink-muted">
            <span className="sr-only">Sem a Barrakinha: </span>
            {row.before}
          </span>
        </p>
        <p className="mt-3 font-display text-[24px] font-bold leading-snug text-ink">
          <span className="sr-only">Com a Barrakinha: </span>
          {row.after}
        </p>
      </li>
    ))}
  </ul>
);

const BeforeAfterPinned = () => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(N - 1, Math.max(0, Math.floor(v * N)))));

  if (reduceMotion) {
    return (
      <div>
        <SectionHeading title="O que muda com a Barrakinha" />
        <StaticList />
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[380vh]">
      <div className="sticky top-16 flex h-[calc(100svh-4rem-72px)] flex-col pb-5 pt-6">
        <SectionHeading title="O que muda com a Barrakinha" />
        <ol className="grid flex-1 content-center">
          {rows.map((row, i) => (
            <Slide key={row.topic} row={row} index={i} progress={scrollYProgress} />
          ))}
        </ol>
        <div className="pt-4"><Dots active={active} /></div>
      </div>
    </div>
  );
};

export default BeforeAfterPinned;
