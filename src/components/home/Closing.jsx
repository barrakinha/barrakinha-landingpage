import React, { useEffect, useRef, useState } from 'react';
import PlayButton from '@/components/PlayButton';
import IphoneNotice from '@/components/IphoneNotice';
import logo from '@/components/fluid/barrakinha-logo.svg?raw';

/*
  O fecho: selo, convite, botão e as comidas chegando por baixo. É o
  mesmo final do vídeo de divulgação.
*/
const MARK = logo.match(/\sd="([^"]+)"/)[1];
const VIEW = logo.match(/viewBox="([^"]+)"/)[1];
const FOODS = ['milho', 'pastel', 'espetinho', 'coxinha', 'acai'];

const Closing = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.3 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id="baixar" className={`cl ${seen ? 'is-seen' : ''}`} data-tone="brasa">
      <svg viewBox={VIEW} aria-hidden="true" className="cl-mark">
        <path d={MARK} fill="currentColor" />
      </svg>
      <h2>
        <span>Bateu a fome?</span> <span>Já dá pra baixar.</span>
      </h2>
      <p>Um app só, pra quem compra e pra quem vende.</p>
      <div className="cl-actions">
        <PlayButton tone="white" />
        <IphoneNotice className="hm-link" />
      </div>
      <div aria-hidden="true" className="cl-foods">
        {FOODS.map((id, i) => (
          <img key={id} src={`/app/f-${id}.webp`} alt="" loading="lazy" style={{ '--i': i }} className={`cl-${id}`} />
        ))}
      </div>
    </section>
  );
};

export default Closing;
