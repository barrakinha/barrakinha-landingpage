import React from 'react';
import SpringPress from '@/components/fluid/SpringPress';
import { config } from '@/config';

/*
  O botão de baixar no Google Play, um só pra página inteira (hero,
  fecho e as outras páginas), no lugar de um botão de texto genérico.

  Laranja chapado como os outros botões da marca, com o triângulo do
  Play em tinta e duas linhas: o "Disponível no" miúdo e o nome da
  loja em letra firme. O triângulo é um desenho simples nosso, não o
  logo colorido do Google. `data-play-cta` é como a barra fixa do
  celular (MobileCTABar) sabe que há um botão de baixar na tela.
*/
const PlayButton = ({ className = '' }) => (
  <SpringPress
    as="a"
    href={config.playStoreUrl}
    target="_blank"
    rel="noopener noreferrer"
    data-play-cta
    aria-label="Baixar no Google Play"
    className={`inline-flex h-14 w-full items-center justify-start gap-3.5 sm:justify-center rounded bg-ink px-6 text-paper transition-colors duration-150 hover:bg-night active:scale-[0.97] sm:w-auto ${className}`}
  >
    <svg viewBox="0 0 24 26" aria-hidden="true" className="h-[26px] w-6 shrink-0 text-ember">
      <path
        d="M4 2.6 L20.6 11.3 Q22.2 13 20.6 14.7 L4 23.4 Q2.2 24 2.2 22 V4 Q2.2 2 4 2.6 Z"
        fill="currentColor"
      />
    </svg>
    <span className="flex flex-col items-start text-left leading-none">
      <span className="text-[11.5px] font-medium text-paper/75">Disponível no</span>
      <span className="mt-1 font-display text-[19px] font-bold tracking-[-0.01em]">Google Play</span>
    </span>
  </SpringPress>
);

export default PlayButton;
