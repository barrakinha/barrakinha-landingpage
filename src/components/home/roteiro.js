/*
  O roteiro da home: um pedido do começo ao fim, do fim de tarde à noite.

  Tudo aqui é medido em "capítulos" (`p`): 0 é o topo da página, 1 o
  primeiro capítulo, e assim por diante. A rolagem só diz em que `p` a
  pessoa está; quem desenha a cena a partir disso é o Journey.jsx.
  `order` marca os capítulos que dependem de pedir pelo app (selo "Em
  breve" enquanto os pedidos não abrem, ver Soon.jsx).

  As posições dentro do celular estão em dp do app (tela de
  411,43 x 914,29), as mesmas das capturas de public/app.
*/
export const DP = { w: 411.43, h: 914.29 };

export const CHAPTERS = [
  { id: 'topo' },
  {
    id: 'mapa',
    title: 'Veja quem está aberto agora.',
    text: 'Cada pino é uma barraca vendendo neste momento, perto de você.',
    side: 'left',
  },
  {
    id: 'cardapio',
    title: 'Olhe o cardápio antes de sair de casa.',
    text: 'O que tem, quanto custa e a que distância está.',
    side: 'right',
  },
  {
    id: 'pedido',
    order: true,
    title: 'Peça antes de chegar.',
    text: 'A barraca recebe o pedido na hora, e você não pega fila.',
    side: 'left',
  },
  {
    id: 'pix',
    order: true,
    title: 'Só paga depois que a barraca aceita.',
    text: 'É por Pix, pelo app. Ninguém precisa de troco.',
    side: 'right',
  },
  {
    id: 'pronto',
    order: true,
    title: 'O app avisa quando fica pronto.',
    text: 'Enquanto isso, você acompanha cada etapa.',
    side: 'left',
  },
  {
    id: 'retirar',
    order: true,
    title: 'Aí é só buscar.',
    text: 'Quentinho, na barraca, do jeito que você pediu.',
    side: 'left',
  },
];

export const LAST = CHAPTERS.length - 1;

/*
  Os passos do app. Cada um começa num ponto da rolagem (`at`) e diz o
  que está na tela. `hot` é o botão que a pessoa pode tocar pra ir ao
  passo seguinte: tocar leva a rolagem até `to`, então dedo e rolagem
  contam a mesma história.
*/
const LIFTS = {
  card: { box: [16.25, 622.25, 378.75, 159.5], dy: -14, z: 80, s: 1.1 },
  item: { box: [20, 388, 371.4, 124], dy: 0, z: 74, s: 1.1 },
  bar: { box: [0, 746.3, 411.43, 76], dy: -4, z: 56, s: 1.08 },
  qr: { box: [84, 421, 244, 244], dy: 0, z: 90, s: 1.24 },
  stepper: { box: [20, 165.5, 371.4, 146.5], dy: 0, z: 74, s: 1.13 },
};
/* Leva a área de toque junto com a peça que saltou do vidro (as mesmas
   medidas de `.jr-lift` em home.css). */
const on = (name, [x, y, w, h]) => {
  const { box, dy, z, s } = LIFTS[name];
  const cx = box[0] + box[2] / 2;
  const cy = box[1] + box[3] / 2;
  return { rect: [cx + (x - cx) * s, cy + (y - cy) * s + dy, w * s, h * s], z: z + 3 };
};
const STEPPER = on('stepper', LIFTS.stepper.box);
const QRCODE = on('qr', LIFTS.qr.box);

/* `quiet`: dá pra tocar, mas não pisca. São esperas, não botões. */
export const STEPS = [
  { at: 0, screen: 'map', hot: { rect: [237, 319, 62, 62], z: 4, label: 'Abrir a barraca Espetinho da Praça', to: 1.78 } },
  { at: 1.56, screen: 'map', card: 1, hot: { ...on('card', [32, 714.3, 147.9, 52]), label: 'Ver cardápio', to: 2.12 } },
  { at: 1.93, screen: 'vendor', qty: 0, hot: { ...on('item', [349.4, 470, 36, 36]), label: 'Adicionar um espetinho de carne', to: 2.29 } },
  { at: 2.22, screen: 'vendor', qty: 1, hot: { ...on('item', [238.4, 457, 38, 38]), label: 'Adicionar mais um espetinho', to: 2.41 } },
  { at: 2.38, screen: 'vendor', qty: 2, hot: { ...on('bar', [16, 754.3, 379.4, 60]), label: 'Ver sacola', to: 3 } },
  { at: 2.7, screen: 'cart', hot: { rect: [20, 720.3, 371.4, 58], z: 4, label: 'Fazer pedido', to: 3.34 } },
  { at: 3.24, screen: 'order', order: 'wait', hot: { ...STEPPER, quiet: true, label: 'Avançar: a barraca aceita o pedido', to: 3.95 } },
  { at: 3.55, screen: 'order', order: 'pay', qr: 1, hot: { ...QRCODE, label: 'Pagar com Pix', to: 4.3 } },
  { at: 4.12, screen: 'order', order: 'pay', qr: 2, hot: { ...QRCODE, quiet: true, label: 'Avançar: pagamento confirmado', to: 4.72 } },
  { at: 4.45, screen: 'order', order: 'paid', hot: { ...STEPPER, quiet: true, label: 'Avançar: preparo', to: 4.82 } },
  { at: 4.7, screen: 'order', order: 'prep', hot: { ...STEPPER, quiet: true, label: 'Avançar: pedido pronto', to: 5.1 } },
  { at: 5.03, screen: 'order', order: 'ready', hot: { ...STEPPER, quiet: true, label: 'Buscar o pedido', to: 6 } },
];

export const SCREENS = ['map', 'vendor', 'cart', 'order'];
export const ORDERS = ['wait', 'pay', 'paid', 'prep', 'ready'];

/* Pinos do mapa: centro do "você está aqui" mais o deslocamento. */
const ORIGIN = [205.7, 454];
export const PINS = [
  { id: 'espeto', x: 62, y: -78 },
  { id: 'pastel', x: -104, y: -168 },
  { id: 'acai', x: 111, y: -225 },
  { id: 'milho', x: -128, y: 22 },
  { id: 'tapioca', x: 134, y: 58 },
].map((pin) => ({ ...pin, left: ORIGIN[0] + pin.x - 31, top: ORIGIN[1] + pin.y - 60 }));

/* As lâmpadas do varal da barraca, em % da imagem. */
export const BULBS = [
  [17.03, 29.07], [25.68, 32.25], [34.33, 34.58], [42.99, 36.06],
  [51.64, 36.69], [60.29, 36.46], [68.95, 35.39],
];

/*
  A luz do dia. A página começa às cinco da tarde e termina de noite:
  o céu escurece, o sol desce atrás das casas e as janelas acendem.
  `ink` é a cor do texto em cima daquele céu.
*/
export const SKY = [
  [0, '#FFC23D'],
  [1, '#FFC23D'],
  [2, '#FFA62B'],
  [3, '#CB3F0A'],
  [4, '#8E2B0C'],
  [5, '#431A10'],
  [6, '#1F1611'],
];
export const SUN = [
  [0, '#FFD877'],
  [1, '#FFD877'],
  [2, '#FFC64F'],
  [3, '#F4702A'],
  [4, '#E0531A'],
  [5, '#B03C0C'],
];
export const DARK_FROM = 2.52;

/*
  Onde a câmera deixa o celular em cada capítulo.
  x e y em % da tela, s é a escala, rx/ry/rz os giros em graus.
*/
export const POSES = {
  wide: [
    { x: 0, y: 37, s: 1, rx: 6, ry: 0, rz: 0 },
    { x: 19, y: 2, s: 1, rx: 46, ry: 0, rz: -22 },
    { x: -20, y: 3.5, s: 1, rx: 6, ry: 20, rz: -2 },
    { x: 20, y: 3.5, s: 1, rx: 6, ry: -20, rz: 2 },
    { x: -20, y: 3.5, s: 1, rx: 6, ry: 20, rz: -2 },
    { x: 20, y: 3.5, s: 1, rx: 6, ry: -20, rz: 2 },
    { x: 38, y: 12, s: 0.58, rx: 6, ry: -24, rz: 4 },
  ],
  tall: [
    { x: 0, y: 39, s: 0.96, rx: 5, ry: 0, rz: 0 },
    { x: 0, y: 11, s: 0.85, rx: 44, ry: 0, rz: -18 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: 12, rz: -1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: -12, rz: 1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: 12, rz: -1.5 },
    { x: 0, y: 13.5, s: 1, rx: 5, ry: -12, rz: 1.5 },
    { x: 28, y: 14, s: 0.5, rx: 5, ry: -18, rz: 4 },
  ],
};

/* QR do Pix de exemplo, uma fileira por linha (o mesmo da captura). */
export const QR = ['1fc166b67f', '105a0a8e41', '1750df915d', '175e524b5d', '174194215d', '104a25d141', '1fd555557f', '1e70b400', '105405d1ce', '78541c9d6', '1df8457363', 'a2030a001', 'b644f9365', '1b8b892b29', '1e74fa9fba', '9a71e2f2c', 'cc772a486', '118cd517e', '1766a1ede9', '70f57fd', 'fa2398d8', 'c21c5b697', '779054379', '1d0cf084fb', 'fdf5e9ed3', '1c02908cc0', '11cf057f63', '11b1e1e517', '165cd4fff0', '1c492911', '1fc0a1e150', '104b4f6b10', '174b32a7f6', '1748dc14cb', '17483a8a8d', '104a8f549d', '1fd8b8f0ad'];
export const QR_SIZE = 37;
