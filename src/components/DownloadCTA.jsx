import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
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
  embaixo do botão, e o formulário sobe numa gaveta (Radix Dialog, que
  cuida de foco, Esc e rolagem) que a pessoa também fecha arrastando
  pra baixo (ver PinBurst pra rajada de pinos de quem se inscreve). O app ainda
  não existe na App Store, então isso é secundário. Antes o campo, o
  rótulo e o texto de apoio apareciam todos de uma vez e a tela ficava
  carregada.
*/
const DownloadCTA = () => {
  const [open, setOpen] = useState(false);

  return (
    <section id="baixar" className="grain scroll-mt-16 bg-paper text-ink max-lg:flex max-lg:min-h-[calc(100svh-4rem)] max-lg:flex-col max-lg:bg-paper-raised">
      <div className="section max-lg:flex max-lg:flex-1 max-lg:items-center max-lg:!pb-8">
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
              data-play-cta
              className="btn-ember h-14 w-full text-base sm:h-12 sm:w-auto"
            >
              Baixar no Google Play
            </SpringPress>
          </Reveal>

          <Reveal delay={0.15} className="mt-7">
            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className="rounded text-[16px] text-ink-muted underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ember"
                >
                  Tem iPhone? Me avise quando sair
                </button>
              </Dialog.Trigger>
              <AnimatePresence>
                {open ? (
                  <Dialog.Portal forceMount>
                    <Dialog.Overlay asChild forceMount>
                      <motion.div
                        className="fixed inset-0 z-50 bg-night/50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      />
                    </Dialog.Overlay>
                    <Dialog.Content asChild forceMount>
                      <motion.div
                        className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md rounded-t-[16px] bg-paper px-5 pb-8 pt-3 text-ink shadow-[0_-12px_40px_rgba(29,22,17,0.18)] outline-none"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', stiffness: 380, damping: 38 }}
                        drag="y"
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={{ top: 0, bottom: 0.6 }}
                        onDragEnd={(_, info) => (info.offset.y > 90 || info.velocity.y > 500) && setOpen(false)}
                      >
                        <span aria-hidden="true" className="mx-auto mb-5 block h-1 w-10 rounded-full bg-ink/20" />
                        <Dialog.Title className="pr-10 font-display text-[22px] font-bold leading-tight">
                          Avise quando chegar no iPhone
                        </Dialog.Title>
                        <Dialog.Description className="mt-2 mb-6 text-[15px] leading-relaxed text-ink-muted">
                          A versão pra iOS ainda não saiu. A gente manda um e-mail só, quando o app chegar na App Store.
                        </Dialog.Description>
                        <WaitlistForm
                          label="Me avisar"
                          messages={{
                            successTitle: 'Combinado',
                            successDescription:
                              'Quando o app chegar no iPhone, o aviso chega no seu e-mail.',
                          }}
                        />
                        <Dialog.Close
                          aria-label="Fechar"
                          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-ink-muted hover:text-ink"
                        >
                          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          </svg>
                        </Dialog.Close>
                      </motion.div>
                    </Dialog.Content>
                  </Dialog.Portal>
                ) : null}
              </AnimatePresence>
            </Dialog.Root>
          </Reveal>
        </div>
      </div>

      {/* No celular, o app de verdade sobe do pé da tela, cortado, pra
          a última tela não ficar vazia. Só a ponta do celular aparece. */}
      <div aria-hidden="true" className="mx-auto h-[240px] w-[250px] shrink-0 overflow-hidden lg:hidden">
        <div className="h-[450px] w-full rounded-[34px] bg-ink p-[7px]">
          <picture className="block h-full w-full overflow-hidden rounded-[28px]">
            <source type="image/avif" srcSet="/models/passo-mapa.avif" />
            <source type="image/webp" srcSet="/models/passo-mapa.webp" />
            <img src="/models/passo-mapa.png" alt="" width={720} height={1278} loading="lazy" decoding="async" className="block h-full w-full object-cover object-top" />
          </picture>
        </div>
      </div>
    </section>
  );
};

export default DownloadCTA;
