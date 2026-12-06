import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';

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

/* Um ícone chapado por assunto, em laranja, pra a tela não ficar vazia:
   mapa, relógio, cardápio, sacola. */
const ICONS = [
  <g key="mapa"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 1 1 13 0c0 4.8-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></g>,
  <g key="relogio"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></g>,
  <g key="cardapio"><rect x="5.5" y="3.5" width="13" height="17" rx="2" /><path d="M9 8.5h6M9 12.5h6M9 16.5h3.5" /></g>,
  <g key="sacola"><path d="M6 8.5h12l-1 11.5H7L6 8.5z" /><path d="M9 8.5a3 3 0 0 1 6 0" /></g>,
];

const Icon = ({ index }) => (
  <span aria-hidden="true" className="mb-9 grid h-20 w-20 place-items-center rounded-[10px] bg-ember text-white">
    <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[index]}
    </svg>
  </span>
);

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
      <Icon index={index} />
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
