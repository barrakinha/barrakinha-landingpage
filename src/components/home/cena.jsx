import React, { useCallback, useEffect, useRef, useState } from 'react';

/*
  O motor das cenas com celular (Journey na home, VendorDay em
  /vendedores): um palco parado na tela e uma história que anda com a
  rolagem.

  Dois ritmos convivem aqui, de propósito:
  - o contínuo (câmera, céu, casas) acompanha a rolagem quadro a quadro.
    Quem desenha é o `paint` de cada cena, que escreve direto no DOM e
    não passa pelo React;
  - o que o app faz (abrir tela, subir cartão, somar item) dispara
    quando a rolagem cruza o passo e então corre no tempo dele, em CSS,
    como um app de verdade responderia. É o estado `step`.

  A pessoa também pode tocar no celular. O toque não tem lógica
  própria: ele rola a página até o passo seguinte (`travel`). Quando a
  rolagem para, uma mão mostra onde tocar. Nas esperas (`quiet`) não há
  o que tocar: quem veio pelo toque segue sozinho pro passo seguinte.

  Com "menos movimento" ligado no sistema, a câmera não gira nem voa:
  o celular fica de frente e só as telas trocam.
*/
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Reserva mais rolagem só no trecho com várias ações consecutivas.
// A conversão inversa mantém os toques alinhados aos passos do roteiro.
export function sceneScroll(last, from, to) {
  const extra = (to - from) * 0.3;
  const length = last + extra;
  return {
    style: { '--extra-scroll': extra / last },
    length,
    position: (p) => p + clamp((p - from) / (to - from)) * extra,
    progress: (distance) => distance - clamp((distance - from) / (to - from + extra)) * extra,
  };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const palette = (stops) => {
  const list = stops.map(([p, hex]) => [p, rgb(hex)]);
  return (p) => {
    if (p <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i += 1) {
      if (p <= list[i][0]) {
        const t = (p - list[i - 1][0]) / (list[i][0] - list[i - 1][0]);
        return list[i][1].map((c, k) => lerp(list[i - 1][1][k], c, t));
      }
    }
    return list[list.length - 1][1];
  };
};
export const css = (c) => `rgb(${c.map(Math.round).join(' ')})`;
export const shade = (c, k) => css(c.map((v, i) => lerp(v, [9, 4, 3][i], k)));

/* Fica parado perto do capítulo e viaja no meio do caminho. */
export const poseAt = (poses, p) => {
  const i = Math.min(poses.length - 2, Math.floor(p));
  // a primeira viagem começa logo, junto com o primeiro giro da rodinha
  const t = i === 0 ? smooth(clamp(p / 0.82)) : smooth(clamp((p - i - 0.3) / 0.48));
  const a = poses[i];
  const b = poses[i + 1];
  return Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], t)]));
};

/* Título que sobe palavra por palavra de trás de uma máscara. */
export const Words = ({ text }) =>
  text.split(' ').map((word, i) => (
    <React.Fragment key={`${word}-${i}`}>
      <span className="jr-word">
        <span style={{ '--i': i }}>{word}</span>
      </span>{' '}
    </React.Fragment>
  ));

export const spot = ({ rect: [x, y, w, h], z }) => ({ '--x': x, '--y': y, '--w': w, '--h': h, '--lift': z });

/* A mão que mostra onde tocar. Nos botões largos ela fica mais pro canto,
   pra não tampar o texto. */
export const Hand = ({ hot, onPin, nudged }) => (
  <span
    aria-hidden="true"
    className={`jr-hand ${onPin ? 'is-pin' : ''} ${nudged ? 'is-nudged' : ''}`}
    style={{ ...spot(hot), '--lift': hot.z + 5, ...(hot.rect[2] > 100 && { '--ax': 0.76, '--ay': 0.62 }) }}
  >
    <i />
    <svg viewBox="0 0 24 24">
      <path d="M6 14.6V4a2 2 0 0 1 4 0v4.3a2 2 0 0 1 4 .7v.4a2 2 0 0 1 4 .8v.5a2 2 0 0 1 4 1.1V14a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z" />
      <path d="M10 8.3V12M14 9.4V12M18 10.7V12.4" />
    </svg>
  </span>
);

/* O que é tocável no celular: a marca do dedo, o botão e a mão. `onPin`:
   a mão acompanha o pino do mapa, que fica de pé. */
export const Touch = ({ step, hot, tap, nudge, travel, onPin }) => (
  <>
    {tap ? (
      <span key={tap.key} aria-hidden="true" className="jr-tap" style={spot(tap.hot)} />
    ) : null}

    {hot ? (
      <button
        key={step}
        type="button"
        className="jr-hot"
        style={spot(hot)}
        aria-label={hot.label}
        onClick={(event) => {
          event.stopPropagation();
          travel(hot.to);
        }}
      />
    ) : null}

    {/* só aparece com a página parada (`data-idle`), ou se a pessoa
        tocou no lugar errado */}
    {hot.quiet ? null : <Hand key={`mao-${step}`} hot={hot} onPin={onPin} nudged={nudge} />}
  </>
);

/* `steps` e `scroll` vêm do roteiro da cena; `paint(p, ctx)` desenha o
   quadro. Os dois primeiros precisam ser constantes de módulo. */
export const useCena = ({ root, stage, steps, scroll, paint }) => {
  const live = useRef({ p: 0, step: 0, chapter: 0 });
  const cancelTravel = useRef(null);

  const [step, setStep] = useState(0);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);
  const [tap, setTap] = useState(null);
  const [nudge, setNudge] = useState(0);

  const draw = useRef(paint);
  draw.current = paint;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const box = stage.current;
    const l = live.current;
    const written = new Map();
    const put = (el, name, value) => {
      if (!written.has(el)) written.set(el, {});
      const known = written.get(el);
      if (known[name] === value) return;
      known[name] = value;
      el.style.setProperty(name, value);
    };
    let raf = 0;
    let before = 0;
    let visible = true;
    let size = { w: 0, h: 0, top: 0, span: 1, tall: false };
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

    const measure = () => {
      const rect = root.current.getBoundingClientRect();
      size = {
        w: box.clientWidth,
        h: box.clientHeight,
        top: rect.top + window.scrollY,
        span: rect.height - box.clientHeight,
        tall: window.matchMedia('(max-width: 899px), (max-aspect-ratio: 1/1)').matches,
      };
    };
    const target = () => scroll.progress(clamp((window.scrollY - size.top) / size.span) * scroll.length);

    const sync = (p) => {
      let next = 0;
      while (next < steps.length - 1 && p >= steps[next + 1].at) next += 1;
      if (next !== l.step) {
        const from = l.step;
        l.step = next;
        // o dedo encosta no botão que levou a este passo
        if (next === from + 1 && !steps[from].hot.quiet) setTap({ hot: steps[from].hot, key: performance.now() });
        setStep(next);
      }
      const near = Math.round(p);
      const now = Math.abs(p - near) < 0.43 ? near : -1;
      if (now !== l.chapter) {
        l.chapter = now;
        setChapter(now);
      }
    };

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(64, now - (before || now - 16));
      before = now;
      const goal = target();
      // Na rolagem manual, a cena acompanha o gesto com um pouco mais de suavidade.
      const responseMs = cancelTravel.current ? 95 : 120;
      const k = reduce.matches ? 1 : 1 - Math.exp(-dt / responseMs);
      l.p = Math.abs(goal - l.p) < 0.0004 ? goal : lerp(l.p, goal, k);
      const kp = 1 - Math.exp(-dt / 160);
      pointer.sx = lerp(pointer.sx, pointer.x, kp);
      pointer.sy = lerp(pointer.sy, pointer.y, kp);
      draw.current(l.p, { box, size, pointer, put, calm: reduce.matches });
      sync(l.p);
      const resting = l.p === goal && Math.abs(pointer.sx - pointer.x) + Math.abs(pointer.sy - pointer.y) < 0.002;
      if (!resting && visible) wake();
      else before = 0;
    };
    function wake() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    // a mão espera a página parar e some no primeiro movimento
    let quiet = 0;
    const settle = (after) => {
      clearTimeout(quiet);
      quiet = setTimeout(() => box.setAttribute('data-idle', ''), after);
    };
    const onScroll = () => {
      box.removeAttribute('data-idle');
      settle(1100);
      wake();
    };
    const onResize = () => {
      measure();
      wake();
    };
    const onPointer = (event) => {
      if (!fine.matches || reduce.matches) return;
      pointer.x = (event.clientX / size.w) * 2 - 1;
      pointer.y = (event.clientY / size.h) * 2 - 1;
      if (visible) wake();
    };
    const resetPointer = () => {
      pointer.x = pointer.y = 0;
      if (visible) wake();
    };
    const onReduce = () => {
      if (reduce.matches) {
        resetPointer();
        pointer.sx = pointer.sy = 0;
      }
      setStill(reduce.matches);
      wake();
    };

    measure();
    l.p = target();
    onReduce();
    setReady(true);
    settle(2600);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      box.toggleAttribute('data-away', !visible);
      if (visible) wake();
    });
    watcher.observe(root.current);
    const resizer = new ResizeObserver(onResize);
    resizer.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', resetPointer);
    reduce.addEventListener('change', onReduce);
    return () => {
      cancelAnimationFrame(raf);
      cancelTravel.current?.();
      clearTimeout(quiet);
      watcher.disconnect();
      resizer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', resetPointer);
      reduce.removeEventListener('change', onReduce);
    };
  }, [root, stage, steps, scroll]);

  /* Leva a rolagem até um ponto da história. Qualquer gesto da pessoa
     cancela a viagem: quem manda na página é ela. */
  const travel = useCallback((to) => {
    cancelTravel.current?.();
    const el = root.current;
    const start = window.scrollY;
    const top = el.getBoundingClientRect().top + start;
    const unit = (el.offsetHeight - stage.current.clientHeight) / scroll.length;
    const from = scroll.progress((start - top) / unit);
    const end = top + scroll.position(to) * unit;
    let frame;
    let waiting;
    const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      jump(end);
      return;
    }
    const time = clamp(Math.abs(to - from) * unit * 1.1, 420, 1300);
    const stop = () => {
      cancelAnimationFrame(frame);
      cancelTravel.current = null;
      clearTimeout(waiting);
      ['wheel', 'touchstart', 'keydown'].forEach((name) => window.removeEventListener(name, stop));
    };
    cancelTravel.current = stop;
    ['wheel', 'touchstart', 'keydown'].forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const began = performance.now();
    const move = (now) => {
      const t = clamp((now - began) / time);
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      jump(top + scroll.position(lerp(from, to, eased)) * unit);
      if (t < 1) frame = requestAnimationFrame(move);
      else {
        waiting = setTimeout(() => {
          const { hot } = steps[live.current.step];
          stop();
          if (hot.quiet && hot.to > to) travel(hot.to);
        }, 1900);
      }
    };
    frame = requestAnimationFrame(move);
  }, [root, stage, steps, scroll]);

  /* Tocou fora do botão: a mão aparece na hora e balança. */
  useEffect(() => {
    if (!nudge) return undefined;
    const id = setTimeout(() => setNudge(0), 1600);
    return () => clearTimeout(id);
  }, [nudge]);

  return { step, chapter, ready, still, tap, nudge, setNudge, travel };
};
