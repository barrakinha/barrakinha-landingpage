import React from 'react';
import RevealText from '@/components/fluid/TextReveal';
import Reveal from '@/components/Reveal';
import PlayButton from '@/components/PlayButton';

/*
  O fechamento é papel, como o resto da página, e quase só o convite:
  título, uma linha e o botão do Google Play (o único laranja da tela).

*/
const DownloadCTA = () => (
    <section id="baixar" className="grain scroll-mt-16 bg-paper text-ink max-lg:bg-paper-raised">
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
            <PlayButton />
          </Reveal>
        </div>
      </div>
    </section>
);

export default DownloadCTA;
