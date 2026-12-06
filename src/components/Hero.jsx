import React from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useFinePointer } from '@/lib/motion';
import { config } from '@/config';
import HeroStall from '@/components/HeroStall';
import Magnetic from '@/components/Magnetic';
import WordCycle from '@/components/fluid/WordCycle';
import SpringPress from '@/components/fluid/SpringPress';
import Scribble from '@/components/Scribble';

/*
  O hero: título de um lado, a barraquinha do app do outro.

  Fundo de papel, o mesmo do resto da página e do app. O laranja da
  marca vai nos elementos, não na superfície: o botão principal, a
  palavra que alterna no título — e o header, laranja chapado. Texto
  laranja sobre o papel usa `ember-text` (#C43D1C, 4,6:1); o #F85A35
  puro só pinta preenchimento, como o botão.

  Do lado, a barraquinha isométrica da home do app (ver HeroStall),
  em SVG, pronta no HTML pré-renderizado e com brincadeiras que ligam
  depois. No celular ela vem depois do título e do botão, então o
  botão continua sendo a primeira ação da tela.

  O título sobe palavra por palavra de trás de uma máscara. É CSS
  (`animate-word-rise`), não Motion: roda já no HTML pré-renderizado e
  não pisca quando o React assume.
*/
const TITLE = 'O mapa da comida de rua do seu bairro.';

/* A última palavra do título passa pelo Word Cycle da Fluid: depois
   que o título sobe, ela fica trocando devagar entre os lugares onde a
   pessoa come na rua. "bairro." é a oficial: é o que o HTML
   pré-renderizado, o leitor de tela e quem pede menos movimento veem. */
const CYCLE = ['bairro.', 'trabalho.', 'caminho.'];

const Hero = () => {
  const words = TITLE.split(' ');
  /* Ao rolar, a barraquinha sobe mais devagar que o texto: um
     paralaxe curto, só no desktop (no celular ela vem depois do texto
     e não há o que separar). */
  const reduceMotion = useReducedMotion();
  const desktop = useFinePointer();
  const { scrollY } = useScroll();
  const stallY = useTransform(scrollY, [0, 700], [0, 90]);
  /* O convite pra descer some assim que a pessoa começa a rolar. */
  const cueOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  return (
    <section id="top" className="grain relative bg-paper pt-16 text-ink">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 pb-12 pt-10 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8 lg:pb-14 lg:pt-16">
        <div className="lg:col-span-6">
          <h1 className="display-wide max-w-[13ch] text-[2.6rem] leading-[0.95] tracking-[-0.03em] text-balance sm:text-[4rem] lg:text-[4.6rem]">
            {words.map((word, index) => (
              <React.Fragment key={`${word}-${index}`}>
                <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
                  <span
                    className="inline-block animate-word-rise motion-reduce:animate-none"
                    style={{ animationDelay: `${60 + index * 55}ms` }}
                  >
                    {index === words.length - 1 ? (
                      <span className="relative inline-block text-ember-text">
                        <WordCycle words={CYCLE} every={2.4} delay={1.2} />
                        {/* Sublinhado à mão por baixo da palavra que troca. */}
                        <Scribble
                          onMount
                          delay={0.9}
                          width={5}
                          className="pointer-events-none absolute -bottom-[0.02em] left-0 h-[0.2em] w-[74%] text-ember"
                        />
                      </span>
                    ) : (
                      word
                    )}
                  </span>
                </span>
                {index < words.length - 1 ? ' ' : null}
              </React.Fragment>
            ))}
          </h1>

          <p className="mt-7 max-w-[42ch] animate-enter text-[18px] leading-relaxed lg:mt-9 lg:text-[20px] text-ink-muted text-pretty [animation-delay:520ms]">
            Veja quais barracas estão abertas agora perto de você, peça pelo app
            e retire o pedido pronto na barraca.
          </p>

          <div className="mt-9 flex animate-enter flex-col gap-5 [animation-delay:620ms] sm:flex-row sm:items-center sm:gap-7">
            <Magnetic className="w-full sm:w-auto">
              <SpringPress
                as="a"
                href={config.playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ember h-14 w-full text-base sm:h-12 sm:w-auto"
              >
                Baixar no Google Play
              </SpringPress>
            </Magnetic>
            <a
              href="/vendedores"
              className="group relative self-center rounded text-[16px] font-semibold sm:self-auto"
            >
              Tenho uma barraca
              {/* Sublinhado que se redesenha da esquerda no hover. */}
              <span aria-hidden="true" className="absolute inset-x-0 -bottom-1.5 h-0.5 bg-ink/30" />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1.5 h-0.5 origin-left scale-x-0 bg-ember transition-transform duration-300 ease-out hover-fine:group-hover:scale-x-100"
              />
            </a>
          </div>

          <a
            href="/barrakinha-x-ifood"
            className="mx-auto mt-7 block w-fit rounded text-center text-[15px] sm:mx-0 sm:text-left text-ink-muted underline decoration-ink/25 underline-offset-4 hover:text-ink hover:decoration-ember"
          >
            Compare a Barrakinha com a concorrência
          </a>
        </div>

        <motion.div
          className="mx-auto w-full max-w-[460px] lg:col-span-6 lg:-mr-4 lg:max-w-none"
          style={desktop && !reduceMotion ? { y: stallY } : undefined}
        >
          <HeroStall className="w-full" />
        </motion.div>
      </div>

      {/* Onde antes ficava a faixa das comidas: o pé do hero. Um filete
          fino na largura do conteúdo, que se desenha da esquerda, e
          embaixo dele, alinhado com o texto, "Veja como funciona" com
          uma setinha que escorre pra baixo dentro da própria caixa (sai
          por baixo e volta por cima), como quem aponta a próxima seção.
          Some quando a pessoa rola. Só no desktop: no celular a
          barraquinha já fica embaixo do texto e puxa a rolagem. */}
      <motion.div
        style={{ opacity: cueOpacity }}
        className="mx-auto hidden w-full max-w-6xl px-8 pb-10 lg:block"
      >
        <motion.span
          aria-hidden="true"
          className="block h-px origin-left bg-line-strong"
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.2, delay: 1.1, ease: [0.23, 1, 0.32, 1] }}
        />
        <a
          href="#pra-quem-compra"
          className="group mt-5 inline-flex items-center gap-3 rounded text-[15px] font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <span aria-hidden="true" className="relative block h-5 w-3 overflow-hidden text-ember-text">
            <motion.svg
              viewBox="0 0 12 20"
              className="absolute inset-0 h-full w-full"
              animate={reduceMotion ? undefined : { y: ['-105%', '0%', '0%', '105%'] }}
              transition={{ duration: 2.4, times: [0, 0.2, 0.85, 1], repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M6 1 V18 M1.5 13.5 L6 18 L10.5 13.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          </span>
          Veja como funciona
        </a>
      </motion.div>
    </section>
  );
};

export default Hero;
