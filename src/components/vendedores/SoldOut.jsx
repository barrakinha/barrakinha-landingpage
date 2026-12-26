import React, { useEffect, useRef, useState } from 'react';
import PhoneShell from '@/components/home/PhoneShell';
import { Hand } from '@/components/home/cena';

/*
  O cardápio no app da barraca, funcionando: cada "Acabou" tira o item
  do cardápio e cada "Voltou" devolve. As duas telas são capturas do
  app, uma com tudo disponível e outra com tudo esgotado; cada linha
  mostra o pedaço de uma ou de outra. `vd-count` traz os cinco
  subtítulos possíveis ("4 itens · 1 esgotado"), um embaixo do outro.
*/
const ITEMS = [
  { name: 'Espetinho de carne', y: 162 },
  { name: 'Espetinho de frango', y: 276 },
  { name: 'Coxinha', y: 390 },
  { name: 'Suco de maracujá', y: 504 },
];
/* a mão aponta pra coxinha, a do título */
const HINT = { rect: [286, 452, 93.4, 32], z: 40 };

const SoldOut = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [out, setOut] = useState([false, false, false, false]);
  const [last, setLast] = useState(null);
  const count = out.filter(Boolean).length;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const toggle = (i) => {
    setOut((list) => list.map((v, k) => (k === i ? !v : v)));
    setLast({ i, key: performance.now() });
  };

  return (
    <section ref={ref} className={`so ${seen ? 'is-seen' : ''}`} data-tone="night">
      <div className="so-copy">
        <h2>
          Acabou? <br />
          Um toque e sai do cardápio.
        </h2>
        <p>Fez mais, outro toque e volta. Fotos, itens e preços você também muda pelo celular.</p>
      </div>
      <div className="so-phone" data-idle={seen && last === null ? '' : undefined}>
        <PhoneShell
          lifted={
            <>
              {ITEMS.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  className={`so-row ${out[i] ? 'is-out' : ''} ${last?.i === i ? 'is-hit' : ''}`}
                  style={{ '--y': item.y }}
                  aria-pressed={out[i]}
                  aria-label={`${item.name}: ${out[i] ? 'esgotado, tocar pra voltar' : 'disponível, tocar quando acabar'}`}
                  onClick={() => toggle(i)}
                >
                  <span />
                  <span />
                </button>
              ))}
              {last === null ? <Hand hot={HINT} /> : null}
            </>
          }
        >
          <img src="/app/vd-menu0.webp" alt="" width="823" height="1828" loading="lazy" className="jr-order is-on" />
          <span aria-hidden="true" className="so-count" style={{ '--n': count }} />
        </PhoneShell>
      </div>
    </section>
  );
};

export default SoldOut;
