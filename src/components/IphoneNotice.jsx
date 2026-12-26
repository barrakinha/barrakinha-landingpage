import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import WaitlistForm from '@/components/WaitlistForm';

/*
  "Tem iPhone? Me avise quando sair": o link e a gaveta com o campo de
  e-mail. Mora fora do DownloadCTA porque a home tem o fecho dela
  (home/Closing) e usa a mesma gaveta.
*/
const IphoneNotice = ({ className }) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className={className}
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
  );
};

export default IphoneNotice;
