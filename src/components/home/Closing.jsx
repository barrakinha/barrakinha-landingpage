import React, { useEffect, useRef, useState } from 'react';
import PlayButton from '@/components/PlayButton';
import IphoneNotice from '@/components/IphoneNotice';
import logo from '@/components/fluid/barrakinha-logo.svg?raw';

/*
  O fecho: selo, convite, botão e as comidas chegando por baixo. É o
  mesmo final do vídeo de divulgação. Em /vendedores ele fecha na
  mostarda, com a barraca no lugar das comidas.
*/
const MARK = logo.match(/\sd="([^"]+)"/)[1];
const VIEW = logo.match(/viewBox="([^"]+)"/)[1];
const FOODS = ['milho', 'pastel', 'espetinho', 'coxinha', 'acai'];

const Closing = ({ vendor = false }) => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.3 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id="baixar" className={`cl ${vendor ? 'cl-vendor' : ''} ${seen ? 'is-seen' : ''}`} data-tone={vendor ? 'mustard' : 'brasa'}>
      <svg viewBox={VIEW} aria-hidden="true" className="cl-mark">
        <path d={MARK} fill="currentColor" />
      </svg>
      {vendor ? (
        <>
          <h2>
            <span>Monte a sua</span> <span>ainda hoje.</span>
          </h2>
          <p>Baixe o app, coloque o nome, uma foto e o cardápio. Chegou no ponto, é só abrir.</p>
        </>
      ) : (
        <>
          <h2>
            <span>Bateu a fome?</span> <span>Já dá pra baixar.</span>
          </h2>
          <p>Um app só, pra quem compra e pra quem vende.</p>
        </>
      )}
      <div className="cl-actions">
        <PlayButton tone={vendor ? 'ink' : 'white'} />
        <IphoneNotice className="hm-link" />
      </div>
      {vendor ? (
        <img src="/app/stall-on.webp" alt="" width="1253" height="1081" loading="lazy" className="cl-stall" />
      ) : (
        <div aria-hidden="true" className="cl-foods">
          {FOODS.map((id, i) => (
            <img key={id} src={`/app/f-${id}.webp`} alt="" loading="lazy" style={{ '--i': i }} className={`cl-${id}`} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Closing;
