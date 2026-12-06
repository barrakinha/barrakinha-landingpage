import React from 'react';
import SectionHeading from '@/components/SectionHeading';
import BeforeAfterScrub from '@/components/BeforeAfterScrub';
import BeforeAfterPinned from '@/components/BeforeAfterPinned';

/*
  "O que muda com a Barrakinha". Duas telas, um conteúdo:
  - desktop: a lista com o risco e o texto novo andando com a rolagem
    (BeforeAfterScrub);
  - celular: um assunto por vez, preso na tela, também com a rolagem
    (BeforeAfterPinned), pra não empilhar quatro linhas pela metade.
*/
const BeforeAfter = () => (
  <section id="antes-depois" className="section grain bg-paper">
    <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
      <div className="md:hidden">
        <BeforeAfterPinned />
      </div>
      <div className="hidden md:block">
        <SectionHeading title="O que muda com a Barrakinha" />
        <BeforeAfterScrub />
      </div>
    </div>
  </section>
);

export default BeforeAfter;
