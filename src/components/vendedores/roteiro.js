/*
  O roteiro de /vendedores: a mesma noite da home, do outro lado do
  balcão. A barraca abre, o pedido da Ana chega, o Pix cai, fica pronto
  e é entregue. Funciona como o da home (ver home/roteiro.js): `p` conta
  capítulos, posições em dp do app.
*/
export const CHAPTERS = [
  { id: 'topo' },
  {
    id: 'aberta',
    title: 'Abriu, apareceu.',
    text: 'Quem está por perto vê você no mapa. Mudou de ponto, o mapa muda junto. Fechou, some.',
  },
  {
    id: 'pedido',
    title: 'O pedido chega no celular.',
    text: 'Você vê o que a pessoa quer e quanto vai receber. Aceita com um toque.',
  },
  {
    id: 'pix',
    title: 'Só prepara depois do Pix.',
    text: 'O app avisa quando o pagamento cai. Sem maquininha e sem troco.',
  },
  {
    id: 'pronto',
    title: 'Ficou pronto? O app avisa.',
    text: 'O cliente recebe o aviso no celular e vem buscar.',
  },
  {
    id: 'entregue',
    title: 'Entregou, tá feito.',
    text: 'Você recebe o valor total do pedido.',
  },
];

export const LAST = CHAPTERS.length - 1;

const MAIN = [20, 832.3, 371.4, 58];

export const STEPS = [
  { chapter: 0, screen: 'closed', hot: { rect: [40, 230, 331.4, 58], z: 4, label: 'Abrir a barraca' } },
  { chapter: 1, screen: 'open', hot: { rect: [20, 110, 371.4, 214], z: 70, quiet: true, label: 'Avançar: chega um pedido' } },
  { chapter: 2, screen: 'new', hot: { rect: [20, 612, 371.4, 72], z: 60, label: 'Ver o pedido da Ana' } },
  { chapter: 2, afterMs: 1600, screen: 'ask', hot: { rect: [20, 784.3, 371.4, 58], z: 4, label: 'Aceitar pedido' } },
  { chapter: 3, screen: 'wait', hot: { rect: [20, 165.5, 371.4, 165], z: 74, quiet: true, label: 'Avançar: o Pix cai' } },
  { chapter: 3, afterMs: 1750, screen: 'paid', hot: { rect: MAIN, z: 4, label: 'Começar o preparo' } },
  { chapter: 4, screen: 'prep', hot: { rect: MAIN, z: 4, label: 'Marcar como pronto' } },
  { chapter: 4, afterMs: 1800, screen: 'ready', hot: { rect: MAIN, z: 4, label: 'Pedido entregue' } },
  { chapter: 5, screen: 'done' },
];

/* As telas da barraca trocam no lugar; as do pedido entram pela direita. */
export const HOME = ['closed', 'open', 'new'];
export const ORDER = ['ask', 'wait', 'paid', 'prep', 'ready', 'done'];
/* A altura do cartão das etapas muda com o recado que ele traz. */
export const CARD = { ask: 146.7, wait: 164.7, paid: 180.7, prep: 146.7, ready: 146.7, done: 146.7 };

/* O sol já se pôs: o céu vai da brasa à noite. */
export const SKY = [
  [0, '#7A2509'],
  [1, '#5C1D0B'],
  [3, '#3A1810'],
  [5, '#1F1611'],
];
export const SUN = [
  [0, '#C2410C'],
  [1, '#A83A0E'],
  [3, '#5C1D0B'],
];

/* Celular: x e y em % da tela. Barraca: x e y do meio da base. */
export const POSES = {
  wide: [
    { x: 0, y: 37, s: 1, rx: 6, ry: 0, rz: 0 },
    { x: 6.5, y: 3, s: 0.98, rx: 6, ry: 18, rz: -2 },
    { x: 6.5, y: 3, s: 1, rx: 6, ry: -14, rz: 1.5 },
    { x: 6.5, y: 3, s: 1, rx: 6, ry: 16, rz: -1.5 },
    { x: 6.5, y: 3, s: 1, rx: 6, ry: -14, rz: 1.5 },
    { x: 6.5, y: 3, s: 0.98, rx: 6, ry: 18, rz: -2 },
  ],
  tall: [
    { x: 0, y: 45, s: 1, rx: 5, ry: 0, rz: 0 },
    { x: 12, y: 15, s: 0.78, rx: 5, ry: -18, rz: 4 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: 12, rz: -1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: -12, rz: 1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: 12, rz: -1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: -12, rz: 1.5 },
  ],
};
export const STALL = {
  wide: [
    { x: 80, y: -6, s: 1 },
    { x: 81.5, y: -8, s: 1.02 },
    { x: 82, y: -8, s: 1 },
    { x: 82, y: -8, s: 1 },
    { x: 81.5, y: -8, s: 1.02 },
    { x: 81.5, y: -8, s: 1.02 },
  ],
  tall: [
    { x: 50, y: -6, s: 1 },
    { x: 40, y: -12, s: 0.82 },
    { x: 50, y: -8, s: 1.24 },
    { x: 50, y: -8, s: 1.24 },
    { x: 50, y: -8, s: 1.24 },
    { x: 50, y: -8, s: 1.24 },
  ],
};
