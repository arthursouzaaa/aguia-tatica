'use client'
import { useCallback, useEffect, useState } from 'react'
import { useConteudo } from '@/lib/dados'
import { useLS, useNow } from '@/lib/store'

const NOTAS: [string, string, number][] = [
  ['Errei', 'menos de 1 min', 0],
  ['Difícil', '1 dia', 1],
  ['Bom', '3 dias', 3],
  ['Fácil', '7 dias', 7],
]

export default function Cards() {
  const { cards, carregando } = useConteudo()
  const [due, setDue] = useLS<Record<number, number>>('at:due', {})
  const [virado, setVirado] = useState(false)
  const now = useNow()

  const fila = cards.filter(x => (due[x.id] ?? 0) <= now)
  const c = fila[0]
  const feitos = cards.length - fila.length
  const proximo = Math.min(...Object.values(due).filter(v => v > now))

  const avaliar = useCallback((dias: number) => {
    if (!c) return
    // "Errei" volta em 1 minuto; as demais notas, em dias
    setDue(p => ({ ...p, [c.id]: Date.now() + (dias ? dias * 864e5 : 6e4) }))
    setVirado(false)
  }, [c, setDue])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!c) return
      const tag = (e.target as HTMLElement).tagName
      if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault()
        setVirado(v => !v)
      }
      const n = '1234'.indexOf(e.key)
      if (virado && n >= 0) avaliar(NOTAS[n][2])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [c, virado, avaliar])

  return (
    <>
      <div className="top">
        <div>
          <h2>Cards</h2>
          <p className="muted">Vire, confira e diga como foi. O resto é com a gente.</p>
        </div>
        <span className="muted">{fila.length} para revisar</span>
      </div>
      <div className="bar wide"><div style={{ width: `${cards.length ? (feitos / cards.length) * 100 : 0}%` }} /></div>

      {carregando && <div className="panel empty"><h3>Carregando cards...</h3></div>}

      {!carregando && !c && (
        <div className="panel empty">
          <h3>Revisão em dia</h3>
          <p>
            {Number.isFinite(proximo)
              ? `O próximo card volta em ${new Date(proximo).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`
              : 'Volte mais tarde.'}
          </p>
        </div>
      )}

      {c && (
        <>
          <div className={'flipper' + (virado ? ' on' : '')} onClick={() => setVirado(v => !v)} role="button" tabIndex={0} aria-label="Virar card">
            <div className="fi">
              <div className="fface panel">
                <small>{c.materia}</small>
                <p>{c.frente}</p>
                <em>Toque ou aperte Espaço para ver a resposta</em>
              </div>
              <div className="fface fback panel">
                <small>Resposta</small>
                <p>{c.verso}</p>
              </div>
            </div>
          </div>

          <div className={'rate' + (virado ? ' show' : '')}>
            {NOTAS.map(([t, l, d], k) => (
              <button key={t} className="rbtn" disabled={!virado} onClick={() => avaliar(d)}>
                <b>{t}</b><span>{l}</span><kbd>{k + 1}</kbd>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}