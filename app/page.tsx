'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useConteudo } from '@/lib/dados'
import { useLS, useNow, Resp } from '@/lib/store'
import { hoje, META, pct, sequencia } from '@/lib/stats'

const PASSOS = [
  ['Resolva', 'Questões por matéria, com gabarito na hora.'],
  ['Entenda o erro', 'Todo gabarito vem comentado.'],
  ['Revise', 'Os cards que você erra voltam antes.'],
  ['Repita', 'O painel mostra o que estudar a seguir.'],
]

function Demo() {
  const { questoes } = useConteudo()
  const [sel, setSel] = useState<number | null>(null)
  const q = questoes[Math.min(2, questoes.length - 1)]
  if (!q) return <div className="panel demo" />
  return (
    <div className="panel demo">
      <div className="tag">Teste agora · {q.materia}</div>
      <h3>{q.enunciado}</h3>
      {q.alt.map((a, k) => (
        <div key={k} className={'opt' + (sel !== null ? (k === q.certa ? ' ok' : k === sel ? ' bad' : '') : '')}>
          <button className="optb" disabled={sel !== null} onClick={() => setSel(k)}>
            <i>{'ABCD'[k]}</i><span>{a}</span>
          </button>
        </div>
      ))}
      {sel !== null && (
        <div className="com">
          <b>{sel === q.certa ? 'Acertou. ' : `Gabarito: ${'ABCD'[q.certa]}. `}</b>{q.comentario}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  const { materias, questoes, cards } = useConteudo()
  const [rs] = useLS<Resp[]>('at:resp', [])
  const [due] = useLS<Record<number, number>>('at:due', {})
  const now = useNow()
  const pend = cards.filter(c => (due[c.id] ?? 0) <= now).length

  return (
    <>
      <section className="hero">
        <div>
          <h1>Estude com a visão de quem vigia do alto.</h1>
          <p>Questões comentadas, cards que voltam na hora certa e um painel que mostra onde você precisa melhorar.</p>
          <div className="cta">
            <Link href="/questoes" className="btn lg">Começar a resolver</Link>
            <Link href="/cards" className="btn ghost lg">Revisar cards</Link>
          </div>
          <p className="fine">Grátis, sem cadastro. Seu progresso fica salvo.</p>
        </div>
        <Demo />
      </section>

      <section className="strip panel">
        <div><b>{hoje(rs, now)}<small>/{META}</small></b><span>questões hoje</span></div>
        <div><b>{pend}</b><span>cards para revisar</span></div>
        <div><b>{pct(rs)}%</b><span>de acerto</span></div>
        <div><b>{sequencia(rs, now)}</b><span>dias seguidos</span></div>
        <Link href="/perfil" className="btn ghost">Ver painel</Link>
      </section>

      <section className="sec">
        <h2>Escolha a matéria</h2>
        <div className="mats">
          {materias.map(m => (
            <Link key={m} href="/questoes" className="mat panel">
              <h3>{m}</h3>
              <span>{questoes.filter(q => q.materia === m).length} questões · {cards.filter(c => c.materia === m).length} cards</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>Como a prática funciona</h2>
        <div className="passos">
          {PASSOS.map(([t, d], k) => (
            <div key={t} className="passo"><em>{k + 1}</em><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>
    </>
  )
}