'use client'
import { MATERIAS } from '@/lib/data'
import { useLS, Resp } from '@/lib/store'

export default function Perfil() {
  const [rs] = useLS<Resp[]>('at:resp', [])
  const pct = (a: Resp[]) => (a.length ? Math.round(a.filter(r => r.ok).length / a.length * 100) : 0)

  return (
    <>
      <div className="top"><h2>Meu perfil</h2></div>
      <div className="stats">
        <div className="panel"><div className="big">{rs.length}</div>questões respondidas</div>
        <div className="panel"><div className="big">{pct(rs)}%</div>de acerto geral</div>
        <div className="panel"><div className="big">{rs.filter(r => r.ok).length}</div>acertos</div>
      </div>
      <div className="panel">
        <h3 style={{ marginBottom: 24 }}>Desempenho por matéria</h3>
        {MATERIAS.map(m => {
          const a = rs.filter(r => r.materia === m)
          return (
            <div className="sub" key={m}>
              <div className="l"><span>{m}</span><b>{a.length ? pct(a) + '%' : 'sem dados'}</b></div>
              <div className="bar"><div style={{ width: pct(a) + '%' }} /></div>
            </div>
          )
        })}
      </div>
    </>
  )
}