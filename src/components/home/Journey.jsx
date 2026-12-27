import React, { useEffect, useRef } from 'react';
import PlayButton from '@/components/PlayButton';
import { ORDERS_OPEN } from '@/config';
import useDemo from './useDemo';
import PhoneShell from './PhoneShell';
import { ChapterAnchors, ChapterNav, Touch, Words, clamp, css, palette, poseAt, shade, smooth, useCena } from './cena';
import QrCheck from './QrCheck';
import Skyline from './Skyline';
import { BULBS, CHAPTERS, DARK_FROM, LAST, ORDERS, PINS, POSES, SCREENS, SKY, STEPS, SUN } from './roteiro';

/*
  A cena de abertura e o "como funciona" são a mesma coisa: um palco
  parado na tela, um celular e um pedido que anda com a rolagem.

  O motor (rolagem, toque, mão) está em cena.jsx; aqui ficam o desenho
  da cena e o que aparece em cada passo.
*/
const sky = palette(SKY);
const sun = palette(SUN);

const FOODS = [
  { id: 'espetinho', className: 'jr-food-a', drift: [-16, -46, -40] },
  { id: 'acai', className: 'jr-food-b', drift: [18, -34, 26] },
  { id: 'coxinha', className: 'jr-food-c', drift: [-26, -20, 60] },
  { id: 'milho', className: 'jr-food-d', drift: [24, -58, -50] },
];

const Journey = () => {
  const root = useRef(null);
  const stage = useRef(null);
  const phone = useRef(null);
  const intro = useRef(null);
  const foods = useRef([]);
  const flyers = useRef(null);

  const paint = (p, { box, size, pointer, put, skyLayers, glass, shadow, calm }) => {
    const pose = poseAt(size.tall ? POSES.tall : POSES.wide, p);
    if (calm) Object.assign(pose, { rx: 0, ry: 0, rz: 0 });
    const loose = calm ? 0 : 1 - smooth(clamp(p - 5.3));
    const rx = pose.rx - pointer.sy * 2.5 * loose;
    const ry = pose.ry + pointer.sx * 4 * loose;
    put(glass, '--reflection', (ry * 1.35).toFixed(1) + '%');
    put(shadow, '--shadow-shift', (ry * -0.85).toFixed(1) + 'px');
    put(phone.current, 'transform', `translate3d(${(pose.x * size.w) / 100}px, ${(pose.y * size.h) / 100}px, 0) perspective(1500px) scale(${pose.s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${pose.rz}deg)`);
    // no capítulo do mapa os pinos ficam de pé sobre a tela deitada
    const stand = calm ? 0 : smooth(clamp(p / 0.82)) * (1 - smooth(clamp((p - 1.3) / 0.48)));
    put(phone.current, '--stand', stand.toFixed(3));

    const c = sky(p);
    const [disc, far, near] = skyLayers;
    // cada valor vai só pra peça que o usa: no palco inteiro, o
    // navegador recalcularia o estilo de tudo a cada quadro
    put(box, 'background-color', css(c));
    put(far, '--far', shade(c, 0.1 + 0.16 * clamp(p / 5)));
    put(near, '--near', shade(c, 0.2 + 0.32 * clamp(p / 5)));
    // O deslocamento não precisa propagar uma variável a cada janela do SVG.
    put(far, 'transform', `translate3d(${-6 * p}px, ${26 - 4 * p}px, 0)`);
    put(near, 'transform', `translate3d(${-18 * p}px, ${52 - 4 * p}px, 0)`);
    put(disc, '--sun', css(sun(p)));
    put(disc, '--set', clamp(p / 4.5).toFixed(4));
    box.toggleAttribute('data-dusk', p > 3.7);
    box.toggleAttribute('data-night', p > 5.72);
    const dark = p > DARK_FROM;
    put(document.documentElement, '--head-ink', dark ? '#fff' : '#1F1611');
    put(document.documentElement, '--head-paper', dark ? '#1F1611' : '#fff');

    const out = clamp((p - 0.06) / 0.4);
    put(intro.current, 'opacity', String(1 - out));
    put(intro.current, 'transform', calm ? '' : `translate3d(0, ${-smooth(out) * size.h * 0.09}px, 0)`);
    put(intro.current, 'visibility', out >= 1 ? 'hidden' : '');

    const hidden = p > 0.63;
    const go = calm ? 0 : smooth(clamp(p / 0.86));
    foods.current.forEach((el, i) => {
      if (!el) return;
      put(el, 'visibility', hidden ? 'hidden' : '');
      if (hidden) return;
      const [dx, dy, turn] = FOODS[i].drift;
      const lean = (i % 2 ? 1 : -1) * (0.7 + i * 0.25);
      put(el, 'transform', `translate3d(${(dx * go * size.w) / 100 + pointer.sx * lean * 8}px, ${(dy * go * size.h) / 100 + pointer.sy * lean * 7}px, 0) rotate(${turn * go}deg)`);
      put(el, 'opacity', String(1 - smooth(clamp((p - 0.16) / 0.47))));
    });
  };

  const { chapter, ready, still, nudge, setNudge } = useCena({ root, stage, last: LAST, paint });
  const { step, tap, advance, goTo, reached } = useDemo(root, stage, chapter, still, STEPS, LAST);
  const s = STEPS[step];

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
    const u = flyers.current.clientWidth / 411.43;
    flyers.current.append(img);
    const flight = img.animate(
      [
        { transform: `translate3d(${312 * u}px, ${370 * u}px, 60px) rotate(20deg) scale(.55)`, opacity: 0 },
        { transform: `translate3d(${282 * u}px, ${270 * u}px, 150px) rotate(-16deg) scale(1.04)`, opacity: 1, offset: 0.38, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: `translate3d(${30 * u}px, ${715 * u}px, 40px) rotate(-62deg) scale(.22)`, opacity: 1, offset: 0.94 },
        { transform: `translate3d(${30 * u}px, ${715 * u}px, 20px) rotate(-66deg) scale(.1)`, opacity: 0 },
      ],
      { duration: 630, delay: 60, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' },
    );
    flight.onfinish = () => img.remove();
    flight.oncancel = () => img.remove();
    return () => flight.cancel();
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
      <div aria-hidden="true" hidden={s.screen !== 'map'} className={`jr-pins ${ready ? 'is-in' : ''}`}>
        {PINS.map((pin, i) => (
          <span
            key={pin.id}
            className={`jr-pin ${s.card && pin.id === 'espeto' ? 'is-big' : ''} ${pin.id === 'espeto' ? 'is-open' : ''}`}
            style={{ '--x': pin.left, '--y': pin.top, '--i': i }}
            onClick={(event) => {
              // de pé, o pino sai de cima do botão: tocar nele também vale
              if (pin.id !== 'espeto' || s.screen !== 'map' || s.card) return;
              event.stopPropagation();
              advance();
            }}
          >
            <i />
            <span className="jr-marker">
              <img src="/app/stall-on.webp" alt="" width="1253" height="1081" />
            </span>
          </span>
        ))}
      </div>

      <div aria-hidden="true" className={`jr-lift jr-card ${s.card ? 'is-up' : ''}`} />

      <div
        aria-hidden="true"
        className={`jr-lift jr-item ${s.screen === 'vendor' ? 'is-up' : ''}`}
        style={{ backgroundImage: reached >= 1 ? `url(/app/vendor${s.qty || 0}.webp)` : undefined }}
      />
      <div aria-hidden="true" className={`jr-lift jr-bar ${s.qty === 2 ? 'is-up is-two' : s.qty ? 'is-up' : ''}`}>
        <img src="/app/cartbar1.webp" alt="" />
        <img src="/app/cartbar2.webp" alt="" />
      </div>

      <div aria-hidden="true" className={`jr-lift jr-stepper ${stepper ? 'is-up' : ''}`}>
        {reached >= 2 && ORDERS.map((name) => (
          <span key={name} className={name === order ? 'is-now' : ''} style={{ backgroundImage: at >= 2 ? `url(/app/${name}.webp)` : undefined }} />
        ))}
      </div>

      <div className={`jr-lift jr-qr ${s.qr ? 'is-up' : ''}`}>
        {reached >= 3 && <QrCheck done={s.qr === 2 || s.order === 'paid'} still={still} />}
      </div>

      <div ref={flyers} aria-hidden="true" className="jr-flyers" />

      <Touch step={step} hot={s.hot} tap={tap} nudge={nudge} travel={advance} onPin={s.screen === 'map' && !s.card} />
    </>
  );

  return (
    <section ref={root} style={{ '--chapters': LAST }} id="top" className="jr jr-home" data-tone="sky">
      <ChapterAnchors chapters={CHAPTERS} firstId="pra-quem-compra" />
      <div ref={stage} className={`jr-stage ${ready ? 'is-ready' : ''} ${s.chapter >= 3 ? 'is-dark' : ''}`}>
        <ChapterNav chapters={CHAPTERS} current={STEPS[step].chapter} goTo={goTo} />
        <div aria-hidden="true" className="jr-sun" />
        <Skyline />

        <div aria-hidden="true" className="jr-stall">
          <span className="jr-stall-floor" />
          <img src="/app/stall-off.webp" alt="" width="1253" height="1081" loading="lazy" />
          <img src="/app/stall-on.webp" alt="" width="1253" height="1081" loading="lazy" className="jr-stall-on" />
          <span className="jr-steam"><b /><b /><b /></span>
          {BULBS.map(([x, y], i) => (
            <i key={x} style={{ left: `${x}%`, top: `${y}%`, '--i': i }} />
          ))}
        </div>

        <div ref={intro} className="jr-intro">
          <h1>
            <Words text="O mapa da comida de rua do seu bairro." />
          </h1>
          <div className="jr-intro-side">
            <p>{ORDERS_OPEN ? 'Escolha uma barraca, peça pelo app e retire quando estiver pronto.' : 'Veja as barracas abertas por perto e confira o cardápio.'}</p>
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
        <div className={s.card ? "jr-phone is-focused" : "jr-phone"} ref={phone} onClick={() => setNudge(1)}>
          <PhoneShell lifted={lifted}>
            <div className={`jr-screen ${place('map')}`} style={{ backgroundImage: 'url(/app/map.webp)' }} />
            <div className={`jr-screen ${place('vendor')}`}>
              {reached >= 1 && [0, 1, 2].map((q) => (
                <img key={q} src={`/app/vendor${q}.webp`} alt="" width="823" height="2297" decoding="async" className={`jr-menu ${q <= (s.qty || (at > 1 ? 2 : 0)) ? 'is-on' : ''}`} />
              ))}
              <span className="jr-back" />
              <span className="jr-heart" />
              <img src="/app/tab_vendor.webp" alt="" className="jr-tab" />
            </div>
            <div className={`jr-screen ${place('cart')}`} style={{ backgroundImage: reached >= 2 ? 'url(/app/cart.webp)' : undefined }} />
            <div className={`jr-screen ${place('order')}`}>
              {reached >= 2 && ORDERS.map((name) => (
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
