import React, { useEffect, useRef, useState } from 'react';
import { ORDERS_OPEN } from '@/config';
import PhoneShell from './PhoneShell';

/*
  O convite pra quem vende: o app do outro lado do balcão, com os
  pedidos caindo na lista. Cada pedido novo salta do vidro, a lista
  desce, e quando os três chegaram a cena recomeça.

  Preço fica só em /vendedores (Keep.jsx).
*/
const FRAMES = [0, 1, 2, 3];

const VendorCall = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(3);
      return undefined;
    }
    const timer = setTimeout(() => setN((v) => (v + 1) % 4), n === 3 ? 3600 : n === 0 ? 1100 : 1700);
    return () => clearTimeout(timer);
  }, [seen, n]);

  return (
    <section ref={ref} className={`vc ${seen ? 'is-seen' : ''}`} data-tone="mustard">
      <div className="vc-copy">
        <h2>Tem uma barraca? Põe ela no mapa.</h2>
        <p>
          {ORDERS_OPEN
            ? 'Abriu a barraca, ela aparece pra quem está por perto, e os pedidos chegam no seu celular.'
            : 'Criar a conta é grátis. Abriu a barraca, ela aparece pra quem está por perto. Em breve, os pedidos também chegam no seu celular.'}
        </p>
        <a href="/vendedores" className="hm-button">Ver como funciona pra quem vende</a>
      </div>
      <div className="vc-phone" role="img" aria-label="Tela inicial da barraca no app: barraca aberta e pedidos chegando na lista">
        <PhoneShell
          lifted={n ? <span key={n} className="jr-lift vc-row" style={{ backgroundImage: `url(/app/vh${n}.webp)` }} /> : null}
        >
          {FRAMES.map((i) => (
            <img key={i} src={`/app/vh${i}.webp`} alt="" width="823" height="1829" loading="lazy" className={`jr-order ${i === n ? 'is-on' : ''}`} />
          ))}
        </PhoneShell>
      </div>
    </section>
  );
};

export default VendorCall;
