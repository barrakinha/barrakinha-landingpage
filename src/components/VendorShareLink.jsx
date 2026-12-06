import React, { useRef } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import { EASE_OUT } from '@/lib/motion';

/*
  O link da barraca (barrakinha.com.br/b/…). Cada barraca tem o seu,
  e quando ele é mandado no WhatsApp ou no Instagram aparece com o nome
  e a capa da barraca (a capa é gerada em api/og). Quem toca abre a
  barraca no app, ou cai na Play Store se ainda não tem o app.

  A cena é uma conversa (ver Bubble): a barraca manda o link, a pessoa
  lê, digita e responde que já pediu. A capa, o título e
  a descrição são os de verdade, gerados pra barraca de teste das
  capturas do app (Espetinhos do Pedro, na Praça Cívica).
*/
/* Tempos da conversa, em segundos depois que ela chega na tela. */
const T = { link: 0.2, typing: 1.5, reply: 3.1 };

const Ticks = ({ read }) => (
  <svg viewBox="0 0 18 11" aria-hidden="true" className="ml-1 inline-block h-[9px] w-[15px] align-baseline">
    <path d="M1 6 L4.5 9.5 L11 2 M7 9.5 L17 1" fill="none" stroke={read ? '#53BDEB' : '#8C8780'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 300ms' }} />
  </svg>
);

const Typing = () => (
  <motion.div
    aria-hidden="true"
    className="mr-auto mt-2 flex w-fit gap-1 rounded-[10px] bg-white px-3 py-2.5"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, transition: { duration: 0.1 } }}
  >
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="block h-1.5 w-1.5 rounded-full bg-ink/40"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
      />
    ))}
  </motion.div>
);

/*
  A conversa: a barraca manda o link com um recado, a pessoa do outro
  lado lê (os dois tracinhos ficam azuis), aparece "digitando" e chega a
  resposta dizendo que já pediu. Uma vez só, quando a cena chega na
  tela. Com menos movimento, a conversa já nasce inteira.
*/
const Bubble = () => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const show = seen || reduceMotion;
  const enter = (delay, origin) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 },
    animate: show ? { opacity: 1, y: 0, scale: 1 } : undefined,
    transition: { duration: 0.45, delay: reduceMotion ? 0 : delay, ease: EASE_OUT },
    style: { transformOrigin: origin },
  });

  /* Etapas: 0 enviado, 1 lido, 2 digitando, 3 respondeu. Cada coisa só
     entra no DOM na sua vez, então a conversa cresce de baixo pra cima
     como um chat de verdade, sem buraco reservado. */
  const [stage, setStage] = React.useState(0);
  React.useEffect(() => {
    if (!show) return undefined;
    if (reduceMotion) { setStage(3); return undefined; }
    const timers = [
      setTimeout(() => setStage(1), (T.typing - 0.3) * 1000),
      setTimeout(() => setStage(2), T.typing * 1000),
      setTimeout(() => setStage(3), T.reply * 1000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [show, reduceMotion]);
  const read = stage >= 1;

  return (
    <div ref={ref} className="mx-auto w-full max-w-[380px] rounded-[10px] bg-[#E9E1D6] p-4 sm:p-5">
      <div className="flex min-h-[470px] flex-col justify-end">
        {/* A barraca manda o link. */}
        <motion.div className="ml-auto w-[88%] rounded-[10px] bg-[#D9FDD3] p-1.5 text-ink" {...enter(T.link, 'bottom right')}>
          <div className="overflow-hidden rounded-[8px] bg-white/70">
            {/* A capa de verdade: saída do mesmo gerador de api/og, com a
                barraca de teste das capturas do app. */}
            <picture className="block aspect-[1.91/1] bg-ember">
              <source type="image/webp" srcSet="/models/link-capa.webp" />
              <img
                src="/models/link-capa.png"
                alt="Capa do link da barraca Espetinhos do Pedro: foto do espetinho, o nome da barraca e Peça pelo app"
                width={800}
                height={420}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover"
              />
            </picture>
            <div className="px-3 py-2">
              <p className="text-[13px] font-semibold leading-snug">Espetinhos do Pedro na Barrakinha</p>
              <p className="text-[12px] leading-snug text-ink-muted">Faça seu pedido pelo app da Barrakinha e retire na barraca.</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">barrakinha.com.br</p>
            </div>
          </div>
          <p className="px-1.5 pt-2 text-[14px] leading-snug">
            Hoje tô na praça até as 22h. Pede pelo app que já sai pronto 👇{' '}
            <span className="text-[#027EB5] underline underline-offset-2">barrakinha.com.br/b/…</span>
          </p>
          <p className="px-1.5 text-right text-[11px] text-ink-muted">
            18:02
            <Ticks read={read} />
          </p>
        </motion.div>

        <AnimatePresence mode="popLayout">
          {stage === 2 ? <Typing key="digitando" /> : null}
          {stage === 3 ? (
            /* Quem recebeu responde. */
            <motion.div
              key="resposta"
              className="mr-auto mt-2 max-w-[80%] rounded-[10px] bg-white px-3 py-2 text-ink"
              initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              style={{ transformOrigin: 'bottom left' }}
            >
              <p className="text-[14px] leading-snug">Opa! Já pedi dois espetinhos, passo aí às 19h 🙌</p>
              <p className="text-right text-[11px] text-ink-muted">18:05</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
};

const VendorShareLink = () => (
  <section className="section grain bg-paper text-ink">
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-5 lg:grid-cols-12 lg:gap-10 lg:px-8">
      <div className="lg:col-span-6">
        <SectionHeading
          title="Um link só da sua barraca"
          description="Mande no WhatsApp, no Instagram ou no status. O link aparece com o nome e a capa da barraca, e quem toca abre ela direto no app."
        />
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <Bubble />
      </div>
    </div>
  </section>
);

export default VendorShareLink;
