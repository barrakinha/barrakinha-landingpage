import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import WaitlistForm from '@/components/WaitlistForm';
import RevealText from '@/components/fluid/TextReveal';
import Reveal from '@/components/Reveal';
import SpringPress from '@/components/fluid/SpringPress';
import { EASE_OUT } from '@/lib/motion';
import { config } from '@/config';

/*
  O fechamento é papel, como o resto da página, e quase só o convite:
  título, uma linha e o botão do Google Play (o único laranja da tela).

  O aviso pra quem tem iPhone não ocupa a tela: é um link discreto
  embaixo do botão, e o campo de e-mail só abre quando a pessoa toca
  (ver PinBurst pra rajada de pinos de quem se inscreve). O app ainda
  não existe na App Store, então isso é secundário. Antes o campo, o
  rótulo e o texto de apoio apareciam todos de uma vez e a tela ficava
  carregada.
*/
const DownloadCTA = () => {
  const [open, setOpen] = useState(false);

  return (
    <section id="baixar" className="grain scroll-mt-16 bg-paper text-ink">
      <div className="section">
        <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
          <RevealText
            text="Já dá pra baixar."
            className="display-wide max-w-[13ch] text-ink text-[2.6rem] leading-[0.95] tracking-[-0.03em] text-balance sm:text-[4rem] lg:text-[5rem]"
          />
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[40ch] text-[18px] leading-relaxed text-ink-muted text-pretty">
            Um app só, pra quem compra e pra quem vende.
          </Reveal>
          <Reveal delay={0.12} className="mt-8">
            <SpringPress
              as="a"
              href={config.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ember h-14 w-full text-base sm:h-12 sm:w-auto"
            >
              Baixar no Google Play
            </SpringPress>
          </Reveal>

          <Reveal delay={0.15} className="mt-7 max-w-md">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="rounded text-[16px] text-ink-muted underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ember"
            >
              Tem iPhone? Me avise quando sair
            </button>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  key="aviso"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div className="pt-5">
                    <WaitlistForm
                      label="Me avisar"
                      messages={{
                        successTitle: 'Combinado',
                        successDescription:
                          'Quando o app chegar no iPhone, o aviso chega no seu e-mail.',
                      }}
                    />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default DownloadCTA;
