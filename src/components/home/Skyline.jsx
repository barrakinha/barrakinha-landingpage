import React from 'react';

/*
  O horizonte do bairro: casas baixas, caixas-d'água, antenas, postes e
  uma igreja, em duas fileiras chapadas. A cor vem do céu (o Journey
  escurece o tom do momento) e as janelas acendem uma a uma quando
  anoitece.

  O desenho sai de um sorteio com semente fixa: é sempre o mesmo, no
  servidor e no navegador.
*/
const W = 2400;
const H = 300;

const random = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const n = (v) => Math.round(v * 10) / 10;

const build = (seed, low, high, detail) => {
  const r = random(seed);
  let d = '';
  const windows = [];
  const poles = [];
  let x = -20;
  while (x < W + 20) {
    const w = 62 + r() * 86;
    const h = low + r() * (high - low);
    const top = H - h;
    const kind = r();
    if (kind < 0.42) {
      // telhado de duas águas
      const roof = 18 + r() * 16;
      d += `M${n(x)} ${H}V${n(top)}L${n(x - 6)} ${n(top)}L${n(x + w / 2)} ${n(top - roof)}L${n(x + w + 6)} ${n(top)}H${n(x + w)}V${H}Z`;
    } else {
      // laje com muretinha
      d += `M${n(x)} ${H}V${n(top - 6)}H${n(x + 4)}V${n(top)}H${n(x + w - 4)}V${n(top - 6)}H${n(x + w)}V${H}Z`;
      if (detail && kind > 0.72) {
        // caixa-d'água no alto da laje
        const cx = x + w * (0.3 + r() * 0.4);
        d += `M${n(cx - 13)} ${n(top + 1)}V${n(top - 12)}H${n(cx - 15)}L${n(cx - 12)} ${n(top - 34)}H${n(cx + 12)}L${n(cx + 15)} ${n(top - 12)}H${n(cx + 13)}V${n(top + 1)}Z`;
      } else if (detail && kind > 0.56) {
        const cx = x + w * 0.7;
        d += `M${n(cx - 1)} ${n(top + 1)}V${n(top - 38)}H${n(cx + 1)}V${n(top + 1)}ZM${n(cx - 11)} ${n(top - 34)}H${n(cx + 11)}V${n(top - 32)}H${n(cx - 11)}ZM${n(cx - 7)} ${n(top - 27)}H${n(cx + 7)}V${n(top - 25)}H${n(cx - 7)}Z`;
      }
    }
    const cols = Math.floor((w - 18) / 24);
    for (let row = 0; row < 3; row += 1) {
      for (let c = 0; c < cols; c += 1) {
        const y = top + 20 + row * 34;
        if (y < H - 24 && r() < 0.46) windows.push([n(x + 12 + c * 24), n(y), Math.round(r() * 2600)]);
      }
    }
    x += w + (r() < 0.25 ? 10 + r() * 22 : 2);
  }
  if (detail) for (let i = 0; i < 6; i += 1) poles.push(180 + i * 410 + r() * 60);
  return { d, windows, poles };
};

const far = build(7, 74, 150, false);
const near = build(21, 44, 104, true);
// a igrejinha, na fileira de trás
far.d += 'M1610 300V118H1604L1636 62L1634 62V48H1629V44H1634V36H1638V44H1643V48H1638V62L1668 118H1662V150L1722 178H1716V300Z';

const Windows = ({ list }) => (
  <g className="jr-windows">
    {list.map(([x, y, delay]) => (
      <rect key={`${x}-${y}`} x={x} y={y} width="10" height="13" style={{ transitionDelay: `${delay}ms` }} />
    ))}
  </g>
);

const Skyline = () => (
  <>
    <svg className="jr-sky jr-sky-far" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={far.d} fill="var(--far)" />
      <Windows list={far.windows} />
    </svg>
    <svg className="jr-sky jr-sky-near" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {near.poles.slice(1).map((x, i) => {
        const a = near.poles[i];
        return <path key={x} d={`M${n(a)} 132Q${n((a + x) / 2)} 176 ${n(x)} 132`} fill="none" stroke="var(--near)" strokeWidth="2" />;
      })}
      {near.poles.map((x) => (
        <path key={x} d={`M${n(x - 3)} 300V118H${n(x + 3)}V300ZM${n(x - 17)} 130H${n(x + 17)}V134H${n(x - 17)}Z`} fill="var(--near)" />
      ))}
      <path d={near.d} fill="var(--near)" />
      <Windows list={near.windows} />
    </svg>
  </>
);

export default React.memo(Skyline);
