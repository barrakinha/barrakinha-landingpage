import React, { useEffect, useRef } from 'react';
import { QR, QR_SIZE } from './roteiro';

/*
  O QR do Pix que vira um "pago". Cada quadradinho do código levanta,
  voa e pousa no desenho do check, trocando de preto pra verde.

  Canvas 2D, desenhado só enquanto algo se mexe. Funciona nos dois
  sentidos: rolando pra trás, o check se desfaz em QR de novo.
*/
const BOX = 400; // lado do canvas, em dp: maior que o QR, pra sobrar espaço pro voo
const CELL = 220 / QR_SIZE;
const DURATION = 1250;

const distance = (x, y, [ax, ay], [bx, by]) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
};

const makeParticles = () => {
  const from = [];
  QR.forEach((row, i) => {
    const bits = parseInt(row, 16).toString(2).padStart(QR_SIZE, '0');
    [...bits].forEach((bit, j) => {
      if (bit === '1') from.push([(BOX - 220) / 2 + (j + 0.5) * CELL, (BOX - 220) / 2 + (i + 0.5) * CELL]);
    });
  });
  // pontos do check: afina a malha até caber um por quadradinho
  const a = [128, 206];
  const b = [180, 256];
  const c = [276, 148];
  let step = 9;
  let to = [];
  while (to.length < from.length) {
    to = [];
    for (let x = 90; x < 320; x += step) {
      for (let y = 100; y < 300; y += step) {
        if (Math.min(distance(x, y, a, b), distance(x, y, b, c)) < 19) to.push([x, y]);
      }
    }
    step *= 0.985;
  }
  let seed = 8;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // da esquerda pra direita nos dois lados, com um pouco de acaso: as
  // peças se cruzam sem virar uma nuvem qualquer
  const order = to.map((p) => [p, p[0] + rnd() * 90]).sort((m, k) => m[1] - k[1]).map((m) => m[0]);
  const source = from.map((p) => [p, p[0] + rnd() * 90]).sort((m, k) => m[1] - k[1]).map((m) => m[0]);
  return source.map((p, i) => {
    const q = order[Math.floor((i / source.length) * order.length)];
    const angle = Math.atan2(p[1] - BOX / 2, p[0] - BOX / 2) + (rnd() - 0.5) * 1.6;
    const push = 46 + rnd() * 96;
    return { p, q, m: [(p[0] + q[0]) / 2 + Math.cos(angle) * push, (p[1] + q[1]) / 2 + Math.sin(angle) * push], d: rnd() * 0.34, s: rnd() < 0.5 ? -1 : 1 };
  });
};

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const QrCheck = ({ done, still }) => {
  const canvas = useRef(null);
  const state = useRef({ t: 0, parts: null, frame: 0 });

  useEffect(() => {
    const el = canvas.current;
    const s = state.current;
    if (!s.parts) s.parts = makeParticles();
    const ctx = el.getContext('2d');

    const draw = () => {
      const size = Math.min(1000, Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (size && el.width !== size) {
        el.width = size;
        el.height = size;
      }
      const k = el.width / BOX;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, BOX, BOX);
      s.parts.forEach(({ p, q, m, d, s: spin }) => {
        const t = ease(Math.min(1, Math.max(0, (s.t - d) / 0.66)));
        const u = 1 - t;
        const x = u * u * p[0] + 2 * u * t * m[0] + t * t * q[0];
        const y = u * u * p[1] + 2 * u * t * m[1] + t * t * q[1];
        const air = Math.sin(Math.PI * t);
        const side = CELL * (1.03 + air * 0.55 + t * 0.12);
        const mix = Math.min(1, t * 1.25);
        ctx.fillStyle = `rgb(${Math.round(17 + 3 * mix)},${Math.round(14 + 103 * mix)},${Math.round(12 + 53 * mix)})`;
        if (t === 0 || t === 1) {
          ctx.fillRect(x - side / 2, y - side / 2, side, side);
        } else {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(spin * t * Math.PI);
          ctx.fillRect(-side / 2, -side / 2, side, side);
          ctx.restore();
        }
      });
    };

    const target = done ? 1 : 0;
    cancelAnimationFrame(s.frame);
    if (still) s.t = target;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(48, now - last) / DURATION;
      last = now;
      s.t = target > s.t ? Math.min(target, s.t + dt) : Math.max(target, s.t - dt * 1.6);
      draw();
      if (s.t !== target) s.frame = requestAnimationFrame(tick);
    };
    s.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.frame);
  }, [done, still]);

  return <canvas ref={canvas} aria-hidden="true" className="jr-qr-canvas" />;
};

export default QrCheck;
