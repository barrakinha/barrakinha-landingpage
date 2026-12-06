import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

/*
  "Como começa" na página de quem vende: três passos em linha, ligados
  por um traço laranja que vai se completando conforme a página rola —
  a rolagem é o "andar" de um passo pro outro. No celular os passos
  empilham e o traço vira vertical, do lado dos números.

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

const VendorSteps = () => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const fill = reduceMotion ? 1 : progress;
  /* Cada número acende quando o traço chega nele. */
  const lights = [
    useTransform(progress, [0, 0.08], [0.35, 1]),
    useTransform(progress, [0.42, 0.5], [0.35, 1]),
    useTransform(progress, [0.9, 0.98], [0.35, 1]),
  ];

  return (
    <section className="section grain bg-paper text-ink">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading title="Como começa" />

        <div ref={ref} className="relative mt-12 lg:mt-16">
          {/* Trilho e traço: horizontal no desktop, vertical no celular. */}
          <div aria-hidden="true" className="absolute left-[19px] top-2 h-[calc(100%-1rem)] w-[3px] rounded-full bg-line md:left-0 md:top-[19px] md:h-[3px] md:w-full">
            <motion.div
              className="h-full w-full origin-top rounded-full bg-ember md:hidden"
              style={{ scaleY: fill }}
            />
            <motion.div
              className="hidden h-full w-full origin-left rounded-full bg-ember md:block"
              style={{ scaleX: fill }}
            />
          </div>

          <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <Reveal as="li" key={step.title} y={20} delay={index * 0.05} className="flex gap-5 md:block">
                <motion.span
                  style={reduceMotion ? undefined : { opacity: lights[index] }}
                  className="display-wide relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ember text-[15px] text-night"
                >
                  {index + 1}
                </motion.span>
                <div className="md:mt-7">
                  <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em] lg:text-[26px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[30ch] text-[17px] leading-relaxed text-ink-muted">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default VendorSteps;
