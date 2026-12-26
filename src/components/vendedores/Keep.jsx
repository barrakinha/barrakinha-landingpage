import React, { useState } from 'react';

/*
  "Quanto fica pra você": a pessoa arrasta o valor do pedido e vê a
  parte dela crescer. A barra está em escala: o pedaço laranja é a taxa.

  A regra (dez/2026): 5% do pedido pago, nunca menos de R$ 1,25 nem mais
  de R$ 3, com o Pix dentro. Sem mensalidade, e quem compra não paga
  nada a mais. Mudou a regra, muda FEE aqui, o texto do VendorCall na
  home e a página do iFood (BarrakinhaXIfood.jsx e o HTML dela).
*/
const FEE = { rate: 0.05, min: 1.25, max: 3 };
/* a barra começa no zero, pra ficar em escala, mas o pedido não */
const MIN = 5;
const MAX = 100;

const brl = (value) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
const feeFor = (total) => Math.min(FEE.max, Math.max(FEE.min, Math.round(total * FEE.rate * 100) / 100));

const Keep = () => {
  const [total, setTotal] = useState(18);
  const fee = feeFor(total);
  const raw = total * FEE.rate;
  const limit = raw < FEE.min ? ', a mínima' : raw > FEE.max ? ', a máxima' : '';

  return (
    <section id="taxa" className="kp" data-tone="mustard">
      <h2>Quanto fica pra você</h2>
      <output htmlFor="valor-pedido" className="kp-net">{brl(total - fee)}</output>
      <div className="kp-bar" style={{ '--at': total / MAX, '--fee': fee / total }}>
        <span className="kp-fill"><i /></span>
        <input
          id="valor-pedido"
          type="range"
          min={0}
          max={MAX}
          step={1}
          value={total}
          onChange={(event) => setTotal(Math.max(MIN, Number(event.target.value)))}
          aria-label="Valor do pedido"
          aria-valuetext={`Pedido de ${brl(total)}, ficam ${brl(total - fee)}`}
        />
        <span aria-hidden="true" className="kp-knob" />
      </div>
      <div className="kp-foot">
        <p className="kp-sum">
          <span>Pedido de <b>{brl(total)}</b></span>
          <span>Taxa de <b>{brl(fee)}</b>{limit}</span>
        </p>
        <p>
          Sem mensalidade. A taxa é de 5% por pedido pago, com mínimo de R$&nbsp;1,25 e máximo de
          R$&nbsp;3. O Pix já está incluso, e quem compra não paga nada a mais.
        </p>
      </div>
    </section>
  );
};

export default Keep;
