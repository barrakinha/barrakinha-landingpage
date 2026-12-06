import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { EASE_OUT } from '@/lib/motion';

/*
  O link da barraca (barrakinha.com.br/b/…). Cada barraca tem o seu,
  e quando ele é mandado no WhatsApp ou no Instagram aparece com o nome
  e a capa da barraca (a capa é gerada em api/og). Quem toca abre a
  barraca no app, ou cai na Play Store se ainda não tem o app.

  A cena é uma conversa: primeiro os três pontinhos de quem está
  digitando, depois a mensagem com a prévia do link. A capa imita a de
  verdade (laranja, nome em creme, "Peça pelo app"), com "Sua barraca"
  no lugar do nome — nada de barraca inventada.
*/
const Bubble = () => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const show = seen || reduceMotion;

  return (
    <div ref={ref} className="mx-auto w-full max-w-[380px] rounded-[10px] bg-[#E9E1D6] p-4 sm:p-6">
      <div className="flex min-h-[340px] flex-col justify-end">
        {/* Digitando… */}
        <motion.div
          aria-hidden="true"
          className="mb-2 ml-auto flex w-fit gap-1 rounded-[10px] bg-[#D9FDD3] px-3 py-2.5"
          initial={false}
          animate={show && !reduceMotion ? { opacity: [0, 1, 1, 0], height: ['auto', 'auto', 'auto', 0], marginBottom: [8, 8, 8, 0], paddingTop: [10, 10, 10, 0], paddingBottom: [10, 10, 10, 0] } : { opacity: 0, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
          transition={{ duration: 1.3, times: [0, 0.15, 0.85, 1] }}
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-1.5 w-1.5 rounded-full bg-ink/40"
              animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
            />
          ))}
        </motion.div>

        <motion.div
          className="ml-auto w-[88%] rounded-[10px] bg-[#D9FDD3] p-1.5 text-ink"
          initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
          animate={show ? { opacity: 1, y: 0, scale: 1 } : undefined}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 1.25, ease: EASE_OUT }}
          style={{ transformOrigin: 'bottom right' }}
        >
          <div className="overflow-hidden rounded-[8px] bg-white/70">
            <div className="flex aspect-[1.91/1] flex-col justify-between bg-ember p-4">
              <img src="/logo/barrakinha-logo-branca.svg" alt="" className="h-9 w-9" />
              <div>
                <p className="text-[12px] font-medium text-night/80">Peça pelo app</p>
                <p className="display-wide text-[1.6rem] leading-none tracking-[-0.02em] text-cream">Sua barraca</p>
              </div>
            </div>
            <div className="px-3 py-2">
              <p className="text-[13px] font-semibold leading-snug">Sua barraca · Barrakinha</p>
              <p className="text-[12px] text-ink-muted">barrakinha.com.br</p>
            </div>
          </div>
          <p className="px-1.5 pb-1 pt-2 text-[14px] leading-snug">
            <span className="text-[#027EB5] underline underline-offset-2">barrakinha.com.br/b/…</span>
          </p>
          <p className="px-1.5 text-right text-[11px] text-ink-muted">18:02</p>
        </motion.div>
      </div>
    </div>
  );
};

const VendorShareLink = () => (
  <section className="section grain bg-paper text-ink">
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
      <div className="lg:col-span-6">
        <SectionHeading
          title="Um link só da sua barraca"
          description="Mande no WhatsApp, no Instagram ou no status. O link aparece com o nome e a capa da barraca, e quem toca abre ela direto no app."
        />
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <Bubble />
      </div>
    </div>
  </section>
);

export default VendorShareLink;
