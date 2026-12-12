'use client'
import { useState } from 'react'
import { QUESTOES, MATERIAS } from '@/lib/data'
import { useLS, Resp } from '@/lib/store'

export default function Questoes() {
  const [materia, setMateria] = useState('Todas')
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [, setRs] = useLS<Resp[]>('at:resp', [])

  const lista = QUESTOES.filter(q => materia === 'Todas' || q.materia === materia)
  const q = lista[i % Math.max(lista.length, 1)]

  const filtrar = (m: string) => { setMateria(m); setI(0); setSel(null); setDone(false) }
  const confirmar = () => {
    if (sel === null) return
    setDone(true)
    setRs(p => [...p, { q: q.id, materia: q.materia, ok: sel === q.certa, t: Date.now() }])
  }
  const proxima = () => { setI(i + 1); setSel(null); setDone(false) }

  return (
    <>
      <div className="top">
        <h2>Questões</h2>
        {lista.length > 0 && <span className="muted">{(i % lista.length) + 1} de {lista.length}</span>}
      </div>
      <div className="chips">
        {['Todas', ...MATERIAS].map(m => (
          <button key={m} className={'chip' + (materia === m ? ' on' : '')} onClick={() => filtrar(m)}>{m}</button>
        ))}
      </div>
      {q && (
        <div className="panel q">
          <div className="m">{q.materia}</div>
          <h3>{q.enunciado}</h3>
          {q.alt.map((a, k) => (
            <button key={k} disabled={done} onClick={() => setSel(k)}
              className={'opt' + (done ? (k === q.certa ? ' ok' : k === sel ? ' bad' : '') : sel === k ? ' sel' : '')}>
              <i>{'ABCD'[k]}</i>{a}
            </button>
          ))}
          {done && <div className="com"><b>{sel === q.certa ? 'Acertou. ' : 'Errou. '}</b>{q.comentario}</div>}
          {!done
            ? <button className="btn" onClick={confirmar} disabled={sel === null}>Confirmar resposta</button>
            : <button className="btn" onClick={proxima}>Próxima questão</button>}
        </div>
      )}
    </>
  )
}