import React from 'react';
import SectionHeading from '@/components/SectionHeading';
import BenefitList from '@/components/BenefitList';

/*
  "Pra quem vende" — a seção do vendedor é a barraca por dentro: fundo
  noite, com o toldo pendurado no topo. O toldo é do vendedor (quem tem
  barraca tem toldo), então é aqui que ele mais aparece.

  Sem captura do app aqui: o mesmo bloco "Sua barraca está aberta"
  já aparece, e funcionando, no mapa do topo (VendorMap). Repetir a
  imagem era dizer a mesma coisa duas vezes.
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
        {/* Esquerda: título e frase, presos enquanto a lista passa do lado. */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <SectionHeading
            tone="night"
            title="Sem ponto fixo, com endereço no mapa"
            description="Quando você abre a barraca, ela aparece no mapa. Não tem mensalidade nem burocracia."
          />
        </div>

        <BenefitList tone="night" items={items} className="lg:col-span-6 lg:col-start-7 lg:pt-2" />
      </div>
    </div>
  </section>
);

export default VendorBenefits;
