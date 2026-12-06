import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

/*
  "O que muda com a Barrakinha" — o jeito de hoje riscado, e o jeito
  novo do lado.

  Antes eram dois cartões com X e visto, o desenho de tabela
  comparativa que toda página tem. Agora é uma lista só, linha por
  linha: o assunto, o jeito de hoje (que leva um risco laranja quando a
  linha chega na tela, como quem corrige à mão uma lista de papel) e o
  jeito com o app, em negrito.

  No celular a linha empilha: assunto, riscado, novo. Com menos
  movimento o risco já nasce feito. O HTML pré-renderizado sai sem
  risco e com o texto inteiro legível.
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

const Row = ({ row, index }) => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 1, margin: '0px 0px -15% 0px' });
  const struck = seen || reduceMotion;

  return (
    <Reveal
      as="li"
      y={16}
      delay={index * 0.05}
      className="relative grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-8"
    >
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
        <span
          ref={ref}
          className={`strike ${struck ? 'is-struck text-ink-muted/70' : 'text-ink-muted'}`}
          style={{ transitionDelay: reduceMotion ? '0ms' : `${150 + index * 60}ms` }}
        >
          <span className="sr-only">Sem a Barrakinha: </span>
          {row.before}
        </span>
      </p>
      <p className="font-display text-[20px] font-bold leading-snug tracking-[-0.01em] text-ink md:col-span-5 md:text-[24px]">
        <span className="sr-only">Com a Barrakinha: </span>
        {row.after}
      </p>
    </Reveal>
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
