import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { EASE_OUT } from '@/lib/motion';
import Reveal from '@/components/Reveal';
import { useIsMobile } from '@/hooks/useMediaQuery';

/*
  "Pra quem compra" — o app em três passos, lidos em cinco segundos.

  Entrou no lugar da história da terça à noite (NearMiss). Cada passo é
  um número grande, um
  título curto, uma frase e o pedaço da tela do app que faz aquilo —
  capturas do app de verdade no simulador, com uma barraca de teste
  aberta na Praça Cívica (ponto público, nada de endereço de ninguém).

  Fica no papel, logo depois da faixa escura das comidas. Os cartões
  sobem em cascata quando chegam na tela; com menos movimento, já
  nascem no lugar (e o pré-render reabre a opacidade).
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

const list = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.1 } },
};

const card = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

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
  Desktop: um celular só, preso na tela, e os três passos passando do
  lado. O passo que está no meio da tela acende e o celular troca pra
  tela dele. Clicar num passo rola até ele. É o mesmo conteúdo do
  celular, contado como quem mostra o app na mão, um passo de cada vez.
*/
const StickySteps = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-6 hidden grid-cols-12 gap-8 lg:grid">
      <ol className="col-span-6">
        {steps.map((step, index) => (
          <li
            key={step.title}
            ref={(el) => { refs.current[index] = el; }}
            data-index={index}
            className="flex min-h-[66vh] items-center"
          >
            <button
              type="button"
              onClick={() => refs.current[index]?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })}
              className={`group rounded text-left transition-opacity duration-500 ${active === index ? 'opacity-100' : 'opacity-30 hover:opacity-60'}`}
            >
              <span className="display-wide block text-[5.5rem] leading-none tracking-[-0.04em] text-ember-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="mt-5 block font-display text-[2rem] font-bold leading-tight tracking-[-0.02em] text-ink">
                {step.title}
              </span>
              <span className="mt-3 block max-w-[30ch] text-[19px] leading-relaxed text-ink-muted">{step.text}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="col-span-6">
        <div className="sticky top-[calc(50vh-300px)] mx-auto h-[600px] w-[338px] rounded-[38px] bg-ink p-[7px]">
          <div className="relative h-full w-full overflow-hidden rounded-[31px] bg-paper">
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
          <div aria-hidden="true" className="absolute -bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
            {steps.map((step, index) => (
              <span
                key={step.img}
                className={`block h-1.5 rounded-full transition-all duration-500 ${active === index ? 'w-8 bg-ember' : 'w-1.5 bg-line-strong'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const HowItWorks = () => {
  const reduceMotion = useReducedMotion();
  // No celular os passos empilham: cada um entra quando ele chega na
  // tela, em vez de os três de uma vez com o primeiro.
  const mobile = useIsMobile();
  const own = mobile && !reduceMotion
    ? { initial: 'hidden', whileInView: 'shown', viewport: { once: true, amount: 0.15, margin: '0px 0px -8% 0px' } }
    : {};

  return (
    <section id="pra-quem-compra" className="section grain bg-paper text-ink lg:pb-24">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading title="Do mapa à barraca em três passos" />

        <motion.ol
          variants={list}
          initial={reduceMotion ? false : 'hidden'}
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
          className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6 lg:hidden"
        >
          {steps.map((step, index) => (
            <motion.li key={step.title} variants={card} {...own} className="flex flex-col">
              <span className="display-wide text-[2.75rem] leading-none tracking-[-0.03em] text-ember-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[30ch] text-[17px] leading-relaxed text-ink-muted">{step.text}</p>
              {/* A tela inteira do app (sem a barra de status e sem a barra
                  de abas), dentro de uma moldura simples de celular: borda
                  de tinta e cantos redondos. As três têm o mesmo tamanho,
                  pra fileira alinhar no desktop. */}
              <Reveal as="figure" y={56} amount={0.05} delay={0.05} className="mx-auto mt-6 w-full max-w-[320px] rounded-[30px] bg-ink p-[6px] md:max-w-none">
                <picture className="block overflow-hidden rounded-[24px] bg-paper [aspect-ratio:720/1278]">
                  <source type="image/avif" srcSet={`${step.img}.avif`} />
                  <source type="image/webp" srcSet={`${step.img}.webp`} />
                  <img
                    src={`${step.img}.png`}
                    alt={step.alt}
                    width={step.size[0]}
                    height={step.size[1]}
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full object-cover object-top"
                  />
                </picture>
              </Reveal>
            </motion.li>
          ))}
        </motion.ol>

        <StickySteps />
      </div>
    </section>
  );
};

export default HowItWorks;
