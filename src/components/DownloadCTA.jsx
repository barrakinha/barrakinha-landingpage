import React from 'react';
import IphoneNotice from '@/components/IphoneNotice';
import RevealText from '@/components/fluid/TextReveal';
import Reveal from '@/components/Reveal';
import PlayButton from '@/components/PlayButton';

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

          <Reveal delay={0.15} className="mt-7">
            <IphoneNotice className="rounded text-[16px] text-ink-muted underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ember" />
          </Reveal>
        </div>
      </div>
    </section>
);

export default DownloadCTA;
