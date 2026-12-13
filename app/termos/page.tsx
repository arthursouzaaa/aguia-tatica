import type { Metadata } from 'next'
import { SITE } from '@/lib/config'

export const metadata: Metadata = { title: 'Termos de Uso | Águia Tática' }

const quem = `${SITE.responsavel}${SITE.documento ? `, ${SITE.documento}` : ''}, de ${SITE.cidade}`

const S: [string, string[]][] = [
  ['1. Quem somos e definições', [
    `O ${SITE.nome} é operado por ${quem} ("nós"). Contato: ${SITE.email}.`,
    '"Plataforma" é o site e seus recursos. "Usuário" é quem a utiliza. "Conteúdo próprio" é o que produzimos (textos, comentários, cards, design e marca). "Conteúdo de terceiros" são questões e textos originados de bancas, órgãos e outras fontes.',
  ]],
  ['2. Aceitação', [
    `Ao acessar ou usar o ${SITE.nome}, você concorda com estes Termos e com a Política de Privacidade. Se não concordar, não utilize a plataforma.`,
  ]],
  ['3. O serviço', [
    'A plataforma oferece banco de questões, flashcards com revisão espaçada e acompanhamento de desempenho, para apoiar quem estuda para concursos policiais.',
    'O uso é gratuito. Você pode estudar sem cadastro, com o progresso salvo no navegador, ou criar uma conta para salvá-lo e acessá-lo de qualquer aparelho. Novos recursos, como simulados, poderão ser lançados e terão as regras necessárias informadas nesta página.',
  ]],
  ['4. Conta e idade mínima', [
    'No cadastro, você deve informar dados verdadeiros, manter sua senha em sigilo e responder pelas atividades da sua conta. Avise-nos em caso de uso indevido.',
    'O serviço é destinado a maiores de 18 anos. No cadastro exigimos a declaração de idade, e contas identificadas como de menores poderão ser encerradas e seus dados eliminados.',
  ]],
  ['5. Uso permitido', [
    'É proibido copiar o conteúdo em massa (inclusive por robôs), revender ou compartilhar o acesso, tentar burlar a segurança, sobrecarregar os servidores ou usar a plataforma para fins ilícitos.',
  ]],
  ['6. Suspensão e encerramento de conta', [
    'Podemos suspender ou encerrar contas que violem estes Termos, avisando o motivo sempre que possível. Você pode encerrar a sua conta a qualquer momento e pedir a exclusão dos seus dados, nos termos da Política de Privacidade.',
  ]],
  ['7. Propriedade intelectual', [
    `O conteúdo próprio e a marca ${SITE.nome} pertencem a nós, e você não pode reproduzi-los ou redistribuí-los sem autorização.`,
    'Questões de provas anteriores pertencem às respectivas bancas e órgãos e são exibidas com finalidade educacional, com indicação da fonte sempre que possível.',
  ]],
  ['8. Retirada de conteúdo e erros em questões', [
    `Se você é titular de direitos e entende que algum conteúdo foi usado indevidamente, escreva para ${SITE.email} com a identificação do conteúdo e a comprovação da titularidade. Analisaremos o pedido e, sendo procedente, removeremos o conteúdo em até 10 dias úteis.`,
    `Encontrou erro em questão, gabarito ou comentário? Avise por ${SITE.email} ou pelo WhatsApp. Corrigimos o que for confirmado o mais rápido possível.`,
  ]],
  ['9. Sem garantia de aprovação', [
    'A plataforma é uma ferramenta de apoio. Não prometemos aprovação em concursos, pois o resultado depende do seu esforço e de fatores externos. O Águia Tática é independente e não tem vínculo com órgãos públicos, bancas ou corporações policiais.',
  ]],
  ['10. Planos pagos', [
    'Hoje não há cobrança. Se um plano pago for criado, informaremos antes da contratação preço, forma de pagamento, renovação, cancelamento e reembolso, e respeitaremos o direito de arrependimento de 7 dias para compras online (art. 49 do Código de Defesa do Consumidor). Os Termos serão atualizados antes do início de qualquer cobrança.',
  ]],
  ['11. Responsabilidade', [
    'Nos esforçamos para manter o conteúdo correto e atualizado, mas a legislação muda e podem ocorrer erros. Confira sempre o edital e as fontes oficiais.',
    'O serviço pode ficar indisponível por manutenção, falhas de provedores ou por caso fortuito e força maior. Isso não afasta a nossa responsabilidade por defeitos do serviço nem os direitos que a lei garante ao consumidor.',
  ]],
  ['12. Alterações destes Termos', [
    'Podemos atualizar estes Termos. Para mudanças relevantes, avisaremos na plataforma ou por e-mail com pelo menos 15 dias de antecedência. A data e a versão ficam no topo da página, e o uso após a vigência indica concordância. Se não concordar, você pode encerrar sua conta.',
  ]],
  ['13. Disposições gerais', [
    'Se alguma cláusula for considerada inválida, as demais continuam valendo. Estes Termos são regidos pela lei brasileira.',
  ]],
  ['14. Contato, reclamações e foro', [
    `Reclamações e dúvidas: ${SITE.email}. Respondemos em até 5 dias úteis e buscaremos sempre uma solução amigável. Você também pode recorrer ao Procon ou ao consumidor.gov.br.`,
    'Fica eleito o foro do domicílio do consumidor.',
  ]],
]

export default function Termos() {
  return (
    <article className="legal">
      <h1>Termos de Uso</h1>
      <p className="upd">Versão {SITE.versao} · Última atualização: {SITE.atualizado}</p>
      {S.map(([t, ps]) => (
        <section key={t}><h2>{t}</h2>{ps.map((p, i) => <p key={i}>{p}</p>)}</section>
      ))}
    </article>
  )
}