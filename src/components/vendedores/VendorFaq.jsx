import React from 'react';
import { ORDERS_OPEN } from '@/config';
import { Plus } from 'lucide-react';

const questions = [
  ['Quanto custa usar a Barrakinha?',
    'Criar a conta, aparecer no mapa e divulgar o cardápio é grátis. A mensalidade de R$ 29,90 só se aplica se as vendas pelo app passarem de R$ 1.000 no mês. Vendas fora do app não entram nessa conta.'],
  ['Preciso de CNPJ para me cadastrar?',
    'Não. Você pode cadastrar sua barraca com CPF ou CNPJ. Use o documento que também é sua chave Pix.'],
  ['E se eu vender em um lugar diferente a cada dia?',
    'Quando abrir a barraca no app, confira o ponto no mapa. É ali que os clientes vão encontrar você. Quando fechar, a barraca sai do mapa.'],
  ORDERS_OPEN ? ['Como recebo pelos pedidos do app?',
    'O repasse é feito por Pix para a chave vinculada ao CPF ou CNPJ que você informou no cadastro.'] : ['O que aparece no meu cardápio?',
    'Quem abre o cardápio vê seus produtos, preços e fotos. Se um item acabar, marque como esgotado e volte a disponibilizá-lo quando quiser.'],
  ['Posso compartilhar o cardápio pelo WhatsApp?',
    'Sim. Copie o link da sua barraca e envie na conversa ou publique no status. Quem abrir o link pode ver seu cardápio no app.'],
];

export default function VendorFaq() {
  return (
    <section className="vendor-faq" data-tone="night" aria-labelledby="faq-title">
      <h2 id="faq-title">Dúvidas frequentes</h2>
      <div>
        {questions.map(([question, answer]) => (
          <details key={question} name="vendor-faq">
            <summary>{question}<Plus aria-hidden="true" size={23} /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
