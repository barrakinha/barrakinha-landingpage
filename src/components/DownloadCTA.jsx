import React from 'react';
import WaitlistForm from '@/components/WaitlistForm';
import RevealText from '@/components/fluid/TextReveal';
import Reveal from '@/components/Reveal';
import SpringPress from '@/components/fluid/SpringPress';
import { config } from '@/config';

/*
  O fechamento é papel, como o resto da página: título em tinta, sem
  sombra nem contorno, o botão do Google Play em laranja (o único
  laranja da tela) e, separado por um filete, o aviso pra quem tem
  iPhone, bem mais quieto. Antes era um bloco laranja inteiro com o
  título em branco e sombra de letreiro, barulhento no celular.

  O app já está no Google Play, então o convite principal é baixar. O
  campo de e-mail ficou só pra quem tem iPhone: ainda não há versão na
  App Store, e a gente avisa quando houver (ver PinBurst pra rajada de
  pinos de quem se inscreve).
*/
const DownloadCTA = () => (
  <section id="baixar" className="grain scroll-mt-16 bg-paper text-ink">
    <div className="section">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:items-end lg:gap-8 lg:px-8">
        <div className="lg:col-span-7">
          <RevealText
            text="Já dá pra baixar."
            className="display-wide max-w-[13ch] text-ink text-[2.6rem] leading-[0.95] tracking-[-0.03em] text-balance sm:text-[4rem] lg:text-[5rem]"
          />
          <Reveal as="p" delay={0.1} className="mt-6 max-w-[40ch] text-[18px] leading-relaxed text-ink-muted text-pretty">
            A Barrakinha está no Google Play. É um app só, pra quem compra e
            pra quem vende.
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
        </div>

        <Reveal delay={0.15} className="border-t border-line-strong pt-8 lg:col-span-5 lg:border-t-0 lg:pt-0">
          <p className="mb-4 max-w-[36ch] text-[16px] font-semibold leading-snug text-ink">
            Tem iPhone? A versão pra iOS ainda não saiu. Deixe seu e-mail e a
            gente avisa.
          </p>
          <WaitlistForm
            label="Me avisar"
            helper="A gente manda um e-mail só, quando o app chegar na App Store."
            messages={{
              successTitle: 'Combinado',
              successDescription:
                'Quando o app chegar no iPhone, o aviso chega no seu e-mail.',
            }}
          />
        </Reveal>
      </div>
    </div>
  </section>
);

export default DownloadCTA;
