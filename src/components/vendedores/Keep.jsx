import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Hand } from '@/components/home/cena';
import { ORDERS_OPEN } from '@/config';

/*
  "Quanto custa pra você": a pessoa toca nas comidas, os pedidos do mês
  vão somando numa notinha e a última linha é a mensalidade. Os preços
  são de exemplo.

  A regra (dez/2026): grátis até R$ 1.000 em pedidos por mês; acima
  disso, R$ 29,90 de mensalidade. Mudou a regra, muda PLAN e o texto
  aqui, e a página do iFood (BarrakinhaXIfood.jsx e o HTML dela).
*/
const PLAN = { freeUpTo: 1000, price: 29.9 };
/* cada toque soma 10 unidades: a conta é de um mês, não de um pedido */
const BATCH = 10;
const MOST = 200;
const FOODS = [
  { id: 'espetinho', name: 'Espetinho', price: 9 },
  { id: 'coxinha', name: 'Coxinha', price: 7 },
  { id: 'pastel', name: 'Pastel', price: 10 },
  { id: 'milho', name: 'Milho', price: 8 },
  { id: 'acai', name: 'Açaí', price: 15 },
];
/* em dp, na escala de `.kp-food` (100 de lado) */
const HINT = { rect: [30, 30, 40, 40], z: 0 };

const brl = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });

const Keep = () => {
  const ref = useRef(null);
  const still = useReducedMotion();
  const [seen, setSeen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [cart, setCart] = useState({ espetinho: 40 });
  const total = FOODS.reduce((sum, food) => sum + food.price * (cart[food.id] || 0), 0);
  const paid = total > PLAN.freeUpTo;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const change = (id, by) => {
    setTouched(true);
    setCart((now) => ({ ...now, [id]: Math.min(MOST, Math.max(0, (now[id] || 0) + by * BATCH)) }));
  };
  const add = (id, event) => {
    change(id, 1);
    if (still) return;
    event.currentTarget.querySelector('img').animate(
      [{ transform: 'none' }, { transform: 'translateY(8%) scale(1.08, .86)', offset: 0.2 }, { transform: 'translateY(-26%) scale(.96, 1.06) rotate(-8deg)', offset: 0.5 }, { transform: 'none' }],
      { duration: 480, easing: 'cubic-bezier(.3,.6,.4,1)' },
    );
  };

  return (
    <section ref={ref} id="taxa" className={`kp ${seen ? 'is-seen' : ''}`} data-tone="mustard">
      <div className="kp-main">
        <h2>Quanto custa pra você?</h2>
        <div className="kp-foods" data-idle={seen && !touched ? '' : undefined}>
          {FOODS.map((food, i) => (
            <button key={food.id} type="button" className="kp-food" onClick={(event) => add(food.id, event)} aria-label={`Somar ${BATCH} de ${food.name}, ${brl(food.price)} cada`}>
              <span className="kp-pic">
                <img src={`/app/f-${food.id}.webp`} alt="" loading="lazy" style={{ '--i': i }} />
                {i === 1 && !touched ? <Hand hot={HINT} /> : null}
              </span>
              <b>{food.name}</b>
              <span>{brl(food.price)}</span>
            </button>
          ))}
        </div>
        <p className="kp-rule">
          {ORDERS_OPEN
            ? 'Criar a conta é grátis, e continua grátis'
            : 'Criar a conta é grátis, e hoje você não paga nada. Quando os pedidos pelo app abrirem, continua grátis'}{' '}
          até R$&nbsp;1.000 em pedidos por mês. Passou disso, a mensalidade é
          de R$&nbsp;29,90.
        </p>
      </div>

      <div className="kp-note">
        <div className="kp-paper">
          <ul>
            <AnimatePresence initial={false}>
              {FOODS.filter((food) => cart[food.id]).map((food) => (
                <motion.li
                  key={food.id}
                  initial={still ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={still ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div>
                    <button type="button" onClick={() => change(food.id, -1)} aria-label={`Tirar ${BATCH} de ${food.name}`} />
                    <span>{cart[food.id]}× {food.name}</span>
                    <span>{brl(food.price * cart[food.id])}</span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <dl aria-live="polite">
            <div>
              <dt>Pedidos no mês</dt>
              <dd>{brl(total)}</dd>
            </div>
            <div className="kp-net">
              <dt>Mensalidade</dt>
              <dd key={String(paid)}>{paid ? brl(PLAN.price) : 'Grátis'}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Keep;
