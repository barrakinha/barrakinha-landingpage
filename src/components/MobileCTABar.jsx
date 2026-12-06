import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { config } from '@/config';

/*
  Barra de ação fixa na base — só no celular.

  A página tem um convite só, o botão de baixar do fecho, e no celular ele
  mora longe do topo: quem se convence no meio do caminho precisa ter o
  que tocar. No desktop o botão do header cumpre esse papel.

  Regras de aparição, nas duas pontas:

  1. Só entra depois que o hero sai — antes disso o botão do hero já
     está na tela.
  2. Some enquanto qualquer botão grande do Google Play
     (`data-play-cta`: o do hero e o do fecho) estiver inteiro na tela,
     já descontando a altura da própria barra. Antes olhava só a seção
     do fecho, e a barra ficava embaixo do botão que ela repetia.

  As duas decisões saem de `IntersectionObserver`, não de contas com
  `scrollY`: o navegador responde "esse elemento está visível?" sem
  acordar o JavaScript a cada quadro de rolagem.

  Entra e sai pelo mesmo caminho — de baixo, pela própria altura
  (`100%`) —, com mola sem quique: é interrompível, então se a pessoa
  rola pra cima e pra baixo rápido a barra inverte de onde está em vez
  de terminar a animação antiga primeiro.

  Era uma cápsula flutuante com sombra, degradê por cima e botão em
  degradê. Agora é uma faixa de papel com filete em cima, encostada na
  base — o mesmo material do header.
*/
const MobileCTABar = () => {
  const [pastHero, setPastHero] = useState(false);
  const [seen, setSeen] = useState(0);

  useEffect(() => {
    const hero = document.querySelector('#top');
    const buttons = [...document.querySelectorAll('[data-play-cta]')];
    if (!hero || !buttons.length) return undefined;

    const heroObserver = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      { threshold: 0, rootMargin: '-20% 0px 0px 0px' },
    );
    heroObserver.observe(hero);

    const visibleButtons = new Set();
    const buttonObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleButtons.add(entry.target);
          else visibleButtons.delete(entry.target);
        });
        setSeen(visibleButtons.size);
      },
      { threshold: 0.6, rootMargin: '0px 0px -72px 0px' },
    );
    buttons.forEach((button) => buttonObserver.observe(button));

    return () => {
      heroObserver.disconnect();
      buttonObserver.disconnect();
    };
  }, []);

  const visible = pastHero && seen === 0;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
          className="glass pb-safe fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-paper/90 px-5 pt-3 backdrop-blur-md md:hidden"
        >
          <span className="min-w-0 text-[14px] leading-tight text-ink-muted">
            Já no Google Play
          </span>
          <a
            href={config.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary h-11 shrink-0 text-[15px]"
          >
            Baixar o app
          </a>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default MobileCTABar;
