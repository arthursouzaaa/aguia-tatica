'use client'
import Link from 'next/link'
import { CARDS } from '@/lib/data'
import { useLS, useNow, Resp } from '@/lib/store'

export default function Home() {
  const [rs] = useLS<Resp[]>('at:resp', [])
  const [due] = useLS<Record<number, number>>('at:due', {})
  const now = useNow()
  const pend = CARDS.filter(c => (due[c.id] ?? 0) <= now).length
  const acerto = rs.length ? Math.round(rs.filter(r => r.ok).length / rs.length * 100) : 0

  return (
    <>
      <section className="hero">
        <div>
          <h1>Estude com a visão de quem vigia do alto.</h1>
          <p>Questões comentadas, cards com revisão espaçada e um painel que mostra onde você precisa melhorar.</p>
          <Link href="/questoes" className="btn">Resolver questões</Link>
          <Link href="/cards" className="btn ghost">Revisar cards</Link>
        </div>
        <div className="panel today">
          <svg className="wing" width="320" height="320" viewBox="0 0 32 32"><path d="M2 8c6 0 10 3 14 9 4-6 8-9 14-9-3 5-5 8-6 12l-5 5-3-4-3 4-5-5C7 16 5 13 2 8z" fill="#e6b64c" /></svg>
          <h3>Seu painel de hoje</h3>
          <div className="big">{pend}</div>
          <p className="muted" style={{ marginBottom: 20 }}>cards para revisar agora</p>
          <div className="row"><span>Questões respondidas</span><b>{rs.length}</b></div>
          <div className="row"><span>Taxa de acerto</span><b>{acerto}%</b></div>
        </div>
      </section>
      <section className="feat">
        <div className="panel"><h3>Questões</h3><p>Filtre por matéria, responda e leia o comentário na hora.</p></div>
        <div className="panel"><h3>Cards</h3><p>O card que você erra volta antes. O que você domina, espaça.</p></div>
        <div className="panel"><h3>Perfil</h3><p>Acerto por matéria para saber o que revisar primeiro.</p></div>
      </section>
    </>
  )
}