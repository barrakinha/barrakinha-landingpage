import React, { useEffect, useRef } from 'react';
import { QR, QR_SIZE } from './roteiro';

/*
  O QR do Pix que vira "Pago". Os quadradinhos são sugados pro meio e,
  de lá, abre o selo verde: o visto se desenha e o valor aparece.

  O QR é canvas 2D, desenhado só enquanto algo se mexe. O selo é SVG e
  texto (`.jr-paid`, em home.css), liso em qualquer tamanho. Funciona
  nos dois sentidos: rolando pra trás, o QR se abre de novo.
*/
const BOX = 244; // o cartão branco inteiro, em dp
const CELL = 220 / QR_SIZE;
const HUB = [122, 94]; // centro do selo
const DURATION = 620;

const CELLS = QR.flatMap((row, i) =>
  [...parseInt(row, 16).toString(2).padStart(QR_SIZE, '0')].flatMap((bit, j) => {
    if (bit !== '1') return [];
    const x = (BOX - 220) / 2 + (j + 0.5) * CELL;
    const y = (BOX - 220) / 2 + (i + 0.5) * CELL;
    // quem está perto do meio vai primeiro
    return [{ x, y, wait: (Math.hypot(x - HUB[0], y - HUB[1]) / 190) * 0.45 }];
  }),
);

const QrCheck = ({ done, still }) => {
  const canvas = useRef(null);
  const state = useRef({ t: 0, frame: 0 });

  useEffect(() => {
    const el = canvas.current;
    const s = state.current;
    const ctx = el.getContext('2d');

    const draw = () => {
      const size = Math.min(900, Math.round(el.clientWidth * Math.min(1.5, window.devicePixelRatio || 1)));
      if (size && el.width !== size) {
        el.width = size;
        el.height = size;
      }
      const k = el.width / BOX;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, BOX, BOX);
      ctx.fillStyle = '#110e0c';
      CELLS.forEach(({ x, y, wait }) => {
        const t = Math.min(1, Math.max(0, (s.t - wait) / 0.55)) ** 3;
        if (t === 1) return;
        const side = CELL * (1.03 - t * 0.7);
        // um leve giro no caminho, como água indo pro ralo
        const dx = (x - HUB[0]) * (1 - t);
        const dy = (y - HUB[1]) * (1 - t);
        const [sin, cos] = [Math.sin(t * 0.9), Math.cos(t * 0.9)];
        ctx.fillRect(HUB[0] + dx * cos - dy * sin - side / 2, HUB[1] + dx * sin + dy * cos - side / 2, side, side);
      });
    };

    const target = done ? 1 : 0;
    if (still) s.t = target;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(48, now - last) / DURATION;
      last = now;
      s.t = target > s.t ? Math.min(target, s.t + dt) : Math.max(target, s.t - dt);
      draw();
      if (s.t !== target) s.frame = requestAnimationFrame(tick);
    };
    s.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.frame);
  }, [done, still]);

  return (
    <div aria-hidden="true" className={`jr-paid ${done ? 'is-done' : ''}`}>
      <canvas ref={canvas} />
      <svg viewBox="0 0 120 120">
        <circle className="jr-paid-wave" cx="60" cy="60" r="58" />
        <circle className="jr-paid-seal" cx="60" cy="60" r="58" />
        <path pathLength="1" d="M36 62.5 53 79 85 44" />
      </svg>
      <b>Pago</b>
      <span>R$&nbsp;18,00</span>
    </div>
  );
};

export default QrCheck;
