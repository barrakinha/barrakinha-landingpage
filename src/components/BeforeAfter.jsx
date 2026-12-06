import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';
import SectionHeading from '@/components/SectionHeading';

/*
  "O que muda com a Barrakinha" — o jeito de hoje riscado, e o jeito
  novo do lado.

  Antes eram dois cartões com X e visto, o desenho de tabela
  comparativa que toda página tem. Agora é uma lista só, linha por
  linha: o assunto, o jeito de hoje (que leva um risco laranja quando a
  linha chega na tela, como quem corrige à mão uma lista de papel) e o
  jeito com o app, em negrito.

  A linha anda com a rolagem, não com o relógio: conforme ela sobe na
  tela, o risco corre pelo jeito de hoje junto com o dedo, e logo
  depois o jeito novo acende palavra por palavra. Voltar a rolagem
  desfaz. No celular, onde a lista é longa e empilhada, é isso que faz
  cada linha ser lida em vez de passada.

  Com menos movimento, e no HTML pré-renderizado, tudo já nasce no
  estado final: riscado e com o texto novo inteiro.
*/
const rows = [
  {
    topic: 'Achar a barraca',
    before: 'Só encontra quem passa na frente.',
    after: 'Toda barraca aberta aparece no mapa.',
  },
  {
    topic: 'Saber se abriu',
    before: 'Vai até lá pra descobrir que fechou.',
    after: 'O app mostra quem está aberto agora.',
  },
  {
    topic: 'Escolher',
    before: 'Cardápio e preço, só quando chega lá.',
    after: 'Cardápio e preço antes de sair de casa.',
  },
  {
    topic: 'Pedir',
    before: 'Fila, espera e conta de troco.',
    after: 'Pede pelo app e retira pronto.',
  },
];

/* Uma palavra do jeito novo: sai do quase apagado pro inteiro quando
   a rolagem passa pela vez dela. */
const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {children}
    </motion.span>
  );
};

const Row = ({ row, index }) => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [live, setLive] = useState(false);
  useEffect(() => setLive(!reduceMotion), [reduceMotion]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 30%'] });
  /* Primeira metade: o risco. Segunda: o texto novo. */
  const strike = useTransform(scrollYProgress, [0, 0.45], ['0% 3px', '100% 3px']);
  /* Só o texto esmaece; o risco laranja continua cheio. */
  const beforeColor = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.1) / 0.35));
    return `rgb(var(--ink-muted) / ${1 - 0.4 * t})`;
  });
  const words = row.after.split(' ');
  const span = 0.5 / words.length;

  return (
    <li ref={ref} className="relative grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-8">
      {/* O filete de cima se desenha da esquerda quando a linha chega. */}
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px origin-left bg-line-strong"
        initial={reduceMotion ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, delay: index * 0.06, ease: EASE_OUT }}
      />
      <h3 className="font-display text-[15px] font-bold text-ink-muted md:col-span-3 md:text-[17px]">
        {row.topic}
      </h3>
      <p className="text-[17px] leading-snug md:col-span-4 md:text-[18px]">
        <motion.span
          className="strike text-ink-muted"
          style={live ? { backgroundSize: strike, color: beforeColor, transition: 'none' } : { backgroundSize: '100% 3px', color: 'rgb(var(--ink-muted) / 0.6)' }}
        >
          <span className="sr-only">Sem a Barrakinha: </span>
          {row.before}
        </motion.span>
      </p>
      <p className="font-display text-[22px] font-bold leading-snug tracking-[-0.01em] text-ink md:col-span-5 md:text-[24px]">
        <span className="sr-only">Com a Barrakinha: </span>
        {live
          ? words.map((word, i) => (
              <React.Fragment key={i}>
                <Word progress={scrollYProgress} range={[0.45 + i * span, 0.45 + (i + 1.6) * span]}>{word}</Word>
                {i < words.length - 1 ? ' ' : null}
              </React.Fragment>
            ))
          : row.after}
      </p>
    </li>
  );
};

const BeforeAfter = () => (
  <section id="antes-depois" className="section grain bg-paper">
    <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
      <SectionHeading title="O que muda com a Barrakinha" />

      {/* Cabeçalho das colunas, só onde há colunas. */}
      <div aria-hidden="true" className="mt-12 hidden grid-cols-12 gap-6 pb-3 text-[15px] font-semibold md:grid">
        <span className="col-span-3" />
        <span className="col-span-4 text-ink-muted">Sem a Barrakinha</span>
        <span className="col-span-5 text-ember-text">Com a Barrakinha</span>
      </div>

      <ul className="mt-8 border-b border-line-strong md:mt-0">
        {rows.map((row, index) => (
          <Row key={row.topic} row={row} index={index} />
        ))}
      </ul>
    </div>
  </section>
);

export default BeforeAfter;
