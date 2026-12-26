import React, { useEffect, useRef, useState } from 'react';

/*
  "Hoje é dia de quê?": o letreiro de comidas. A palavra acesa traz a
  comida dela; sozinho ele vai passando, com o mouse (ou o toque) a
  pessoa escolhe. São exemplos do que se vende em barraca, não um
  cardápio: por isso nada de preço nem de nome de barraca.
*/
const ITEMS = [
  { id: 'espetinho', name: 'Espetinho', turn: 14 },
  { id: 'pastel', name: 'Pastel', turn: -8 },
  { id: 'acai', name: 'Açaí', turn: 6 },
  { id: 'milho', name: 'Milho', turn: -14 },
  { id: 'coxinha', name: 'Coxinha', turn: 8 },
];

const Cravings = () => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setActive((i) => (i + 1) % ITEMS.length), 1900);
    return () => clearInterval(timer);
  }, [seen, held]);

  return (
    <section ref={ref} className={`cv ${seen ? 'is-seen' : ''}`} data-tone="night">
      <h2>Hoje é dia de quê?</h2>
      <div className="cv-body">
        <ul onPointerLeave={(e) => e.pointerType === 'mouse' && setHeld(false)}>
          {ITEMS.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={i === active}
                className={i === active ? 'is-on' : ''}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  setHeld(true);
                  setActive(i);
                }}
                onFocus={() => setActive(i)}
                onClick={() => {
                  setHeld(true);
                  setActive(i);
                }}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="cv-plate">
          {ITEMS.map((item, i) => (
            <img key={item.id} src={`/app/f-${item.id}.webp`} alt="" loading="lazy" className={i === active ? 'is-on' : ''} style={{ '--turn': `${item.turn}deg` }} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Cravings;
