import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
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

/* A moldura de celular com as três telas, trocando pela da vez. */
const Phone = ({ active, className }) => {
  const reduceMotion = useReducedMotion();
  return (
    <div className={className}>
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
    </div>
  );
};

/* Três tracinhos: em que passo a pessoa está. */
const Dots = ({ active, className }) => (
  <div aria-hidden="true" className={`flex gap-2 ${className}`}>
    {steps.map((step, index) => (
      <span
        key={step.img}
        className={`block h-1.5 rounded-full transition-all duration-500 ${active === index ? 'w-8 bg-ember' : 'w-1.5 bg-line-strong'}`}
      />
    ))}
  </div>
);

/*
  Desktop: um celular só, preso no meio da tela, e os três passos
  passando do lado. O passo que cruza o meio da tela acende e o celular
  troca pra tela dele, como quem mostra o app na mão.
*/
const StickySteps = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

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
            <div className={`transition-opacity duration-500 ${active === index ? 'opacity-100' : 'opacity-30'}`}>
              <span aria-hidden="true" className="display-wide block text-[5.5rem] leading-none tracking-[-0.04em] text-ember-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 text-[2rem] font-bold leading-tight tracking-[-0.02em] text-ink">{step.title}</h3>
              <p className="mt-3 max-w-[30ch] text-[19px] leading-relaxed text-ink-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="col-span-6">
        <div className="sticky top-[calc(50vh-300px)] mx-auto h-[600px] w-[338px]">
          <Phone active={active} className="h-full w-full rounded-[38px] bg-ink p-[7px]" />
          <Dots active={active} className="absolute -bottom-8 left-1/2 -translate-x-1/2" />
        </div>
      </div>
    </div>
  );
};

/*
  Celular: a cena inteira fica parada na tela (celular, tracinhos e o
  texto do passo embaixo) e a rolagem só troca o passo. Nada sobe nem
  passa por trás de nada: o texto troca no lugar, com um esmaecer curto,
  junto com a tela do celular. São uns dois palmos de rolagem por passo;
  depois do terceiro a página segue normal.
*/
const PinnedSteps = () => {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 64px', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)))));

  return (
    <div ref={ref} className="relative mt-8 h-[240vh] lg:hidden">
      <div className="sticky top-16 flex h-[calc(100svh-4rem-72px)] flex-col justify-center gap-5 py-4">
        <div className="relative mx-auto">
          <Phone active={active} className="h-[min(48svh,440px)] w-[calc(min(48svh,440px)*0.5633)] rounded-[30px] bg-ink p-[6px]" />
        </div>
        <Dots active={active} className="mx-auto" />
        <ol className="grid">
          {steps.map((step, index) => (
            <motion.li
              key={step.title}
              aria-hidden={active !== index || undefined}
              style={{ gridArea: '1 / 1' }}
              initial={false}
              animate={{ opacity: active === index ? 1 : 0, y: reduceMotion || active === index ? 0 : 6 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="flex items-baseline gap-4"
            >
              <span aria-hidden="true" className="display-wide shrink-0 text-[1.75rem] leading-none tracking-[-0.03em] text-ember-text">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="text-[20px] font-bold leading-tight tracking-[-0.02em] text-ink">{step.title}</h3>
                <p className="mt-1 text-[16px] leading-snug text-ink-muted">{step.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
};

const HowItWorks = () => {
  return (
    <section id="pra-quem-compra" className="section grain bg-paper text-ink max-lg:bg-paper-raised lg:!pt-12 lg:pb-24">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading title="Do mapa à barraca em três passos" />

        <StickySteps />
        <PinnedSteps />
      </div>
    </section>
  );
};

export default HowItWorks;
