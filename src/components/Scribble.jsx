import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/*
  Traço de caneta: o sublinhado torto que alguém faria à mão por baixo
  de uma palavra. É o contrário do filete reto e perfeito do resto da
  página, e por isso chama o olho só pra onde ele está.

  Desenha uma vez, da esquerda pra direita, quando chega na tela. Com
  menos movimento já nasce desenhado. O SVG estica na largura da
  palavra (`preserveAspectRatio="none"`) e o traço não engrossa junto
  (`vector-effect`).
*/
const PATH = 'M2 9 C 18 4, 34 3, 52 6 S 82 10, 98 4';

const Scribble = ({ className, delay = 0.2, color = 'currentColor', width = 3.5, onMount = false }) => {
  const reduceMotion = useReducedMotion();
  /* O desenho é um recorte que abre da esquerda pra direita, e não
     `pathLength`: com o SVG esticado e `vector-effect`, o comprimento
     do traço sai errado e ele para no meio. */
  const draw = reduceMotion
    ? {}
    : {
        initial: { clipPath: 'inset(0 100% 0 0)' },
        ...(onMount
          ? { animate: { clipPath: 'inset(0 0% 0 0)' } }
          : { whileInView: { clipPath: 'inset(0 0% 0 0)' }, viewport: { once: true, amount: 0.8 } }),
        transition: { duration: 0.7, delay, ease: [0.65, 0, 0.35, 1] },
      };

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 100 12"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      {...draw}
    >
      <path
        d={PATH}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </motion.svg>
  );
};

export default Scribble;
