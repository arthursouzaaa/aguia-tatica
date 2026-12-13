'use client'
import Link from 'next/link'
import { useConteudo } from '@/lib/dados'
import { useLS, useNow, Resp } from '@/lib/store'
import { hoje, META, pct, sequencia, ultimos7 } from '@/lib/stats'
import { useUser } from '@/lib/useUser'

const nivel = (p: number) => (p < 50 ? 'low' : p < 75 ? 'mid' : 'high')
const R = 54
const C = 2 * Math.PI * R

export default function Perfil() {
  const [rs] = useLS<Resp[]>('at:resp', [])
  const now = useNow()
  const { user } = useUser()
  const { materias } = useConteudo()
  const nome = (user?.user_metadata?.nome as string | undefined)?.split(' ')[0]

  const h = hoje(rs, now)
  const dias = ultimos7(rs, now)
  const max = Math.max(1, ...dias.map(d => d.total))
  const ms = materias.map(m => {
    const a = rs.filter(r => r.materia === m)
    return { m, n: a.length, p: pct(a) }
  })
  const foco = ms.filter(x => x.n > 0).sort((a, b) => a.p - b.p)[0]
  const prog = Math.min(h / META, 1)

  return (
    <>
      <div className="top">
        <div>
          <h2>{nome ? `Olá, ${nome}` : 'Meu desempenho'}</h2>
          <p className="muted">{user ? 'Seu progresso é salvo na sua conta.' : 'Seu progresso fica neste navegador. Entre para salvá-lo na conta.'}</p>
        </div>
      </div>

      <div className="pgrid">
        <div className="panel meta">
          <svg width="150" height="150" viewBox="0 0 140 140" aria-label={`${h} de ${META} questões hoje`}>
            <circle cx="70" cy="70" r={R} className="rtrack" />
            <circle cx="70" cy="70" r={R} className="rfill" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} transform="rotate(-90 70 70)" />
            <text x="70" y="72" textAnchor="middle" className="rnum">{h}</text>
            <text x="70" y="92" textAnchor="middle" className="rlab">de {META} hoje</text>
          </svg>
          <div>
            <h3>Meta de hoje</h3>
            <p className="muted">{h >= META ? 'Meta batida. Bom trabalho.' : `Faltam ${META - h} questões para fechar o dia.`}</p>
          </div>
        </div>

        <div className="panel tiles">
          <div><b>{rs.length}</b><span>respondidas</span></div>
          <div><b>{pct(rs)}%</b><span>de acerto</span></div>
          <div><b>{sequencia(rs, now)}</b><span>dias seguidos</span></div>
        </div>

        <div className="panel semana">
          <h3>Últimos 7 dias</h3>
          <div className="cols">
            {dias.map((d, k) => (
              <div key={k} className="col">
                <i style={{ height: `${(d.total / max) * 100}%` }} title={`${d.total} questões`} />
                <span>{d.rotulo}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel foco">
          <h3>Foco recomendado</h3>
          <p>
            {foco
              ? `${foco.m} é a matéria com menor acerto (${foco.p}%). Vale treinar mais.`
              : 'Resolva suas primeiras questões e o painel indica onde focar.'}
          </p>
          <Link href="/questoes" className="btn">Treinar agora</Link>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h3 style={{ marginBottom: 22 }}>Desempenho por matéria</h3>
        {ms.map(x => (
          <div className="sub" key={x.m}>
            <div className="l"><span>{x.m}</span><b>{x.n ? `${x.p}% · ${x.n} resp.` : 'sem dados'}</b></div>
            <div className="bar"><div className={nivel(x.p)} style={{ width: `${x.p}%` }} /></div>
          </div>
        ))}
      </div>
    </>
  )
}