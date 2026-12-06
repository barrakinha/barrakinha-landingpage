import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { EASE_OUT } from '@/lib/motion';

/*
  "Pra quem compra" — o app em três passos, lidos em cinco segundos.

  Entrou no lugar da história da terça à noite (NearMiss). Cada passo é
  um número grande, um
  título curto, uma frase e o pedaço da tela do app que faz aquilo —
  capturas do app de verdade no simulador, com uma barraca de teste
  aberta na Praça Cívica (ponto público, nada de endereço de ninguém).

  Fica no papel, logo depois do hero, e começa alto o bastante pra o
  título já aparecer no pé da primeira tela: é ele que convida a
  descer (ver Hero).
*/
const steps = [
  {
    title: 'Veja quem está aberto',
    text: 'O mapa mostra as barracas abertas agora, perto de você.',
    img: '/models/passo-mapa',
    alt: 'Mapa do app da Barrakinha com uma barraca aberta perto de você e o cartão dela: Espetinhos do Pedro, aberta, a 380 m, com o botão Ver cardápio',
    size: [720, 1278],
  },
  {
    title: 'Peça pelo app',
    text: 'Escolha no cardápio, já vendo o preço, e faça o pedido.',
    img: '/models/passo-pedir',
    alt: 'Cardápio da barraca Espetinhos do Pedro no app, aberta agora, com batata frita a R$ 20,00',
    size: [720, 1278],
  },
  {
    title: 'Retire pronto',
    text: 'Acompanhe o pedido e pegue na barraca, sem fila.',
    img: '/models/passo-retirar',
    alt: 'Pedido de R$ 20,00 na Espetinhos do Pedro acompanhado no app, com o status Aguardando a loja e as etapas até a retirada',
    size: [720, 1278],
  },
];

const Shot = ({ step, eager }) => (
  <picture className="block h-full w-full">
    <source type="image/avif" srcSet={`${step.img}.avif`} />
    <source type="image/webp" srcSet={`${step.img}.webp`} />
    <img
      src={`${step.img}.png`}
      alt={step.alt}
      width={step.size[0]}
      height={step.size[1]}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="block h-full w-full object-cover object-top"
    />
  </picture>
);

/*
  Um celular só, preso na tela, e os três passos passando por ele. O
  passo da vez acende e o celular troca pra tela dele, como quem mostra
  o app na mão, um passo de cada vez.

  Desktop: passos à esquerda, celular à direita, preso no meio da tela.
  Celular: o celular fica preso no alto (num painel de papel) e os
  passos sobem por baixo dele; o texto que passa some atrás do painel.
  O passo "da vez" é o que cruza uma faixa fina da tela: no meio no
  desktop, logo abaixo do celular no celular.
*/
const StickySteps = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: wide ? '-45% 0px -45% 0px' : '-68% 0px -28% 0px' },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-8 lg:mt-6 lg:grid lg:grid-cols-12 lg:gap-8">
      {/* No celular este painel é o que fica preso no alto; no desktop
          ele some como painel e o próprio celular é que gruda. */}
      <div className="grain sticky top-16 z-10 -mx-5 bg-paper px-5 pb-10 pt-4 lg:static lg:order-2 lg:col-span-6 lg:m-0 lg:bg-transparent lg:bg-none lg:p-0">
        <div className="relative mx-auto h-[min(48vh,440px)] w-[calc(min(48vh,440px)*0.5633)] rounded-[30px] bg-ink p-[6px] lg:sticky lg:top-[calc(50vh-300px)] lg:h-[600px] lg:w-[338px] lg:rounded-[38px] lg:p-[7px]">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-paper lg:rounded-[31px]">
            {steps.map((step, index) => (
              <motion.div
                key={step.img}
                aria-hidden={active !== index || undefined}
                className="absolute inset-0"
                initial={false}
                animate={{
                  opacity: active === index ? 1 : 0,
                  y: reduceMotion || active === index ? 0 : index > active ? 40 : -40,
                  scale: reduceMotion || active === index ? 1 : 0.96,
                }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
              >
                <Shot step={step} eager={index === 0} />
              </motion.div>
            ))}
          </div>
          {/* Três tracinhos embaixo do celular: em que passo a pessoa está. */}
          <div aria-hidden="true" className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 gap-2 lg:-bottom-8">
            {steps.map((step, index) => (
              <span
                key={step.img}
                className={`block h-1.5 rounded-full transition-all duration-500 ${active === index ? 'w-8 bg-ember' : 'w-1.5 bg-line-strong'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <ol className="lg:order-1 lg:col-span-6">
        {steps.map((step, index) => (
          <li
            key={step.title}
            ref={(el) => { refs.current[index] = el; }}
            data-index={index}
            className="flex min-h-[46vh] items-start pt-6 last:min-h-[34vh] lg:min-h-[66vh] lg:items-center lg:pt-0 lg:last:min-h-[66vh]"
          >
            <div className={`transition-opacity duration-500 ${active === index ? 'opacity-100' : 'opacity-30'}`}>
              <span aria-hidden="true" className="display-wide block text-[2.75rem] leading-none tracking-[-0.03em] text-ember-text lg:text-[5.5rem] lg:tracking-[-0.04em]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink lg:mt-5 lg:text-[2rem]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[30ch] text-[17px] leading-relaxed text-ink-muted lg:mt-3 lg:text-[19px]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

const HowItWorks = () => {
  return (
    <section id="pra-quem-compra" className="section grain bg-paper text-ink lg:!pt-12 lg:pb-24">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading title="Do mapa à barraca em três passos" />

        <StickySteps />
      </div>
    </section>
  );
};

export default HowItWorks;
