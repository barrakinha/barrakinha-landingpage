import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

/*
  "Como começa" na página de quem vende: três passos em linha. Conforme
  a página rola, cada número acende (fica laranja, dá um pulinho) e o
  traço até o próximo se completa. O traço vai só de um número ao
  outro, nunca passa do último. No celular os passos empilham e o
  traço vira vertical, do lado dos números.

  Só fala do que o app faz hoje: cadastro com cardápio, abrir e fechar
  a barraca, pedido pelo app e retirada na barraca.
*/
const steps = [
  {
    title: 'Cadastre a barraca',
    text: 'Baixe o app, coloque o nome, uma foto e o cardápio com os preços.',
  },
  {
    title: 'Abra quando chegar no ponto',
    text: 'Um toque e a barraca aparece no mapa pra quem está por perto.',
  },
  {
    title: 'Receba o pedido',
    text: 'O cliente pede pelo app e você entrega pronto, ali na barraca.',
  },
];

/* Ponto da rolagem (0 a 1 dentro da lista) em que cada passo acende. */
const THRESHOLDS = [0.02, 0.4, 0.78];

const VendorSteps = () => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  /* Quantos passos já acenderam. Discreto, não contínuo: o traço entre
     dois números ou está cheio ou vazio, e completa com uma transição
     própria — nada de traço parado no meio do caminho. */
  const [reached, setReached] = useState(reduceMotion ? steps.length : 0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduceMotion) return;
    const n = THRESHOLDS.filter((t) => v >= t).length;
    setReached((prev) => Math.max(prev, n));
  });
  const done = reduceMotion ? steps.length : reached;

  return (
    <section className="section grain bg-paper text-ink">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading title="Como começa" />

        <ol ref={ref} className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:mt-16">
          {steps.map((step, index) => {
            const on = done > index;
            const linked = done > index + 1;
            const last = index === steps.length - 1;
            return (
              <Reveal as="li" key={step.title} y={20} delay={index * 0.05} className="relative flex gap-5 md:block">
                {/* Traço até o próximo número: vertical no celular,
                    horizontal no desktop. Começa e termina com folga
                    de 8px dos círculos. */}
                {!last ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-[19px] top-12 h-[calc(100%+2.5rem-4rem)] w-[2px] overflow-hidden rounded-full bg-line-strong md:left-12 md:top-[19px] md:h-[2px] md:w-[calc(100%+2rem-4rem)]"
                  >
                    <span
                      className={`block h-full w-full origin-top rounded-full bg-ember transition-transform duration-700 ease-out md:origin-left ${linked ? 'scale-100' : 'scale-y-0 md:scale-y-100 md:scale-x-0'}`}
                    />
                  </span>
                ) : null}

                <motion.span
                  animate={on && !reduceMotion ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-display text-[16px] font-bold transition-colors duration-300 ${on ? 'border-ember bg-ember text-white' : 'border-line-strong bg-paper text-ink-muted'}`}
                >
                  {index + 1}
                </motion.span>
                <div className={`transition-opacity duration-500 md:mt-7 ${on ? 'opacity-100' : 'opacity-50'}`}>
                  <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em] lg:text-[26px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[30ch] text-[17px] leading-relaxed text-ink-muted">{step.text}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default VendorSteps;
