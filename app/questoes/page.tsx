'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useConteudo } from '@/lib/dados'
import { useLS, Resp } from '@/lib/store'
import { ultimaPorQuestao } from '@/lib/stats'

type Status = 'todas' | 'novas' | 'erradas'
const STATUS: [Status, string][] = [['todas', 'Todas'], ['novas', 'Não resolvidas'], ['erradas', 'Que errei']]

export default function Questoes() {
  const { questoes, materias, carregando } = useConteudo()
  const [rs, setRs] = useLS<Resp[]>('at:resp', [])
  const [materia, setMateria] = useState('Todas')
  const [status, setStatus] = useState<Status>('todas')
  const [ids, setIds] = useState<number[] | null>(null)
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [riscadas, setRiscadas] = useState<number[]>([])
  const [sessao, setSessao] = useState({ ok: 0, erro: 0 })

  const lista = ids ?? questoes.map(x => x.id)
  const q = questoes.find(x => x.id === lista[i])

  const aplicar = (m: string, s: Status) => {
    const ult = ultimaPorQuestao(rs)
    setMateria(m)
    setStatus(s)
    setIds(
      questoes.filter(x =>
        (m === 'Todas' || x.materia === m) &&
        (s === 'todas' || (s === 'novas' ? !ult.has(x.id) : ult.get(x.id) === false)),
      ).map(x => x.id),
    )
    setI(0)
    setSel(null)
    setDone(false)
    setRiscadas([])
  }

  const confirmar = useCallback(() => {
    if (!q || sel === null || done) return
    const ok = sel === q.certa
    setDone(true)
    setSessao(s => (ok ? { ...s, ok: s.ok + 1 } : { ...s, erro: s.erro + 1 }))
    setRs(p => [...p, { q: q.id, materia: q.materia, ok, t: Date.now(), m: sel }])
  }, [q, sel, done, setRs])

  const proxima = useCallback(() => {
    setI(n => n + 1)
    setSel(null)
    setDone(false)
    setRiscadas([])
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q || (e.target as HTMLElement).closest('a')) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (done) proxima()
        else confirmar()
        return
      }
      const k = e.key.toLowerCase()
      const idx = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k)
      if (idx >= 0 && idx < q.alt.length && !done) setSel(idx)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, done, confirmar, proxima])

  const riscar = (k: number) => setRiscadas(p => (p.includes(k) ? p.filter(x => x !== k) : [...p, k]))
  const fim = lista.length > 0 && i >= lista.length

  return (
    <>
      <div className="top">
        <div>
          <h2>Questões</h2>
          <p className="muted">Escolha, confirme e leia o comentário.</p>
        </div>
        <div className="sess">
          <span className="ok">{sessao.ok} acertos</span>
          <span className="bad">{sessao.erro} erros</span>
        </div>
      </div>

      <div className="qlayout">
        <aside className="filtros panel">
          <h4>Matéria</h4>
          {['Todas', ...materias].map(m => (
            <button key={m} className={'fopt' + (materia === m ? ' on' : '')} onClick={() => aplicar(m, status)}>
              {m}<span>{m === 'Todas' ? questoes.length : questoes.filter(x => x.materia === m).length}</span>
            </button>
          ))}
          <h4>Situação</h4>
          {STATUS.map(([s, t]) => (
            <button key={s} className={'fopt' + (status === s ? ' on' : '')} onClick={() => aplicar(materia, s)}>{t}</button>
          ))}
          <p className="fine">Atalhos: A–D escolhem, Enter confirma.</p>
        </aside>

        <section>
          {carregando && <div className="panel empty"><h3>Carregando questões...</h3></div>}

          {!carregando && lista.length === 0 && (
            <div className="panel empty">
              <h3>Nenhuma questão nesse filtro</h3>
              <p>Mude a matéria ou a situação para continuar.</p>
            </div>
          )}

          {fim && (
            <div className="panel empty">
              <h3>Lista concluída</h3>
              <p>Nesta sessão: {sessao.ok} acertos e {sessao.erro} erros.</p>
              <div className="cta center">
                <button className="btn" onClick={() => aplicar(materia, status)}>Recomeçar</button>
                <Link href="/perfil" className="btn ghost">Ver meu painel</Link>
              </div>
            </div>
          )}

          {q && !fim && (
            <div className="panel q">
              <div className="qhead">
                <span className="tag">{q.materia}</span>
                <span className="muted">Questão {i + 1} de {lista.length}</span>
              </div>
              <div className="bar"><div style={{ width: `${(i / lista.length) * 100}%` }} /></div>
              <h3>{q.enunciado}</h3>

              {q.alt.map((a, k) => {
                const estado = done ? (k === q.certa ? ' ok' : k === sel ? ' bad' : '') : sel === k ? ' sel' : ''
                return (
                  <div key={k} className={'opt' + estado + (riscadas.includes(k) ? ' cut' : '')}>
                    <button className="optb" disabled={done} onClick={() => setSel(k)}>
                      <i>{'ABCD'[k]}</i><span>{a}</span>
                    </button>
                    {!done && <button className="scis" onClick={() => riscar(k)}>{riscadas.includes(k) ? 'desfazer' : 'riscar'}</button>}
                  </div>
                )
              })}

              {done && (
                <div className={'res ' + (sel === q.certa ? 'ok' : 'bad')}>
                  <b>{sel === q.certa ? 'Você acertou.' : `Você errou. Gabarito: ${'ABCD'[q.certa]}.`}</b>
                  <p>{q.comentario}</p>
                </div>
              )}

              {!done
                ? <button className="btn lg" onClick={confirmar} disabled={sel === null}>Confirmar resposta</button>
                : <button className="btn lg" onClick={proxima}>Próxima questão</button>}
            </div>
          )}
        </section>
      </div>
    </>
  )
}