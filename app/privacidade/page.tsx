import type { Metadata } from 'next'
import { SITE } from '@/lib/config'

export const metadata: Metadata = { title: 'Política de Privacidade | Águia Tática' }

const quem = `${SITE.responsavel}${SITE.documento ? `, ${SITE.documento}` : ''}, de ${SITE.cidade}`

const BASES: [string, string, string][] = [
  ['Cadastro (nome, e-mail e declaração de maioridade)', 'Criar e manter sua conta', 'Execução de contrato (art. 7º, V)'],
  ['Respostas, acertos e revisão de cards', 'Mostrar seu desempenho e programar revisões', 'Execução de contrato (art. 7º, V)'],
  ['Dados técnicos de acesso', 'Segurança, prevenção a fraudes e funcionamento do serviço', 'Interesse legítimo (art. 7º, IX)'],
  ['Mensagens que você nos envia', 'Responder dúvidas e pedidos', 'Execução de contrato ou procedimentos preliminares (art. 7º, V)'],
  ['Comunicações opcionais, se houver', 'Novidades e avisos não essenciais', 'Consentimento (art. 7º, I), revogável a qualquer momento'],
]

const S: [string, string[]][] = [
  ['1. Quem é o controlador', [
    `O controlador dos seus dados é ${quem}. Contato: ${SITE.email}.`,
    'Por ser agente de tratamento de pequeno porte, mantemos um canal direto de comunicação com os titulares, nos termos da regulamentação da ANPD, em vez de indicar um encarregado formal. Esse canal é o e-mail acima.',
  ]],
  ['2. Dados que coletamos', [
    'Sem conta, o seu progresso (respostas e revisões de cards) fica salvo apenas no navegador do seu dispositivo. Com conta, ele também é salvo em nossos servidores, para você acessá-lo de qualquer aparelho.',
    'No cadastro, tratamos nome, e-mail, a declaração de que você tem 18 anos ou mais e o histórico de respostas e de revisão de cards. Em qualquer caso, o servidor que entrega o site registra dados técnicos de acesso: endereço IP, data e hora, páginas acessadas, tipo de navegador e sistema operacional.',
  ]],
  ['3. Para que usamos e em que base legal', []],
  ['4. Compartilhamento', [
    'Não vendemos seus dados. O site é hospedado na Vercel e usamos o Supabase para autenticação e banco de dados. Esses prestadores atuam como operadores e podem armazenar dados fora do Brasil, com salvaguardas previstas na LGPD. Se trocarmos de prestador, esta lista será atualizada.',
    'Também podemos compartilhar dados para cumprir ordem legal ou judicial.',
  ]],
  ['5. Por quanto tempo guardamos', [
    'Dados de conta e desempenho: enquanto a conta existir. Após o pedido de exclusão, eliminamos em até 30 dias, salvo dado que a lei nos obrigue a manter.',
    'Registros técnicos de acesso: pelo prazo necessário à segurança e, no máximo, 6 meses, salvo obrigação legal de guarda maior.',
    'Mensagens enviadas ao suporte: por até 2 anos, para comprovar o atendimento.',
  ]],
  ['6. Segurança', [
    'Usamos conexão criptografada (HTTPS), controle de acesso e regras de segurança no banco de dados, de modo que cada usuário só acessa o próprio progresso. Nenhum sistema é totalmente imune a falhas. Em caso de incidente que possa causar risco relevante, avisaremos você e a ANPD, conforme a lei.',
  ]],
  ['7. Seus direitos e como exercê-los', [
    'Você pode pedir confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre compartilhamento e revogação do consentimento (art. 18 da LGPD).',
    `Envie o pedido para ${SITE.email} a partir do e-mail da sua conta, ou informe dados que nos permitam confirmar que é você. Respondemos em até 15 dias. Se não ficar satisfeito, você pode reclamar à ANPD em gov.br/anpd.`,
  ]],
  ['8. Cookies e armazenamento local', [
    'Usamos o armazenamento local do navegador (localStorage) para guardar o seu progresso e, com login, cookies ou tokens para manter a sessão. São usados apenas para o funcionamento do serviço.',
    'Não usamos cookies de publicidade nem ferramentas de análise de terceiros. Se isso mudar, atualizaremos esta política e pediremos seu consentimento quando necessário. Limpar os dados do navegador apaga o progresso salvo nele, e quem tem conta o recupera ao entrar novamente. Ao sair da conta, apagamos o progresso local daquele aparelho.',
  ]],
  ['9. Crianças e adolescentes', [
    'O serviço é destinado a maiores de 18 anos e o cadastro exige a declaração de idade. Se identificarmos dados de menor de idade, eles serão eliminados.',
  ]],
  ['10. Alterações', [
    'Podemos atualizar esta política. Mudanças relevantes serão avisadas na plataforma ou por e-mail. A versão e a data ficam no topo da página.',
  ]],
]

export default function Privacidade() {
  return (
    <article className="legal">
      <h1>Política de Privacidade</h1>
      <p className="upd">Versão {SITE.versao} · Última atualização: {SITE.atualizado}</p>
      {S.map(([t, ps]) => (
        <section key={t}>
          <h2>{t}</h2>
          {ps.map((p, i) => <p key={i}>{p}</p>)}
          {t.startsWith('3.') && (
            <table>
              <thead><tr><th>Dado</th><th>Finalidade</th><th>Base legal</th></tr></thead>
              <tbody>{BASES.map(([d, f, b]) => <tr key={d}><td>{d}</td><td>{f}</td><td>{b}</td></tr>)}</tbody>
            </table>
          )}
        </section>
      ))}
    </article>
  )
}