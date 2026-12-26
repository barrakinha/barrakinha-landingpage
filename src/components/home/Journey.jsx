import React, { useCallback, useEffect, useRef, useState } from 'react';
import PlayButton from '@/components/PlayButton';
import PhoneShell from './PhoneShell';
import QrCheck from './QrCheck';
import Skyline from './Skyline';
import { CHAPTERS, DARK_FROM, LAST, ORDERS, PINS, POSES, SCREENS, SKY, STEPS, SUN } from './roteiro';

/*
  A cena de abertura e o "como funciona" são a mesma coisa: um palco
  parado na tela, um celular e um pedido que anda com a rolagem.

  Dois ritmos convivem aqui, de propósito:
  - o contínuo (câmera, céu, sol, casas) acompanha a rolagem quadro a
    quadro. Mora no laço `frame`, que escreve direto no DOM e não passa
    pelo React;
  - o que o app faz (abrir tela, subir cartão, somar item) dispara
    quando a rolagem cruza o passo e então corre no tempo dele, em CSS,
    como um app de verdade responderia. É o estado `step`.

  A pessoa também pode tocar no celular. O toque não tem lógica
  própria: ele rola a página até o passo seguinte (`travel`). Quando a
  rolagem para, uma mão mostra onde tocar. Nas esperas (a barraca aceita, prepara, avisa) não
  há o que tocar: quem veio pelo toque segue sozinho pro passo seguinte.

  Com "menos movimento" ligado no sistema, a câmera não gira nem voa:
  o celular fica de frente e só as telas trocam.
*/
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const palette = (stops) => {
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
const css = (c) => `rgb(${c.map(Math.round).join(' ')})`;
const shade = (c, k) => css(c.map((v, i) => lerp(v, [9, 4, 3][i], k)));
const sky = palette(SKY);
const sun = palette(SUN);

/* Fica parado perto do capítulo e viaja no meio do caminho. */
const poseAt = (poses, p) => {
  const i = Math.min(LAST - 1, Math.floor(p));
  // a primeira viagem começa logo, junto com o primeiro giro da rodinha
  const t = i === 0 ? smooth(clamp(p / 0.82)) : smooth(clamp((p - i - 0.3) / 0.48));
  const a = poses[i];
  const b = poses[i + 1];
  return Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], t)]));
};

const FOODS = [
  { id: 'espetinho', className: 'jr-food-a', drift: [-16, -46, -40] },
  { id: 'acai', className: 'jr-food-b', drift: [18, -34, 26] },
  { id: 'coxinha', className: 'jr-food-c', drift: [-26, -20, 60] },
  { id: 'milho', className: 'jr-food-d', drift: [24, -58, -50] },
  { id: 'pastel', className: 'jr-food-e', drift: [30, -14, 44] },
];
const BULBS = [[6.6, 21.7], [14.5, 24], [22.8, 25.9], [31.3, 27.1], [40.2, 27.5], [49.5, 27.2], [59.2, 26.4]];

/* Título que sobe palavra por palavra de trás de uma máscara. */
const Words = ({ text }) =>
  text.split(' ').map((word, i) => (
    <React.Fragment key={`${word}-${i}`}>
      <span className="jr-word">
        <span style={{ '--i': i }}>{word}</span>
      </span>{' '}
    </React.Fragment>
  ));

const spot = ({ rect: [x, y, w, h], z }) => ({ '--x': x, '--y': y, '--w': w, '--h': h, '--lift': z });

const Journey = () => {
  const root = useRef(null);
  const stage = useRef(null);
  const phone = useRef(null);
  const intro = useRef(null);
  const foods = useRef([]);
  const flyers = useRef(null);
  const live = useRef({ p: 0, step: 0, chapter: 0, dark: false, night: false });
  const travelling = useRef(0);
  const waiting = useRef(0);

  const [step, setStep] = useState(0);
  const [chapter, setChapter] = useState(0);
  const [night, setNight] = useState(false);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);
  const [tap, setTap] = useState(null);
  const [nudge, setNudge] = useState(0);

  const s = STEPS[step];

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const box = stage.current;
    const l = live.current;
    const [disc, far, near] = ['.jr-sun', '.jr-sky-far', '.jr-sky-near'].map((name) => box.querySelector(name));
    const written = new Map();
    const put = (el, name, value) => {
      if (!written.has(el)) written.set(el, {});
      const known = written.get(el);
      if (known[name] === value) return;
      known[name] = value;
      el.style.setProperty(name, value);
    };
    let raf = 0;
    let last = 0;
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
    const target = () => clamp((window.scrollY - size.top) / size.span) * LAST;

    const paint = (p) => {
      const calm = reduce.matches;
      const pose = poseAt(size.tall ? POSES.tall : POSES.wide, p);
      if (calm) Object.assign(pose, { rx: 0, ry: 0, rz: 0 });
      const loose = calm ? 0 : 1 - smooth(clamp(p - 5.3));
      const rx = pose.rx - pointer.sy * 5 * loose;
      const ry = pose.ry + pointer.sx * 7 * loose;
      phone.current.style.transform = `translate3d(${(pose.x * size.w) / 100}px, ${(pose.y * size.h) / 100}px, 0) perspective(1500px) scale(${pose.s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${pose.rz}deg)`;
      // no capítulo do mapa os pinos ficam de pé sobre a tela deitada
      const stand = calm ? 0 : smooth(clamp(p / 0.82)) * (1 - smooth(clamp((p - 1.3) / 0.48)));
      put(phone.current, '--stand', stand.toFixed(3));

      const c = sky(p);
      // cada valor vai só pra peça que o usa: no palco inteiro, o
      // navegador recalcularia o estilo de tudo a cada quadro
      put(box, 'background-color', css(c));
      put(far, '--far', shade(c, 0.1 + 0.16 * clamp(p / 5)));
      put(near, '--near', shade(c, 0.2 + 0.32 * clamp(p / 5)));
      put(far, '--p', p.toFixed(4));
      put(near, '--p', p.toFixed(4));
      put(disc, '--sun', css(sun(p)));
      put(disc, '--set', clamp(p / 4.5).toFixed(4));
      box.toggleAttribute('data-dusk', p > 3.7);
      const dark = p > DARK_FROM;
      put(document.documentElement, '--head-ink', dark ? '#fff' : '#1F1611');
      put(document.documentElement, '--head-paper', dark ? '#1F1611' : '#fff');

      const out = clamp((p - 0.06) / 0.4);
      intro.current.style.opacity = String(1 - out);
      intro.current.style.transform = calm ? '' : `translate3d(0, ${-out * size.h * 0.16}px, 0)`;
      intro.current.style.visibility = out >= 1 ? 'hidden' : '';

      const go = calm ? 0 : clamp(p / 0.95);
      foods.current.forEach((el, i) => {
        if (!el) return;
        const [dx, dy, turn] = FOODS[i].drift;
        const lean = (i % 2 ? 1 : -1) * (0.7 + i * 0.25);
        el.style.transform = `translate3d(${(dx * go * size.w) / 100 + pointer.sx * lean * 14}px, ${(dy * go * size.h) / 100 + pointer.sy * lean * 12}px, 0) rotate(${turn * go}deg)`;
        el.style.opacity = String(1 - clamp((p - 0.5) / 0.4));
        el.style.visibility = p > 0.92 ? 'hidden' : '';
      });
    };

    const sync = (p) => {
      let next = 0;
      while (next < STEPS.length - 1 && p >= STEPS[next + 1].at) next += 1;
      if (next !== l.step) {
        const from = l.step;
        l.step = next;
        // o dedo encosta no botão que levou a este passo
        if (next === from + 1 && !STEPS[from].hot.quiet) setTap({ hot: STEPS[from].hot, key: performance.now() });
        setStep(next);
      }
      const near = Math.round(p);
      const now = Math.abs(p - near) < 0.43 ? near : -1;
      if (now !== l.chapter) {
        l.chapter = now;
        setChapter(now);
      }
      const late = p > 5.72;
      if (late !== l.night) {
        l.night = late;
        setNight(late);
      }
    };

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(64, now - (last || now - 16));
      last = now;
      const goal = target();
      const k = reduce.matches ? 1 : 1 - Math.exp(-dt / 95);
      l.p = Math.abs(goal - l.p) < 0.0004 ? goal : lerp(l.p, goal, k);
      const kp = 1 - Math.exp(-dt / 160);
      pointer.sx = lerp(pointer.sx, pointer.x, kp);
      pointer.sy = lerp(pointer.sy, pointer.y, kp);
      paint(l.p);
      sync(l.p);
      const resting = l.p === goal && Math.abs(pointer.sx - pointer.x) + Math.abs(pointer.sy - pointer.y) < 0.002;
      if (!resting && visible) wake();
      else last = 0;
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
    const onReduce = () => {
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
    reduce.addEventListener('change', onReduce);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(waiting.current);
      clearTimeout(quiet);
      travelling.current += 1;
      watcher.disconnect();
      resizer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      reduce.removeEventListener('change', onReduce);
    };
  }, []);

  /* Leva a rolagem até um ponto da história. Qualquer gesto da pessoa
     cancela a viagem: quem manda na página é ela. */
  const travel = useCallback((to) => {
    clearTimeout(waiting.current);
    const el = root.current;
    const start = window.scrollY;
    const end = el.getBoundingClientRect().top + start + (to / LAST) * (el.offsetHeight - stage.current.clientHeight);
    const id = (travelling.current += 1);
    const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      jump(end);
      return;
    }
    const time = clamp(Math.abs(end - start) * 1.1, 420, 1300);
    const stop = () => {
      travelling.current += 1;
      clearTimeout(waiting.current);
      ['wheel', 'touchstart', 'keydown'].forEach((name) => window.removeEventListener(name, stop));
    };
    ['wheel', 'touchstart', 'keydown'].forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const began = performance.now();
    const move = (now) => {
      if (travelling.current !== id) return;
      const t = clamp((now - began) / time);
      jump(lerp(start, end, t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2));
      if (t < 1) requestAnimationFrame(move);
      else {
        waiting.current = setTimeout(() => {
          const { hot } = STEPS[live.current.step];
          stop();
          if (hot.quiet && hot.to > to) travel(hot.to);
        }, 1900);
      }
    };
    requestAnimationFrame(move);
  }, []);

  /* Tocou fora do botão: a mão aparece na hora e balança. */
  useEffect(() => {
    if (!nudge) return undefined;
    const id = setTimeout(() => setNudge(0), 1600);
    return () => clearTimeout(id);
  }, [nudge]);

  /* Item somado: um espetinho pula da foto pra sacola. */
  const qtyBefore = useRef(0);
  useEffect(() => {
    const before = qtyBefore.current;
    qtyBefore.current = s.qty || 0;
    if (still || !s.qty || s.qty <= before || !flyers.current) return;
    const img = new Image();
    img.src = '/app/f-espetinho.webp';
    img.alt = '';
    img.className = 'jr-flyer';
    flyers.current.append(img);
    const u = flyers.current.clientWidth / 411.43;
    const flight = img.animate(
      [
        { transform: `translate3d(${312 * u}px, ${370 * u}px, 60px) rotate(20deg) scale(.55)`, opacity: 0 },
        { transform: `translate3d(${282 * u}px, ${270 * u}px, 150px) rotate(-60deg) scale(1.15)`, opacity: 1, offset: 0.38, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: `translate3d(${30 * u}px, ${715 * u}px, 40px) rotate(-250deg) scale(.22)`, opacity: 1, offset: 0.94 },
        { transform: `translate3d(${30 * u}px, ${715 * u}px, 20px) rotate(-260deg) scale(.1)`, opacity: 0 },
      ],
      { duration: 820, delay: 90, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' },
    );
    flight.onfinish = () => img.remove();
    flight.oncancel = () => img.remove();
  }, [s.qty, still]);

  const at = SCREENS.indexOf(s.screen);
  const place = (name) => {
    const i = SCREENS.indexOf(name);
    return i === at ? 'is-now' : i < at ? 'is-past' : 'is-next';
  };
  const order = s.order || (at < 3 ? 'wait' : 'ready');
  const stepper = s.screen === 'order' && !s.qr;

  const lifted = (
    <>
      <div aria-hidden="true" className={`jr-pins ${ready ? 'is-in' : ''} ${s.screen === 'map' ? '' : 'is-off'}`}>
        {PINS.map((pin, i) => (
          <span
            key={pin.id}
            className={`jr-pin ${s.card && pin.id === 'espeto' ? 'is-big' : ''} ${pin.id === 'espeto' ? 'is-open' : ''}`}
            style={{ '--x': pin.left, '--y': pin.top, '--i': i }}
            onClick={(event) => {
              // de pé, o pino sai de cima do botão: tocar nele também vale
              if (pin.id !== 'espeto' || step > 0) return;
              event.stopPropagation();
              travel(s.hot.to);
            }}
          >
            <i />
            <img src={`/app/pin_${pin.id === 'espeto' ? 'espeto_big' : pin.id}.webp`} alt="" width="62" height="72" />
          </span>
        ))}
      </div>

      <div aria-hidden="true" className={`jr-lift jr-card ${s.card ? 'is-up' : ''}`} />

      <div
        aria-hidden="true"
        className={`jr-lift jr-item ${s.screen === 'vendor' ? 'is-up' : ''}`}
        style={{ backgroundImage: `url(/app/vendor${s.qty || 0}.webp)` }}
      />
      <div aria-hidden="true" className={`jr-lift jr-bar ${s.qty === 2 ? 'is-up is-two' : s.qty ? 'is-up' : ''}`}>
        <img src="/app/cartbar1.webp" alt="" />
        <img src="/app/cartbar2.webp" alt="" />
      </div>

      <div aria-hidden="true" className={`jr-lift jr-stepper ${stepper ? 'is-up' : ''}`}>
        {ORDERS.map((name) => (
          <span key={name} className={name === order ? 'is-now' : ''} style={{ backgroundImage: at >= 2 ? `url(/app/${name}.webp)` : undefined }} />
        ))}
      </div>

      <div className={`jr-lift jr-qr ${s.qr ? 'is-up' : ''}`}>
        <QrCheck done={s.qr === 2 || s.order === 'paid'} still={still} />
      </div>

      <div ref={flyers} aria-hidden="true" className="jr-flyers" />

      {tap ? (
        <span key={tap.key} aria-hidden="true" className="jr-tap" style={spot(tap.hot)} />
      ) : null}

      {s.hot ? (
        <button
          key={step}
          type="button"
          className="jr-hot"
          style={spot(s.hot)}
          aria-label={s.hot.label}
          onClick={(event) => {
            event.stopPropagation();
            travel(s.hot.to);
          }}
        />
      ) : null}

      {/* só aparece com a página parada (`data-idle`), ou se a pessoa
          tocou no lugar errado */}
      {s.hot.quiet ? null : (
        <span
          key={`mao-${step}`}
          aria-hidden="true"
          className={`jr-hand ${step ? '' : 'is-pin'} ${nudge ? 'is-nudged' : ''}`}
          style={{ ...spot(s.hot), '--lift': s.hot.z + 5, ...(s.hot.rect[2] > 100 && { '--ax': 0.76, '--ay': 0.62 }) }}
        >
          <i />
          <svg viewBox="0 0 24 24">
            <path d="M6 14.6V4a2 2 0 0 1 4 0v4.3a2 2 0 0 1 4 .7v.4a2 2 0 0 1 4 .8v.5a2 2 0 0 1 4 1.1V14a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z" />
            <path d="M10 8.3V12M14 9.4V12M18 10.7V12.4" />
          </svg>
        </span>
      )}
    </>
  );

  return (
    <section ref={root} id="top" className="jr" data-tone="sky">
      <span id="pra-quem-compra" className="jr-anchor" />
      <div ref={stage} className={`jr-stage ${ready ? 'is-ready' : ''} ${step >= 5 ? 'is-dark' : ''} ${night ? 'is-night' : ''}`}>
        <div aria-hidden="true" className="jr-sun" />
        <Skyline />

        <div aria-hidden="true" className="jr-stall">
          <span className="jr-stall-floor" />
          <img src="/app/stall-off.webp" alt="" width="1253" height="1081" loading="lazy" />
          <img src="/app/stall-on.webp" alt="" width="1253" height="1081" loading="lazy" className="jr-stall-on" />
          {BULBS.map(([x, y], i) => (
            <i key={x} style={{ left: `${x}%`, top: `${y}%`, '--i': i }} />
          ))}
        </div>

        <div ref={intro} className="jr-intro">
          <h1>
            <Words text="O mapa da comida de rua do seu bairro." />
          </h1>
          <div className="jr-intro-side">
            <p>Veja quais barracas estão abertas agora perto de você, peça pelo app e retire o pedido pronto na barraca.</p>
            <div className="jr-actions">
              <PlayButton tone="ink" />
              <a href="/vendedores" className="hm-link">Tenho uma barraca</a>
            </div>
          </div>
          <p className="jr-hint">Role a página ou toque no celular</p>
        </div>

        <div aria-hidden="true" className="jr-foods">
          {FOODS.map((food, i) => (
            <div key={food.id} ref={(el) => { foods.current[i] = el; }} className={`jr-food ${food.className}`}>
              <img src={`/app/f-${food.id}.webp`} alt="" style={{ '--i': i }} />
            </div>
          ))}
        </div>

        <div className="jr-chapters">
          {CHAPTERS.slice(1).map((c, i) => (
            <div key={c.id} className={`jr-chapter jr-c-${c.id} is-${c.side} ${chapter === i + 1 ? 'is-on' : ''}`}>
              <h2>
                <Words text={c.title} />
              </h2>
              <p>{c.text}</p>
            </div>
          ))}
        </div>

        {/* Toque fora do botão certo: a mão mostra qual é. */}
        <div className="jr-phone" ref={phone} onClick={() => setNudge(1)}>
          <PhoneShell lifted={lifted}>
            <div className={`jr-screen ${place('map')}`} style={{ backgroundImage: 'url(/app/map.webp)' }} />
            <div className={`jr-screen ${place('vendor')}`}>
              {[0, 1, 2].map((q) => (
                <img key={q} src={`/app/vendor${q}.webp`} alt="" width="823" height="2297" decoding="async" className={`jr-menu ${q <= (s.qty || (at > 1 ? 2 : 0)) ? 'is-on' : ''}`} />
              ))}
              <span className="jr-back" />
              <span className="jr-heart" />
              <img src="/app/tab_vendor.webp" alt="" className="jr-tab" />
            </div>
            <div className={`jr-screen ${place('cart')}`} style={{ backgroundImage: 'url(/app/cart.webp)' }} />
            <div className={`jr-screen ${place('order')}`}>
              {ORDERS.map((name) => (
                <img key={name} src={`/app/${name}.webp`} alt="" width="823" height="1829" decoding="async" className={`jr-order ${name === order ? 'is-on' : ''}`} />
              ))}
            </div>
          </PhoneShell>
        </div>
      </div>
    </section>
  );
};

export default Journey;
