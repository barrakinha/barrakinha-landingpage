import React from 'react';
import SectionHeading from '@/components/SectionHeading';
import BeforeAfterScrub from '@/components/BeforeAfterScrub';
import BeforeAfterToggle from '@/components/BeforeAfterToggle';

/*
  "O que muda com a Barrakinha". Duas telas, um conteúdo:
  - desktop: a lista com o risco e o texto novo andando com a rolagem
    (BeforeAfterScrub);
  - celular: uma chave Sem/Com, porque a animação presa à rolagem
    deixava metade do texto apagada no meio do caminho (BeforeAfterToggle).
*/
const BeforeAfter = () => (
  <section id="antes-depois" className="section grain bg-paper">
    <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
      <SectionHeading title="O que muda com a Barrakinha" />
      <div className="mt-8 md:hidden">
        <BeforeAfterToggle />
      </div>
      <div className="hidden md:block">
        <BeforeAfterScrub />
      </div>
    </div>
  </section>
);

export default BeforeAfter;
