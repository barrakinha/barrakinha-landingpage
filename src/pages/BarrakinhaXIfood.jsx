import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import SectionHeading from '@/components/SectionHeading';
import DownloadCTA from '@/components/DownloadCTA';
import Footer from '@/components/Footer';
import MobileCTABar from '@/components/MobileCTABar';
import Magnetic from '@/components/Magnetic';
import Reveal from '@/components/Reveal';
import PlayButton from '@/components/PlayButton';
import { ORDERS_OPEN } from '@/config';

import FomeRace from '@/components/praca/FomeRace';


/*
  /barrakinha-x-ifood — a página de comparação.

  Versão "na praça": abre com as comidas da home, depois a corrida da
  fome presa na rolagem (FomeRace)
  e depois a comparação, a barraca e o FAQ.

  A pergunta que todo mundo faz é "é tipo um iFood?". A resposta não
  briga com o iFood: são coisas pra horas diferentes. O iFood leva a
  comida até você; a Barrakinha mostra a barraca aberta agora, perto,
  pra pedir e buscar.

  Cuidado com o que se afirma do outro lado: nada de número de taxa ou
  comissão do iFood (muda por plano e por loja e a gente não tem como
  provar). O lado do iFood só diz o que qualquer pessoa vê no app
  ("pode ter taxa de entrega", "depende do plano").

  Do nosso lado, só o que é verdade hoje: retirada na barraca, Pix no
  app, e pra barraca grátis até R$1.000 em pedidos por mês (acima disso,
  R$29,90 de mensalidade). Quem compra paga uma taxa de serviço no app:
  não escrever "sem taxa" nem "só o preço do cardápio".

  Também serve pro buscador: o título tem "Barrakinha" e "iFood", e o
  FAQ responde "é com K mesmo?", que é a busca que o Google troca por
  "barraquinha".
*/

const FEE_SOURCE = 'https://saipos.com/integracoes/ifood/taxa-ifood';

const Hero = () => (
  <section id="top" className="relative overflow-hidden bg-paper pt-16 text-ink">
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-5 pb-10 pt-10 lg:grid-cols-12 lg:gap-4 lg:px-8 lg:pb-16 lg:pt-14">
      <div className="lg:col-span-6">
        <h1 className="display-wide animate-enter text-[2.5rem] leading-[0.98] tracking-[-0.03em] text-balance [animation-delay:80ms] sm:text-[3.6rem] lg:text-[4.1rem]">
          Com fome na <span className="text-ember-text">praça</span>, ninguém pede iFood.
        </h1>
        <p className="mt-6 max-w-[42ch] animate-enter text-[18px] leading-relaxed text-ink-muted text-pretty [animation-delay:200ms] lg:text-[19px]">
          Veja as barracas abertas aí do lado, peça, pague no Pix e busque.
          Sem entregador e sem taxa de entrega.
          {ORDERS_OPEN ? null : ' Os pedidos pelo app chegam em breve.'}
        </p>
        <div className="mt-8 flex animate-enter flex-col gap-5 [animation-delay:300ms] sm:flex-row sm:items-center sm:gap-7">
          <Magnetic className="w-full sm:w-auto">
            <PlayButton />
          </Magnetic>
        </div>
      </div>
      {/* a comida que está na praça, as mesmas peças da home */}
      <div aria-hidden="true" className="relative hidden h-[440px] lg:col-span-6 lg:block">
        <img src="/app/f-espetinho.webp" alt="" className="absolute left-[14%] top-[2%] h-[92%] w-auto max-w-none" />
        <img src="/app/f-acai.webp" alt="" className="absolute right-[4%] top-[4%] h-[72%] w-auto max-w-none" />
        <img src="/app/f-pastel.webp" alt="" className="absolute bottom-[-4%] right-[22%] h-[42%] w-auto max-w-none" />
      </div>
    </div>
  </section>
);

/* Cada linha: o que se compara, o nosso lado e o lado do delivery. O
   lado do iFood fica em texto neutro, no cinza; o nosso em tinta. */
const rows = [
  { label: 'Como chega', us: 'Você busca na barraca', them: 'Um entregador leva até você' },
  { label: 'Taxa de entrega', us: 'Não tem', them: 'Depende da loja' },
  { label: 'Como achar', us: 'Mapa de quem está aberto agora', them: 'Lista de lojas que entregam aí' },
  { label: 'Pra quem vende', us: 'Grátis até R$1.000 em pedidos por mês', them: 'A partir de 12% e mensalidade*' },
];

/*
  "Lado a lado": lista de filetes, no estilo do resto do site. Sem
  caixas, ícones nem vistos: a Barrakinha em tinta, o iFood em cinza, e
  só a linha da taxa da barraca ganha destaque (título largo, número em
  laranja de texto), que é onde a diferença pesa. No celular o nome da
  linha vem em cima e as duas colunas ficam lado a lado.
*/
const Comparison = () => (
  <section id="comparacao" className="scroll-mt-16 border-t border-line bg-paper text-ink">
    <div className="section">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading
          title="Lado a lado"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-6 md:grid-cols-[200px_1fr_1fr] md:gap-x-10">
          <div className="hidden border-b-2 border-ink md:block" />
          <p className="display-wide border-b-2 border-ink pb-4 text-[22px] leading-none tracking-[-0.02em] text-ember-text sm:text-[28px]">
            Barrakinha
          </p>
          <p className="display-wide border-b-2 border-ink pb-4 text-[22px] leading-none tracking-[-0.02em] text-ink-muted sm:text-[28px]">
            iFood
          </p>

          {rows.map((row) => {
            const big = row.label === 'Pra quem vende';
            return (
              <React.Fragment key={row.label}>
                <p className="col-span-2 pt-5 text-[14px] font-semibold text-ink-muted md:col-span-1 md:border-b md:border-line-strong md:py-5 md:text-[15px]">
                  {row.label}
                </p>
                <p
                  className={
                    big
                      ? 'display-wide border-b border-line-strong pb-5 pt-1 text-[17px] leading-[1.2] tracking-[-0.02em] text-ember-text text-balance sm:text-[24px] md:py-5'
                      : 'border-b border-line-strong pb-5 pt-1 text-[16px] font-semibold leading-snug text-ink text-balance sm:text-[18px] md:py-5'
                  }
                >
                  {row.us}
                </p>
                <p
                  className={
                    big
                      ? 'border-b border-line-strong pb-5 pt-1 text-[16px] leading-snug text-ink-muted sm:text-[18px] md:py-5'
                      : 'border-b border-line-strong pb-5 pt-1 text-[16px] leading-snug text-ink-muted sm:text-[18px] md:py-5'
                  }
                >
                  {row.them}
                </p>
              </React.Fragment>
            );
          })}
        </div>

        <p className="mt-8 max-w-[70ch] text-[14px] leading-relaxed text-ink-muted">
          * Plano Básico do iFood, segundo a{' '}
          <a href={FEE_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
            Saipos
          </a>
          , conferido em 24/11/2026. Os valores mudam por plano, cidade e contrato.
        </p>
      </div>
    </div>
  </section>
);

const ForVendors = () => (
  <section id="pra-quem-vende" className="bg-night text-cream">
    <div className="section">
      <div className="mx-auto w-full max-w-6xl px-5 lg:px-8">
        <SectionHeading
          tone="night"
          title="Pra barraca: grátis até R$1.000 em pedidos por mês."
          description={ORDERS_OPEN
            ? 'Passou disso, a mensalidade é de R$29,90.'
            : 'Passou disso, a mensalidade é de R$29,90. Criar a conta é grátis, e hoje, antes de os pedidos abrirem, ninguém paga nada.'}
        />
        <a
          href="/vendedores"
          className="mt-8 inline-block rounded text-[16px] font-semibold text-cream underline decoration-night-line underline-offset-[6px] hover:decoration-ember"
        >
          Ver tudo pra quem vende
        </a>
      </div>
    </div>
  </section>
);

/* As mesmas perguntas vão no JSON-LD (FAQPage) do HTML da página.
   Mudou aqui, muda lá. */
export const faq = [
  {
    q: 'A Barrakinha é um iFood de barraca?',
    a: 'Não, é outra coisa. Você abre o app, vê quais barracas estão abertas perto de você, pede e paga no Pix. Quando fica pronto, o app avisa e você busca na barraca. A comida não vem até você: você vai até ela.' + (ORDERS_OPEN ? '' : ' Os pedidos pelo app chegam em breve.'),
  },
  {
    q: 'A Barrakinha entrega?',
    a: 'Não. A ideia é comer na rua, perto de onde você está. Sem entregador, não tem taxa de entrega.',
  },
  {
    q: 'É Barrakinha com K mesmo?',
    a: 'É, Barrakinha com K. Se você buscou "barraquinha" e chegou aqui, está no lugar certo.',
  },
  {
    q: 'A Barrakinha tem alguma relação com o iFood?',
    a: 'Não. iFood é marca do seu respectivo dono, e a Barrakinha não tem ligação com ele. Usamos o nome só pra explicar a diferença.',
  },
];

/*
  Perguntas em sanfona, com animação ao abrir e ao fechar: a altura da
  resposta anima de 0 até o tamanho dela (e volta), e o "+" gira pra
  virar "×". As respostas ficam todas no HTML, só recolhidas, então
  quem lê a página sem abrir nada (e o buscador) vê o texto inteiro.
  Com "menos movimento" a troca é instantânea.
*/
const EASE = [0.23, 1, 0.32, 1];

const FaqItem = ({ item, index, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const id = `faq-${index}`;
  const t = reduce ? { duration: 0 } : { duration: 0.4, ease: EASE };

  return (
    <div className="border-b border-line-strong">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-6 rounded py-5 text-left text-[18px] font-bold leading-snug tracking-[-0.015em]"
        >
          {item.q}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ rotate: open ? 45 : 0 }}
            transition={t}
            className="relative block h-4 w-4 shrink-0"
          >
            <span className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-ink" />
            <span className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-ink" />
          </motion.span>
        </button>
      </h3>
      <motion.div
        id={id}
        role="region"
        aria-hidden={!open}
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={t}
        style={{ overflow: 'hidden' }}
      >
        <p className="max-w-[60ch] pb-6 text-[16px] leading-relaxed text-ink-muted text-pretty">{item.a}</p>
      </motion.div>
    </div>
  );
};

const Faq = () => (
  <section className="border-t border-line bg-paper text-ink">
    <div className="section">
      <div className="mx-auto w-full max-w-3xl px-5 lg:px-8">
        <SectionHeading title="Perguntas que todo mundo faz" />
        <div className="mt-10 border-t border-line-strong">
          {faq.map((item, i) => (
            <FaqItem key={item.q} item={item} index={i} defaultOpen={i === 0} />
          ))}
        </div>
      </div>
    </div>
  </section>
);

const BarrakinhaXIfood = () => (
  <>
    <div className="min-h-screen bg-paper">
      <Header />
      <main>
        <Hero />
        <div className="hidden md:block">
          <FomeRace />
        </div>
        <Comparison />
        <ForVendors />
        <Faq />
        <DownloadCTA />
      </main>
      <Footer />
      <MobileCTABar />
    </div>
    <Toaster />
    <Analytics />
  </>
);

export default BarrakinhaXIfood;
