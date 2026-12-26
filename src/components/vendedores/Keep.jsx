import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Hand } from '@/components/home/cena';

/*
  "Quanto fica pra você": a pessoa toca nas comidas, o pedido vai
  saindo numa notinha e a última linha é o que fica pra barraca. Os
  preços são de exemplo; começa com o pedido da cena de cima.

  A regra (dez/2026): 5% do pedido pago, nunca menos de R$ 1,25 nem mais
  de R$ 3, com o Pix dentro. Sem mensalidade, e quem compra não paga
  nada a mais. Mudou a regra, muda FEE aqui, o texto do VendorCall na
  home e a página do iFood (BarrakinhaXIfood.jsx e o HTML dela).
*/
const FEE = { rate: 0.05, min: 1.25, max: 3 };
const MOST = 9;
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
const feeFor = (total) => (total ? Math.min(FEE.max, Math.max(FEE.min, Math.round(total * FEE.rate * 100) / 100)) : 0);

const Keep = () => {
  const ref = useRef(null);
  const still = useReducedMotion();
  const [seen, setSeen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [cart, setCart] = useState({ espetinho: 2 });
  const total = FOODS.reduce((sum, food) => sum + food.price * (cart[food.id] || 0), 0);
  const fee = feeFor(total);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const change = (id, by) => {
    setTouched(true);
    setCart((now) => ({ ...now, [id]: Math.min(MOST, Math.max(0, (now[id] || 0) + by)) }));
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
        <h2>Quanto fica pra você?</h2>
        <div className="kp-foods" data-idle={seen && !touched ? '' : undefined}>
          {FOODS.map((food, i) => (
            <button key={food.id} type="button" className="kp-food" onClick={(event) => add(food.id, event)} aria-label={`Somar ${food.name}, ${brl(food.price)}`}>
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
          Sem mensalidade. A taxa é de 5% por pedido pago, com mínimo de R$&nbsp;1,25 e máximo de
          R$&nbsp;3. O Pix já está incluso, e quem compra não paga nada a mais.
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
                    <button type="button" onClick={() => change(food.id, -1)} aria-label={`Tirar um ${food.name}`} />
                    <span>{cart[food.id]}× {food.name}</span>
                    <span>{brl(food.price * cart[food.id])}</span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <dl aria-live="polite">
            <div>
              <dt>Total do pedido</dt>
              <dd>{brl(total)}</dd>
            </div>
            <div>
              <dt>Taxa da Barrakinha</dt>
              <dd>{fee ? `−${brl(fee)}` : brl(0)}</dd>
            </div>
            <div className="kp-net">
              <dt>Fica pra você</dt>
              <dd key={total}>{brl(total - fee)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Keep;
