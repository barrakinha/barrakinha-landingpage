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
  depois. No celular ela não aparece: ocupava uma tela inteira só de
  enfeite, e o título, o texto e o botão já enchem a primeira tela.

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
  /* Sem seta nem "role pra baixo": o convite pra descer é o título da
     seção seguinte aparecendo no pé da primeira tela (o hero não ocupa
     a tela toda e os passos começam logo). Conteúdo cortado pela borda
     puxa mais a rolagem que uma seta, e não é mais um enfeite.
     Só em tela de notebook baixa, em que o título de baixo não chega a
     aparecer, entra a reserva: uma setinha sem texto no pé da tela,
     que some no primeiro movimento. */
  const [needsCue, setNeedsCue] = React.useState(false);
  React.useEffect(() => {
    const next = document.querySelector('#pra-quem-compra h2');
    if (!next || !window.matchMedia('(min-width: 1024px)').matches) return;
    setNeedsCue(next.getBoundingClientRect().top > window.innerHeight - 32);
  }, []);
  const cueOpacity = useTransform(scrollY, [0, 80], [1, 0]);

  return (
    <section id="top" className="grain relative bg-paper pt-16 text-ink max-lg:flex max-lg:min-h-[calc(100svh-8rem)] max-lg:flex-col max-lg:justify-center">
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
                data-play-cta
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
          className="mx-auto hidden w-full max-w-[460px] lg:col-span-6 lg:-mr-4 lg:block lg:max-w-none"
          style={desktop && !reduceMotion ? { y: stallY } : undefined}
        >
          <HeroStall className="w-full" />
        </motion.div>
      </div>

      {needsCue ? (
        <motion.a
          href="#pra-quem-compra"
          aria-label="Ver como funciona"
          className="fixed bottom-5 left-1/2 z-20 hidden -translate-x-1/2 p-2 text-ink-muted transition-colors hover:text-ink lg:block"
          style={{ opacity: cueOpacity }}
        >
          <motion.span
            className="block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6, duration: 0.6 }}
          >
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 20 12"
            className="block h-3 w-5"
            animate={reduceMotion ? undefined : { y: [0, 4, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M2 2 L10 10 L18 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
          </motion.span>
        </motion.a>
      ) : null}
    </section>
  );
};

export default Hero;
