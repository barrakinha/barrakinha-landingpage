import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { DARK_MODE_ENABLED, ORDERS_OPEN } from './src/config.js';

/* No `npm run dev`, /vendedores (sem barra) cairia na home: o Vite só
   acha vendedores/index.html com a barra no fim. Em produção quem faz
   isso é o rewrite do vercel.json. */
const vendorRoute = {
  name: 'vendedores-route',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/vendedores' || req.url.startsWith('/vendedores?')) {
        req.url = req.url.replace('/vendedores', '/vendedores/index.html');
      } else if (req.url === '/barrakinha-x-ifood' || req.url.startsWith('/barrakinha-x-ifood?')) {
        req.url = req.url.replace('/barrakinha-x-ifood', '/barrakinha-x-ifood/index.html');
      } else if (
        req.url === '/evento' ||
        req.url.startsWith('/evento?') ||
        /^\/e\/[^/.]+(\?.*)?$/.test(req.url || '') ||
        /^\/e\/[^/.]+\/totem\/?(\?.*)?$/.test(req.url || '')
      ) {
        const qIndex = req.url.indexOf('?');
        req.url = '/evento/index.html' + (qIndex >= 0 ? req.url.slice(qIndex) : '');
      }
      next();
    });
  },
};

/* Modo escuro atrás de uma chave só (src/config.js). As páginas saem
   claras do jeito que estão escritas; com a chave ligada, este plugin
   devolve o que o escuro precisa em cada HTML: a classe que ativa a
   paleta escura do index.css, o color-scheme duplo e a cor da barra
   do navegador no escuro. */
const colorScheme = {
  name: 'color-scheme',
  transformIndexHtml(html) {
    if (!DARK_MODE_ENABLED) return html;
    return html
      .replace('<html lang="pt-BR">', '<html lang="pt-BR" class="theme-auto">')
      .replace(
        '<meta name="color-scheme" content="light" />',
        '<meta name="color-scheme" content="light dark" />',
      )
      .replace(
        '<meta name="theme-color" content="#EC5512" />',
        '<meta name="theme-color" content="#F85A35" media="(prefers-color-scheme: light)" />\n    <meta name="theme-color" content="#12100E" media="(prefers-color-scheme: dark)" />',
      );
  },
};

/* Pedidos ainda fechados (ORDERS_OPEN em src/config.js): as descrições
   que o buscador e o WhatsApp leem no HTML também não prometem pedido. Se
   o texto da home mudar e a troca não achar mais o trecho, o build para. */
const ordersSoon = {
  name: 'orders-soon',
  transformIndexHtml(html, { filename }) {
    if (ORDERS_OPEN) return html;
    const out = html
      .replaceAll('peça pelo app e retire o pedido pronto.', 'veja o cardápio e, em breve, peça pelo app.')
      .replaceAll('peça pelo app e retire pronto.', 'veja o cardápio e, em breve, peça pelo app.')
      .replaceAll('pra pedir, pagar no Pix e buscar.', 'pra ver o cardápio e ir buscar. Pedido pelo app, em breve.');
    if (out === html && filename === path.resolve(__dirname, 'index.html')) {
      throw new Error('orders-soon: o texto da home mudou, atualize as trocas em vite.config.js');
    }
    return out;
  },
};

export default defineConfig({
  plugins: [react(), vendorRoute, colorScheme, ordersSoon],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        privacidade: path.resolve(__dirname, 'privacidade.html'),
        vendedores: path.resolve(__dirname, 'vendedores/index.html'),
        'barrakinha-x-ifood': path.resolve(__dirname, 'barrakinha-x-ifood/index.html'),
        evento: path.resolve(__dirname, 'evento/index.html'),
      },
    },
  },
});
