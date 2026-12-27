import React, { useRef } from 'react';
import PlayButton from '@/components/PlayButton';
import useDemo from '@/components/home/useDemo';
import PhoneShell from '@/components/home/PhoneShell';
import Skyline from '@/components/home/Skyline';
import { BULBS } from '@/components/home/roteiro';
import { ChapterAnchors, ChapterNav, Touch, Words, clamp, css, palette, poseAt, shade, smooth, useCena } from '@/components/home/cena';
import { CARD, CHAPTERS, HOME, LAST, ORDER, POSES, SKY, STALL, STEPS, SUN } from './roteiro';

/*
  A abertura de /vendedores: a barraca está fechada, de luz apagada.
  Abrir a barraca no celular acende a barraca de verdade, e dali em
  diante os dois andam juntos: o pedido chega no app, o espetinho sai
  no balcão. O motor é o mesmo da home (home/cena.jsx).
*/
const sky = palette(SKY);
const sun = palette(SUN);

const VendorDay = () => {
  const root = useRef(null);
  const stage = useRef(null);
  const phone = useRef(null);
  const stall = useRef(null);
  const intro = useRef(null);

  const paint = (p, { box, size, pointer, put, skyLayers, glass, calm }) => {
    const mode = size.tall ? 'tall' : 'wide';
    const pose = poseAt(POSES[mode], p);
    if (calm) Object.assign(pose, { rx: 0, ry: 0, rz: 0 });
    const loose = calm ? 0 : 1;
    const rx = pose.rx - pointer.sy * 2.5 * loose;
    const ry = pose.ry + pointer.sx * 4 * loose;
    put(glass, '--reflection', (ry * 1.35).toFixed(1) + '%');
    put(phone.current, '--shadow-shift', (ry * -0.85).toFixed(1) + 'px');
    phone.current.style.transform = `translate3d(${(pose.x * size.w) / 100}px, ${(pose.y * size.h) / 100}px, 0) perspective(1500px) scale(${pose.s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${pose.rz}deg)`;

    const at = poseAt(STALL[mode], p);
    // celular baixinho: ela desce pra não encostar no botão
    if (size.tall && size.h < 740) at.y += 20 * (1 - smooth(clamp(p / 0.82)));
    stall.current.style.transform = `translate3d(${(at.x * size.w) / 100 - pointer.sx * 10 * loose}px, ${(at.y * size.h) / 100}px, 0) translate(-50%, 0) scale(${at.s})`;

    const c = sky(p);
    const [disc, far, near] = skyLayers;
    put(box, 'background-color', css(c));
    put(far, '--far', shade(c, 0.2 + 0.08 * clamp(p / 5)));
    put(near, '--near', shade(c, 0.42 + 0.1 * clamp(p / 5)));
    put(far, '--p', p.toFixed(4));
    put(near, '--p', p.toFixed(4));
    put(disc, '--sun', css(sun(p)));
    put(disc, '--set', ((size.tall ? 0.5 : 0.42) + 0.6 * clamp(p / 1.6)).toFixed(4));
    box.toggleAttribute('data-dusk', p > 0.5);
    put(document.documentElement, '--head-ink', '#fff');
    put(document.documentElement, '--head-paper', '#1F1611');

    const out = clamp((p - 0.06) / 0.4);
    intro.current.style.opacity = String(1 - out);
    intro.current.style.transform = calm ? '' : `translate3d(0, ${-smooth(out) * size.h * 0.12}px, 0)`;
    intro.current.style.visibility = out >= 1 ? 'hidden' : '';
  };

  const { chapter, ready, still, nudge, setNudge } = useCena({ root, stage, last: LAST, paint });
  const { step, tap, advance, goTo, reached } = useDemo(root, stage, chapter, still, STEPS, LAST);
  const { screen, hot } = STEPS[step];
  const inOrder = ORDER.includes(screen);
  const order = inOrder ? screen : 'ask';
  const home = inOrder ? 'new' : screen;

  const lifted = (
    <>
      <div aria-hidden="true" className={`jr-lift vd-card ${screen === 'open' ? 'is-up' : ''}`} />
      {screen === 'new' ? <span aria-hidden="true" className="jr-lift vd-row" /> : null}
      <div aria-hidden="true" className={`jr-lift jr-stepper ${inOrder && screen !== 'done' ? 'is-up' : ''}`} style={{ height: `calc(var(--u) * ${CARD[order]})` }}>
        {reached >= 1 && ORDER.map((name) => (
          <span key={name} className={name === order ? 'is-now' : ''} style={{ backgroundImage: step > 1 ? `url(/app/vd-${name}.webp)` : undefined }} />
        ))}
      </div>
      <div aria-hidden="true" className={`jr-lift vd-money ${screen === 'done' ? 'is-up' : ''}`} style={{ backgroundImage: step > 4 ? 'url(/app/vd-done.webp)' : undefined }} />
      <Touch step={step} hot={hot} tap={tap} nudge={nudge} travel={advance} />
    </>
  );

  return (
    <section ref={root} style={{ '--chapters': LAST }} id="top" className="jr vd" data-tone="sky">
      <ChapterAnchors chapters={CHAPTERS} />
      <div ref={stage} className={`jr-stage is-dark ${ready ? 'is-ready' : ''} ${step ? 'is-open' : ''}`}>
        <ChapterNav chapters={CHAPTERS} current={STEPS[step].chapter} goTo={goTo} />
        <div aria-hidden="true" className="jr-sun" />
        <Skyline />

        <div ref={stall} aria-hidden="true" className="vd-stall">
          <div className="jr-stall">
            <span className="jr-stall-floor" />
            <img src="/app/stall-off.webp" alt="" width="1253" height="1081" />
            <img src="/app/stall-on.webp" alt="" width="1253" height="1081" className="jr-stall-on" />
            <span className="jr-steam"><b /><b /><b /></span>
            {BULBS.map(([x, y], i) => (
              <i key={x} style={{ left: `${x}%`, top: `${y}%`, '--i': i }} />
            ))}
            {[0, 1].map((i) => (
              <img key={i} src="/app/f-espetinho.webp" alt="" className={`vd-skewer is-${screen}`} style={{ '--i': i }} />
            ))}
          </div>
        </div>

        <div ref={intro} className="jr-intro">
          <h1>
            <Words text="Sua barraca no mapa. Mais gente te encontra." />
          </h1>
          <div className="jr-intro-side">
            <p>Mostre seu cardápio e onde você está enquanto a barraca estiver aberta. Criar a conta é grátis.</p>
            <div className="jr-actions">
              <PlayButton tone="white" />
              <a href="/" className="hm-link">Quero comprar</a>
            </div>
          </div>
        </div>

        <div className="jr-chapters">
          {CHAPTERS.slice(1).map((c, i) => (
            <div key={c.id} className={`jr-chapter is-left ${chapter === i + 1 ? 'is-on' : ''}`}>
              <h2>
                <Words text={c.title} />
              </h2>
              <p>{c.text}</p>
            </div>
          ))}
        </div>

        <div className="jr-phone" ref={phone} onClick={() => setNudge(1)}>
          <PhoneShell lifted={lifted}>
            <div className={`jr-screen ${inOrder ? 'is-past' : 'is-now'}`}>
              {HOME.map((name) => (
                <img key={name} src={`/app/vd-${name}.webp`} alt="" width="823" height="1828" decoding="async" className={`jr-order ${name === home ? 'is-on' : ''}`} />
              ))}
            </div>
            <div className={`jr-screen ${inOrder ? 'is-now' : 'is-next'}`}>
              {reached >= 1 && ORDER.map((name) => (
                <img key={name} src={`/app/vd-${name}.webp`} alt="" width="823" height="1828" decoding="async" className={`jr-order ${name === order ? 'is-on' : ''}`} />
              ))}
            </div>
          </PhoneShell>
        </div>
      </div>
    </section>
  );
};

export default VendorDay;
