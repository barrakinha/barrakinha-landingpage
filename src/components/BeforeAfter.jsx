import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { EASE_OUT } from '@/lib/motion';

/*
  "O que muda com a Barrakinha" — uma chave, como a de abrir a barraca
  no app: "Sem a Barrakinha" | "Com a Barrakinha".

  Antes era uma lista com o jeito de hoje riscado e o jeito novo
  acendendo palavra por palavra com a rolagem. No celular, no meio da
  rolagem, metade do texto ficava apagada e parecia quebrado, e o
  riscado em letra pequena não dava pra ler.

  Agora cada assunto tem uma frase só, grande, e a chave troca todas de
  uma vez: o jeito de hoje em cinza com um X, o jeito com o app em
  preto com o visto laranja. Quando a lista chega na tela ela começa
  em "Sem" e vira sozinha pra "Com" uma vez — a pessoa vê a troca sem
  fazer nada. Depois a chave é dela.

  As duas frases ficam no HTML (uma em cima da outra, a escondida com
  aria-hidden), então o texto inteiro está lá pro Google e pra quem
  lê com leitor de tela, sem pulo de altura na troca. Com menos
  movimento, troca sem animação.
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

const Mark = ({ on }) => (
  <span
    aria-hidden="true"
    className={`mt-[0.2em] grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-300 sm:h-7 sm:w-7 ${
      on ? 'bg-ember text-white' : 'bg-ink/[0.07] text-ink-muted'
    }`}
  >
    <svg viewBox="0 0 16 16" className="h-3 w-3 sm:h-3.5 sm:w-3.5">
      {on ? (
        <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M4.5 4.5 L11.5 11.5 M11.5 4.5 L4.5 11.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  </span>
);

const Line = ({ text, shown, index, reduceMotion }) => (
  <motion.span
    aria-hidden={!shown}
    className="block [grid-area:1/1]"
    initial={false}
    /* 0.001 e não 0: o pré-render reabre todo `opacity:0` (pro Google
       ler o texto), e aqui a frase escondida tem que continuar escondida. */
    animate={{ opacity: shown ? 1 : 0.001, y: shown || reduceMotion ? 0 : 10 }}
    transition={reduceMotion ? { duration: 0 } : { duration: 0.4, delay: shown ? 0.08 + index * 0.07 : 0, ease: EASE_OUT }}
  >
    {text}
  </motion.span>
);

const Switch = ({ withApp, onChange }) => (
  <div role="group" aria-label="Comparar" className="relative inline-grid grid-cols-2 rounded-[12px] bg-ink/[0.06] p-1 text-[14px] font-semibold sm:text-[15px]">
    {[false, true].map((value) => {
      const active = withApp === value;
      return (
        <button
          key={String(value)}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(value)}
          className={`relative h-11 rounded-[9px] px-4 transition-colors duration-300 sm:px-5 ${active ? (value ? 'text-white' : 'text-paper') : 'text-ink-muted hover:text-ink'}`}
        >
          {active ? (
            <motion.span
              layoutId="antes-depois-chave"
              className={`absolute inset-0 rounded-[9px] ${value ? 'bg-ember' : 'bg-ink'}`}
              transition={{ type: 'spring', stiffness: 500, damping: 38 }}
            />
          ) : null}
          <span className="relative">{value ? 'Com a Barrakinha' : 'Sem a Barrakinha'}</span>
        </button>
      );
    })}
  </div>
);

const BeforeAfter = () => {
  const listRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const seen = useInView(listRef, { once: true, amount: 0.45 });
  /* Começa em "Com" no HTML pré-renderizado (é a mensagem da página);
     no navegador volta pra "Sem" até a lista chegar e virar sozinha. */
  const [withApp, setWithApp] = useState(true);
  const touched = useRef(false);

  useEffect(() => {
    if (!reduceMotion) setWithApp(false);
  }, [reduceMotion]);

  useEffect(() => {
    if (!seen || reduceMotion || touched.current) return undefined;
    const timer = setTimeout(() => !touched.current && setWithApp(true), 900);
    return () => clearTimeout(timer);
  }, [seen, reduceMotion]);

  const choose = (value) => {
    touched.current = true;
    setWithApp(value);
  };

  return (
    <section id="antes-depois" className="section grain bg-paper">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading title="O que muda com a Barrakinha" />
          <Switch withApp={withApp} onChange={choose} />
        </div>

        <ul ref={listRef} className="mt-8 border-b border-line-strong md:mt-12">
          {rows.map((row, index) => (
            <li
              key={row.topic}
              className="grid grid-cols-1 gap-2.5 border-t border-line-strong py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-8"
            >
              <h3 className="text-[15px] font-semibold text-ink-muted md:col-span-3 md:text-[17px]">
                {row.topic}
              </h3>
              <div className="flex gap-3.5 md:col-span-9">
                <Mark on={withApp} />
                <p
                  className={`grid font-display text-[22px] font-bold leading-[1.2] tracking-[-0.01em] transition-colors duration-300 sm:text-[26px] md:text-[28px] ${
                    withApp ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  <Line text={row.before} shown={!withApp} index={index} reduceMotion={reduceMotion} />
                  <Line text={row.after} shown={withApp} index={index} reduceMotion={reduceMotion} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BeforeAfter;
