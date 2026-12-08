import Link from "next/link";
import { commerce } from "@/lib/config";
import { site } from "@/lib/site";

/**
 * Textos das políticas (LOJ-14). RASCUNHO técnico: precisa de revisão jurídica antes do lançamento (PD-06).
 * Ao mudar o conteúdo, atualize `commerce.policyVersion` (vai junto com cada consentimento registrado).
 */
export type Policy = { title: string; description: string; body: React.ReactNode };

const Contato = () => (
  <a href={`mailto:${site.privacyEmail}`} className="underline">
    {site.privacyEmail}
  </a>
);

export const policies: Record<string, Policy> = {
  privacidade: {
    title: "Política de Privacidade",
    description: "Como a Durva Véus coleta, usa e protege seus dados pessoais, conforme a LGPD.",
    body: (
      <>
        <p>
          Esta política explica, em linguagem simples, quais dados pessoais a {site.legalName} (
          {site.document}) trata quando você usa o site, para quê, com quem compartilha e como você exerce
          seus direitos (Lei 13.709/2018 — LGPD).
        </p>
        <h2>Quais dados coletamos e por quê</h2>
        <table>
          <thead>
            <tr>
              <th>Dado</th>
              <th>Para quê</th>
              <th>Base legal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nome, e-mail e celular</td>
              <td>Processar o pedido e falar com você sobre ele</td>
              <td>Execução de contrato</td>
            </tr>
            <tr>
              <td>CPF</td>
              <td>Pagamento por Pix, etiqueta de envio e obrigações fiscais</td>
              <td>Contrato e obrigação legal</td>
            </tr>
            <tr>
              <td>Endereço de entrega</td>
              <td>Entregar o pedido</td>
              <td>Execução de contrato</td>
            </tr>
            <tr>
              <td>Senha (guardada de forma irreversível) e sessão</td>
              <td>Acesso à sua conta</td>
              <td>Execução de contrato</td>
            </tr>
            <tr>
              <td>Avaliação (texto, foto, primeiro nome)</td>
              <td>Publicar na página do véu</td>
              <td>Consentimento</td>
            </tr>
            <tr>
              <td>E-mail para novidades ou “avise-me”</td>
              <td>Enviar comunicações que você pediu</td>
              <td>Consentimento</td>
            </tr>
            <tr>
              <td>Cookies de análise e anúncios</td>
              <td>Medir visitas e anúncios</td>
              <td>Consentimento</td>
            </tr>
            <tr>
              <td>IP e registros de acesso</td>
              <td>Segurança e Marco Civil da Internet</td>
              <td>Obrigação legal e legítimo interesse</td>
            </tr>
          </tbody>
        </table>
        <p>Não pedimos religião, igreja, data de nascimento, gênero nem qualquer dado sensível.</p>
        <h2>Pagamentos</h2>
        <p>
          Os dados do cartão são digitados em um formulário do Mercado Pago e não passam pelos nossos
          servidores. Nunca guardamos número, validade ou código de segurança do cartão.
        </p>
        <h2>Com quem compartilhamos</h2>
        <ul>
          <li>Mercado Pago — pagamento.</li>
          <li>Melhor Envio e transportadoras (Correios e outras) — entrega.</li>
          <li>Resend — envio de e-mails do pedido.</li>
          <li>Cloudflare e Hostinger — hospedagem, segurança e armazenamento das fotos.</li>
          <li>Sentry — registro de erros técnicos, sem dados pessoais.</li>
          <li>Google e Meta — só se você aceitar os cookies de análise e anúncios.</li>
        </ul>
        <p>
          Alguns desses serviços podem processar dados fora do Brasil, com as garantias previstas na LGPD.
        </p>
        <h2>Por quanto tempo guardamos</h2>
        <p>
          Dados de pedidos e pagamentos ficam pelo prazo exigido pela legislação fiscal e do consumidor.
          Registros de acesso ficam 6 meses. Dados da conta ficam até você pedir a exclusão. Comunicações por
          consentimento valem até você revogar.
        </p>
        <h2>Seus direitos</h2>
        <p>
          Você pode confirmar se tratamos seus dados, acessar, corrigir, baixar uma cópia, pedir exclusão,
          revogar consentimentos e tirar dúvidas. Na sua conta, a página{" "}
          <Link href="/conta/dados" className="underline">
            Meus dados
          </Link>{" "}
          faz isso na hora. Se preferir, escreva para <Contato />. Você também pode procurar a ANPD.
        </p>
        <h2>Segurança</h2>
        <p>
          Usamos conexão criptografada, senhas protegidas, verificação em duas etapas no painel da loja,
          cópias de segurança e acesso mínimo aos dados. Se houver um incidente que possa causar risco a você,
          avisaremos você e a ANPD nos prazos da lei.
        </p>
        <p className="text-muted-foreground text-sm">Versão {commerce.policyVersion}.</p>
      </>
    ),
  },
  cookies: {
    title: "Política de Cookies",
    description: "Quais cookies a Durva Véus usa e como escolher os seus.",
    body: (
      <>
        <p>Cookies são pequenos arquivos guardados no seu navegador. Usamos três tipos:</p>
        <table>
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Para quê</th>
              <th>Precisa de aceite?</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Necessários</td>
              <td>Login, carrinho, segurança (Cloudflare) e lembrar sua escolha de cookies</td>
              <td>Não</td>
            </tr>
            <tr>
              <td>Análise (Google Analytics 4)</td>
              <td>Saber quais páginas são mais visitadas</td>
              <td>Sim</td>
            </tr>
            <tr>
              <td>Anúncios (Meta Pixel)</td>
              <td>Medir anúncios no Instagram e Facebook</td>
              <td>Sim</td>
            </tr>
          </tbody>
        </table>
        <p>
          Os cookies de análise e anúncios só são carregados depois que você aceita. Recusar não muda nada na
          compra. Você pode mudar a escolha a qualquer momento pelo link “Preferências de cookies” no rodapé.
        </p>
        <p className="text-muted-foreground text-sm">Versão {commerce.policyVersion}.</p>
      </>
    ),
  },
  "trocas-e-devolucoes": {
    title: "Trocas e devoluções",
    description: "Direito de arrependimento de 7 dias, trocas e reembolso na Durva Véus.",
    body: (
      <>
        <h2>Arrependimento em 7 dias</h2>
        <p>
          Pelo Código de Defesa do Consumidor (art. 49), você pode desistir da compra em até{" "}
          <strong>7 dias corridos depois de receber</strong> o pedido, sem precisar explicar o motivo.
        </p>
        <ol className="ml-5 list-decimal">
          <li>Abra o pedido (pelo link do e-mail ou em Minha conta → Meus pedidos).</li>
          <li>Clique em “Quero desistir” e confirme.</li>
          <li>Enviamos por e-mail as instruções para devolver o véu, sem custo para você.</li>
          <li>
            Quando o véu chegar, devolvemos o valor total pago, incluindo o frete, na mesma forma de
            pagamento.
          </li>
        </ol>
        <h2>Troca de tamanho ou cor</h2>
        <p>[Condições de troca definidas pela dona — PD-03.]</p>
        <h2>Produto com defeito</h2>
        <p>
          Se o véu chegar com defeito, fale com a gente em até 30 dias pelo{" "}
          <Link href="/contato" className="underline">
            contato
          </Link>
          . Resolvemos com troca ou reembolso.
        </p>
        <p className="text-muted-foreground text-sm">Versão {commerce.policyVersion}.</p>
      </>
    ),
  },
  termos: {
    title: "Termos de uso",
    description: "Regras de uso do site e das compras na Durva Véus.",
    body: (
      <>
        <p>
          Estes termos valem para o uso do site da {site.legalName} ({site.document}), {site.address}. Ao
          comprar, você concorda com eles e com a{" "}
          <Link href="/politicas/privacidade" className="underline">
            Política de Privacidade
          </Link>
          .
        </p>
        <h2>Compras</h2>
        <ul>
          <li>
            Os preços valem no momento da compra e aparecem com o total (véus, entrega e embalagem de
            presente) antes do pagamento.
          </li>
          <li>O pedido é confirmado depois que o Mercado Pago aprova o pagamento.</li>
          <li>Vendemos e entregamos apenas no Brasil.</li>
          <li>Se faltar estoque depois do pagamento, avisamos e devolvemos o valor integral.</li>
        </ul>
        <h2>Entrega e retirada</h2>
        <p>
          O prazo começa a contar a partir da postagem. Na retirada em mãos, combinamos local e horário depois
          do pagamento.
        </p>
        <h2>Conta</h2>
        <p>Você é responsável por manter sua senha em segurança. A conta não é obrigatória para comprar.</p>
        <h2>Atendimento</h2>
        <p>Respondemos em até 5 dias úteis pelo e-mail {site.email}.</p>
        <p className="text-muted-foreground text-sm">Versão {commerce.policyVersion}.</p>
      </>
    ),
  },
};
