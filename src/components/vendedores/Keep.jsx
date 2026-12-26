import React, { useEffect, useRef, useState } from 'react';
import { ORDERS_OPEN } from '@/config';

/*
  "Quanto custa pra você": uma notinha que sai impressa, com o que a
  barraca ganha e o total de hoje. A mensalidade fica no rodapé da nota,
  sem destaque, a pedido do Pedro.

  A regra (dez/2026): grátis até R$ 1.000 em pedidos por mês; acima
  disso, R$ 29,90 de mensalidade. Mudou a regra, muda aqui e na página
  do iFood (BarrakinhaXIfood.jsx e o HTML dela).
*/
const ITEMS = [
  ['Criar a conta', 'Grátis'],
  ['Barraca no mapa', 'Grátis'],
  ['Cardápio no app', 'Grátis'],
  ['Link pra divulgar', 'Grátis'],
  ['Pedidos pelo app', ORDERS_OPEN ? 'Grátis' : 'Em breve'],
];
const FOODS = ['milho', 'espetinho', 'acai', 'pastel', 'coxinha'];

const Keep = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id="taxa" className={`kp ${seen ? 'is-seen' : ''}`} data-tone="mustard">
      <div className="kp-main">
        <h2>Quanto custa pra você?</h2>
        <div aria-hidden="true" className="kp-foods">
          {FOODS.map((id, i) => (
            <img key={id} src={`/app/f-${id}.webp`} alt="" loading="lazy" className={`kp-${id}`} style={{ '--i': i }} />
          ))}
        </div>
      </div>

      <div className="kp-note">
        <div className="kp-paper">
          <dl>
            {ITEMS.map(([name, price], i) => (
              <div key={name} className="kp-line" style={{ '--i': i }}>
                <dt>{name}</dt>
                <dd>{price}</dd>
              </div>
            ))}
            <div className="kp-net">
              <dt>{ORDERS_OPEN ? 'Pra começar, você paga' : 'Hoje você paga'}</dt>
              <dd>R$&nbsp;0</dd>
            </div>
          </dl>
          <p className="kp-rule">
            Só paga mensalidade, de R$&nbsp;29,90, quem passa de R$&nbsp;1.000 em pedidos no mês.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Keep;
