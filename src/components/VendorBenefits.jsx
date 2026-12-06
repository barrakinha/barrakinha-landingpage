import React from 'react';
import SectionHeading from '@/components/SectionHeading';
import BenefitList from '@/components/BenefitList';
import PhoneFrame from '@/components/PhoneFrame';
import Reveal from '@/components/Reveal';

/*
  "Pra quem vende" — a seção do vendedor é a barraca por dentro: fundo
  noite, com o toldo pendurado no topo. O toldo é do vendedor (quem tem
  barraca tem toldo), então é aqui que ele mais aparece.

  A captura é a tela real do app do vendedor, com a barraca aberta. Já
  cruzou fechada → aberta com a rolagem, mas presa na tela ela parava
  no meio, com os dois textos sobrepostos; o abrir e fechar agora mora
  no mapa do hero (VendorMap). O que fica na tela é a frase que o próprio app
  escreve — "os clientes por perto estão vendo você no mapa".
*/
const items = [
  {
    title: 'No mapa só enquanto vende',
    detail: 'A barraca aparece quando você abre e some quando você fecha, então ninguém vai até lá à toa.',
  },
  {
    title: 'Trocou de esquina, o mapa acompanha',
    detail: 'A localização da barraca muda junto com você.',
  },
  {
    title: 'Cardápio no celular',
    detail: 'Você muda fotos, itens e preços de onde estiver.',
  },
  {
    title: 'Quanto rendeu o dia',
    detail: 'Você vê o que vendeu e quanto entrou.',
  },
];

const VendorBenefits = () => (
  <section id="pra-quem-vende" className="grain-light bg-night text-cream">
    <div className="section">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 lg:grid-cols-12 lg:items-start lg:gap-10 lg:px-8">
        {/* Esquerda: título, frase e a tela do app logo embaixo, presos
            juntos enquanto a lista passa do lado. Tudo alinhado na mesma
            margem, sem o card solto e torto no meio do vazio. */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <SectionHeading
            tone="night"
            title="Sem ponto fixo, com endereço no mapa"
            description="Quando você abre a barraca, ela aparece no mapa. Não tem mensalidade nem burocracia."
          />
          <Reveal y={40} amount={0.05} className="mt-10">
            <PhoneFrame
              src="/models/vendor-aberta.png"
              formats={['avif', 'webp']}
              width={1206}
              height={944}
              alt="Topo da tela inicial do app do vendedor da Barrakinha: a barraca está aberta e os clientes por perto estão vendo ela no mapa"
              className="w-full max-w-[400px] border border-night-line"
              crop="1206 / 944"
            />
          </Reveal>
        </div>

        <BenefitList tone="night" items={items} className="lg:col-span-6 lg:col-start-7 lg:pt-2" />
      </div>
    </div>
  </section>
);

export default VendorBenefits;
