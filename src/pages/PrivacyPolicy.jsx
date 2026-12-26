import React from 'react';
import Footer from '@/components/Footer';
import MorphLogo from '@/components/fluid/MorphLogo';

/*
  Página de política de privacidade.

  Fora da rolagem de uma seção só: aqui o conteúdo é documento, não
  pitch, então a régua de 52ch do resto do site (`max-w-prose`) fica
  estreita demais — o texto vira uma coluna alta e cansativa. A medida
  usada aqui é mais larga (~68ch, `max-w-2xl`), só para prosa longa.

  Sem `screen-section`/scroll-snap: essa classe existe pra dar às seções
  do site o tamanho da tela e um lugar pro encaixe de rolagem parar; um
  documento longo deve poder rolar livre.

  Cabeçalho próprio, não o `Header` do site: os links de navegação dele
  apontam para âncoras que não existem nesta página.

  IMPORTANTE — antes de publicar:
  Pedir revisão de um advogado. Este texto foi redigido com base no
  que o produto faz hoje (cadastro por nome/e-mail/telefone, login por
  código, localização, pedidos, Pix via AbacatePay, push via Expo,
  lista de espera via Sheet Monkey/Google Sheets) — não é
  aconselhamento jurídico.
*/

const LEGAL_ENTITY_PLACEHOLDER = 'MATEUS T SARTORIO, CNPJ 68.383.640/0001-61';
const CONTACT_EMAIL = 'contato@barrakinha.com';
const LAST_UPDATED = '26 de dezembro de 2026';

const sections = [
  {
    id: 'quem-somos',
    title: 'Quem somos e a quem esta política se aplica',
    body: (
      <>
        <p>
          Esta política explica como a Barrakinha coleta, usa, guarda e
          protege dados pessoais em três lugares: este site, o app do
          cliente e o app do vendedor (juntos, "os serviços"). A
          Barrakinha é operada por {LEGAL_ENTITY_PLACEHOLDER}.
        </p>
        <p>
          Ao usar os serviços, você concorda com o que está descrito
          aqui, nos termos da Lei Geral de Proteção de Dados (Lei nº
          13.709/2018 — LGPD).
        </p>
      </>
    ),
  },
  {
    id: 'dados-que-coletamos',
    title: 'Quais dados coletamos',
    body: (
      <>
        <p>
          <strong className="text-ink-900">Aviso do iPhone, neste site.</strong>{' '}
          Só o e-mail que você digita no formulário "Me avisar" (pra quem quer saber quando o app chegar no iPhone). Ele é
          enviado a uma planilha através do Sheet Monkey, que grava os
          dados no Google Sheets — os dois são processadores nossos, não
          têm outro uso para o seu e-mail.
        </p>
        <p>
          <strong className="text-ink-900">Visitas a este site.</strong>{' '}
          Páginas abertas, botões tocados, de onde você veio (o link ou a
          campanha, como um QR code) e o tipo de aparelho e navegador.
          Serve pra contar visitas, sem dizer quem você é. Fica com o
          PostHog e a Vercel Analytics.
        </p>
        <p>
          <strong className="text-ink-900">Cadastro no app.</strong> Nome,
          e-mail e telefone, para criar sua conta. O login é por código
          enviado por SMS ao seu telefone — não guardamos senha.
        </p>
        <p>
          <strong className="text-ink-900">Localização.</strong> Com sua
          permissão, usamos a localização do aparelho: pra mostrar a você
          as barracas abertas perto de você (cliente), ou pra saber onde
          fica a sua barraca enquanto está vendendo (vendedor) — é o app
          que capta essa localização automaticamente, você não marca a
          posição na mão.
        </p>
        <p>
          <strong className="text-ink-900">Pedidos.</strong> Itens, valores
          e horários de cada pedido feito pelo app.
        </p>
        <p>
          <strong className="text-ink-900">Pagamento.</strong> O pagamento é
          por Pix, processado pela AbacatePay. Para vendedores, enviamos a
          ela o nome e o CPF ou CNPJ, pra criar a conta que recebe o valor
          das vendas.
        </p>
        <p>
          <strong className="text-ink-900">Notificações.</strong> Um token
          de identificação do aparelho (via Expo Push Service), usado só
          para avisar sobre pedido novo, aceite e mudança de status.
        </p>
        <p>
          <strong className="text-ink-900">Dados técnicos.</strong>{' '}
          Informações básicas de acesso — tipo de aparelho, sistema
          operacional — coletadas automaticamente para o app funcionar e
          para segurança.
        </p>
      </>
    ),
  },
  {
    id: 'para-que-usamos',
    title: 'Para que usamos esses dados',
    body: (
      <ul className="mt-1 list-disc space-y-2 pl-5 marker:text-sand-300">
        <li>Criar e manter sua conta, e autenticar seu login.</li>
        <li>
          Mostrar as barracas abertas perto de você e permitir montar e
          enviar um pedido.
        </li>
        <li>Processar pagamentos e o repasse a vendedores.</li>
        <li>Avisar sobre o andamento de um pedido.</li>
        <li>
          Avisar quem deixou o e-mail quando o app chegar no iPhone.
        </li>
        <li>Saber quantas pessoas visitam o site e por onde chegam.</li>
        <li>Corrigir problemas e melhorar os serviços.</li>
        <li>Cumprir obrigações legais, fiscais e regulatórias.</li>
      </ul>
    ),
  },
  {
    id: 'com-quem-compartilhamos',
    title: 'Com quem compartilhamos',
    body: (
      <>
        <p>Compartilhamos dados só com quem precisa deles para o serviço funcionar:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-sand-300">
          <li>
            <strong className="text-ink-900">AbacatePay</strong> — processamento
            de pagamento e repasse a vendedores.
          </li>
          <li>
            <strong className="text-ink-900">Expo</strong> — envio das
            notificações push.
          </li>
          <li>
            <strong className="text-ink-900">Sheet Monkey e Google Sheets</strong>{' '}
            — recebimento e guarda dos e-mails do aviso do iPhone deste site.
          </li>
          <li>
            <strong className="text-ink-900">PostHog e Vercel</strong> —
            contagem das visitas a este site.
          </li>
          <li>
            <strong className="text-ink-900">Autoridades</strong> — quando
            exigido por lei, ordem judicial ou para proteger direitos da
            Barrakinha, de vendedores ou de outros usuários.
          </li>
        </ul>
        <p className="mt-4">
          Não vendemos dados pessoais, nem compartilhamos com terceiros
          para fins de publicidade.
        </p>
      </>
    ),
  },
  {
    id: 'transferencia-internacional',
    title: 'Transferência internacional',
    body: (
      <p>
        Alguns desses fornecedores processam dados fora do Brasil (Expo,
        PostHog e Vercel têm infraestrutura nos Estados Unidos, por
        exemplo). Nesses casos, exigimos que a transferência siga um dos mecanismos
        previstos no art. 33 da LGPD — como cláusulas contratuais
        padrão ou a adesão do fornecedor a um nível de proteção
        equivalente.
      </p>
    ),
  },
  {
    id: 'retencao',
    title: 'Por quanto tempo guardamos',
    body: (
      <p>
        Dados de conta ficam guardados enquanto ela estiver ativa. Dados de
        pedido e pagamento são mantidos pelo prazo exigido pela legislação
        fiscal e cível aplicável, mesmo após o encerramento da conta. O
        e-mail do aviso do iPhone fica guardado até o app chegar na App
        Store ou até você pedir a remoção, o que vier primeiro. Depois desses
        prazos, os dados são apagados ou anonimizados.
      </p>
    ),
  },
  {
    id: 'seguranca',
    title: 'Como protegemos seus dados',
    body: (
      <p>
        Usamos práticas de mercado para proteger os dados que tratamos:
        conexão criptografada (HTTPS/TLS) entre o app e nossos servidores,
        acesso restrito à equipe que precisa dele para o trabalho, e login
        sem senha — o código por SMS reduz o risco de uma senha
        vazada em outro serviço abrir sua conta aqui. Nenhum sistema é
        infalível; se algo comprometer seus dados de um jeito que gere
        risco relevante, avisamos você e a Autoridade Nacional de Proteção
        de Dados (ANPD), como manda a LGPD.
      </p>
    ),
  },
  {
    id: 'seus-direitos',
    title: 'Seus direitos',
    body: (
      <>
        <p>Pela LGPD (art. 18), você pode pedir a qualquer momento:</p>
        <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-sand-300">
          <li>Confirmação de que tratamos seus dados, e acesso a eles.</li>
          <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
          <li>
            Anonimização, bloqueio ou eliminação de dados desnecessários ou
            tratados fora da lei.
          </li>
          <li>Portabilidade dos seus dados a outro fornecedor.</li>
          <li>Eliminação dos dados tratados com base no seu consentimento.</li>
          <li>Informação sobre com quem compartilhamos seus dados.</li>
          <li>Revogação do consentimento, a qualquer momento.</li>
        </ul>
        <p className="mt-4">
          Para exercer qualquer um desses direitos, escreva para{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-ink-900 underline decoration-paper-200 underline-offset-2 transition-colors hover:decoration-ink-900"
          >
            {CONTACT_EMAIL}
          </a>
          . Respondemos em até 15 dias.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies neste site',
    body: (
      <p>
        Este site não usa cookies de rastreamento ou de publicidade. As
        ferramentas que contam as visitas (PostHog e Vercel Analytics)
        funcionam sem gravar cookies no seu aparelho. Se isso mudar, esta
        seção é atualizada antes.
      </p>
    ),
  },
  {
    id: 'criancas-adolescentes',
    title: 'Crianças e adolescentes',
    body: (
      <p>
        Os serviços não são direcionados a menores de 18 anos. Se
        identificarmos que coletamos dados de uma criança ou adolescente
        sem o consentimento específico e em destaque de um responsável
        legal, esses dados são eliminados.
      </p>
    ),
  },
  {
    id: 'alteracoes',
    title: 'Alterações nesta política',
    body: (
      <p>
        Podemos atualizar esta política para refletir mudanças nos
        serviços ou na lei. A data no topo da página sempre mostra a
        versão mais recente; mudanças relevantes são avisadas por e-mail
        ou por aviso dentro do app.
      </p>
    ),
  },
  {
    id: 'contato',
    title: 'Encarregado e contato',
    body: (
      <p>
        Dúvidas, pedidos ou reclamações sobre o tratamento dos seus dados
        podem ser enviados para{' '}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="text-ink-900 underline decoration-paper-200 underline-offset-2 transition-colors hover:decoration-ink-900"
        >
          {CONTACT_EMAIL}
        </a>
        , endereçados ao encarregado de proteção de dados (DPO) da
        Barrakinha.
      </p>
    ),
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-paper">
      {/* O mesmo header laranja do site (selo e nome em branco sobre o
          #F85A35), mas sem a navegação: só a volta pro site. */}
      <header className="header-ember bg-ember text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
          <a href="/" className="flex items-center gap-2.5 rounded">
            <MorphLogo size={36} hover className="shrink-0 text-white" />
            <span className="text-[17px] font-bold tracking-[-0.02em] text-white">
              Barrakinha
            </span>
          </a>
          <a
            href="/"
            className="rounded text-[14px] font-medium text-white underline-offset-4 decoration-2 hover:underline"
          >
            Voltar para o site
          </a>
        </div>
      </header>

      {/* Cabeçalho de documento: papel, título e data, separados do
          corpo por filete. O bloco laranja com toldo e véu que morava
          aqui saiu junto com os do site. */}
      <div className="border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16">
          <h1 className="max-w-3xl text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-display-sm">
            Política de privacidade
          </h1>

          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-muted text-pretty">
            Aqui explicamos, sem juridiquês, quais dados a Barrakinha coleta
            no site e nos apps, para que servem e como você pode controlá-los.
          </p>

          <p className="mt-4 text-[14px] text-ink-muted">
            Última atualização: {LAST_UPDATED}
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-14 lg:px-8 lg:pt-16">
        <nav aria-label="Seções desta política" className="max-w-2xl border-b border-paper-200 pb-8">
          <h2 className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-ink-900">
            Nesta página
          </h2>
          <ol className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex gap-3 text-[14px] text-ink-600 transition-colors hover:text-ink-900"
                >
                  <span className="numeric shrink-0 font-semibold text-ember-text">
                    {index + 1}
                  </span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-2xl">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 border-b border-paper-200 py-9 last:border-b-0"
            >
              {/* Numeral tabular ao lado do título, no tom de apoio —
                  dá a ordem sem disputar com o título. */}
              <div className="flex items-baseline gap-4">
                <span
                  aria-hidden="true"
                  className="numeric shrink-0 text-[22px] font-bold leading-none tracking-[-0.02em] text-ink-muted sm:text-[26px]"
                >
                  {index + 1}
                </span>
                <h2 className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.03em] text-ink-900 sm:text-[26px]">
                  {section.title}
                </h2>
              </div>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-600 text-pretty">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
