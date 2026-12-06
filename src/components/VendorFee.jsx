import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';

/*
  "Quanto fica pra você" — a taxa da Barrakinha numa conta que o
  vendedor faz sozinho: arrasta o valor do pedido e vê a taxa e o que
  sobra pra ele.

  A regra (dez/2026): 5% do pedido pago, nunca menos de R$ 1,25 nem
  mais de R$ 3, e o custo do Pix já está dentro. Sem mensalidade. Quem
  compra não paga nada a mais. Mudou a regra, muda FEE aqui e o texto
  da página do iFood (BarrakinhaXIfood.jsx e o HTML dela).

  Os números trocam rolando de baixo pra cima (só o que mudou), e o
  aviso "mínimo" / "máximo" aparece quando a taxa encosta no limite —
  é ali que a pessoa entende a regra sem ler a regra.
*/
const FEE = { rate: 0.05, min: 1.25, max: 3 };
const PRESETS = [10, 25, 40, 80];

const brl = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });

const feeFor = (total) => Math.min(FEE.max, Math.max(FEE.min, Math.round(total * FEE.rate * 100) / 100));

const Rolling = ({ value, className }) => {
  const reduceMotion = useReducedMotion();
  return (
    <span className={`relative inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduceMotion ? false : { y: '60%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { y: '-60%', opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

const VendorFee = () => {
  const [total, setTotal] = useState(25);
  const fee = feeFor(total);
  const net = total - fee;
  const limit = fee === FEE.min && total * FEE.rate < FEE.min ? 'mínimo' : fee === FEE.max && total * FEE.rate > FEE.max ? 'máximo' : null;

  return (
    <section id="taxa" className="section grain bg-paper text-ink">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
        <div className="lg:col-span-5">
          <SectionHeading
            title="Quanto fica pra você"
            description="A Barrakinha fica com 5% de cada pedido pago, nunca menos de R$ 1,25 nem mais de R$ 3. O Pix já está incluso, não tem mensalidade e quem compra não paga nada a mais."
          />
        </div>

        <Reveal y={32} className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[10px] border border-line-strong bg-paper-raised p-6 sm:p-8">
            <label htmlFor="valor-pedido" className="text-[15px] font-semibold text-ink-muted">
              Valor do pedido
            </label>
            <p className="display-wide mt-1 text-[2.6rem] leading-none tracking-[-0.03em] sm:text-[3.2rem]" aria-live="polite">
              <Rolling value={brl(total)} />
            </p>

            <input
              id="valor-pedido"
              type="range"
              min={5}
              max={120}
              step={1}
              value={total}
              onChange={(event) => setTotal(Number(event.target.value))}
              className="fee-range mt-6 w-full"
              style={{ '--fill': `${((total - 5) / 115) * 100}%` }}
            />

            <div className="mt-4 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
              {PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTotal(value)}
                  className={`h-9 rounded border px-2 text-[14px] sm:px-4 font-semibold transition-colors ${total === value ? 'border-ink bg-ink text-cream' : 'border-line-strong text-ink hover-fine:hover:border-ink'}`}
                >
                  {brl(value).replace(',00', '')}
                </button>
              ))}
            </div>

            <dl className="mt-7 border-t border-line-strong">
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-[16px] text-ink-muted">
                  Taxa da Barrakinha
                  <AnimatePresence>
                    {limit ? (
                      <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="ml-2 text-[13px] font-semibold text-ember-text"
                      >
                        {limit}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </dt>
                <dd className="font-display text-[20px] font-bold tabular-nums">
                  <Rolling value={brl(fee)} />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line-strong pt-4">
                <dt className="text-[16px] font-semibold">Fica pra você</dt>
                <dd className="display-wide text-[1.9rem] leading-none tracking-[-0.02em] text-ember-text tabular-nums">
                  <Rolling value={brl(net)} />
                </dd>
              </div>
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default VendorFee;
