'use client'
import { useState } from 'react'
import { CARDS } from '@/lib/data'
import { useLS, useNow } from '@/lib/store'

const NOTAS: [string, number][] = [['Errei', 0], ['Difícil', 1], ['Bom', 3], ['Fácil', 7]]

export default function Cards() {
  const [due, setDue] = useLS<Record<number, number>>('at:due', {})
  const [virado, setVirado] = useState(false)
  const now = useNow()

  const fila = CARDS.filter(x => (due[x.id] ?? 0) <= now)
  const c = fila[0]

  const avaliar = (dias: number) => {
    if (!c) return
    // "Errei" volta em 1 minuto; as demais notas, em dias
    setDue(p => ({ ...p, [c.id]: now + (dias ? dias * 864e5 : 6e4) }))
    setVirado(false)
  }

  return (
    <>
      <div className="top"><h2>Cards</h2><span className="muted">{fila.length} para revisar</span></div>
      {!c ? (
        <div className="panel empty"><h3>Revisão em dia</h3><p style={{ marginTop: 8 }}>Volte mais tarde ou resolva questões enquanto os cards não vencem.</p></div>
      ) : (
        <>
          <div className="flip" onClick={() => setVirado(!virado)}>
            <div className={'panel face' + (virado ? ' v' : '')}>
              <small>{c.materia} · clique para {virado ? 'ver a pergunta' : 'ver a resposta'}</small>
              {virado ? c.verso : c.frente}
            </div>
          </div>
          {virado && <div className="rate">{NOTAS.map(([t, d]) => <button key={t} className="chip" onClick={() => avaliar(d)}>{t}</button>)}</div>}
        </>
      )}
    </>
  )
}