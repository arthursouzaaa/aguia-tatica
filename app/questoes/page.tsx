'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useConteudo, useStatsGerais } from '@/lib/dados'
import { useLS, Resp } from '@/lib/store'
import { feitasDe, passa, VAZIO, type Filtros } from '@/lib/filtros'
import FiltrosPanel from '@/components/Filtros'
import Desempenho from '@/components/Desempenho'

const letra = (tipo: string | undefined, alt: string[], k: number) =>
  tipo === 'certo_errado' ? alt[k].charAt(0) : 'ABCDE'[k]

export default function Questoes() {
  const { questoes, carregando } = useConteudo()
  const stats = useStatsGerais()
  const [rs, setRs] = useLS<Resp[]>('at:resp', [])
  const [fav, setFav] = useLS<number[]>('at:fav', [])
  const [f, setF] = useState<Filtros>(VAZIO)
  const [ids, setIds] = useState<number[] | null>(null) // null = tela de filtros
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [riscadas, setRiscadas] = useState<number[]>([])
  const [sessao, setSessao] = useState({ ok: 0, erro: 0 })
  const inicio = useRef(0)

  const ctx = { feitas: feitasDe(rs), fav, stats }
  const resultado = questoes.filter(x => passa(x, f, ctx))
  const q = ids ? questoes.find(x => x.id === ids[i]) : undefined
  const qid = q?.id

  // cronômetro: começa quando a questão aparece
  useEffect(() => { inicio.current = Date.now() }, [qid])

  const limpar = () => { setSel(null); setDone(false); setRiscadas([]) }

  const resolver = () => {
    setIds(resultado.map(x => x.id))
    setI(0)
    setSessao({ ok: 0, erro: 0 })
    limpar()
  }

  const confirmar = useCallback(() => {
    if (!q || sel === null || done) return
    const ok = sel === q.certa
    setDone(true)
    setSessao(s => (ok ? { ...s, ok: s.ok + 1 } : { ...s, erro: s.erro + 1 }))
    setRs(p => [...p, { q: q.id, materia: q.materia, ok, t: Date.now(), m: sel, d: Date.now() - inicio.current }])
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
      const idx = 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k)
      if (idx >= 0 && idx < q.alt.length && !done) setSel(idx)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, done, confirmar, proxima])

  const riscar = (k: number) => setRiscadas(p => (p.includes(k) ? p.filter(x => x !== k) : [...p, k]))
  const alternarFav = (id: number) => setFav(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))

  // ---------- Etapa 1: filtros ----------
  if (ids === null) {
    return (
      <>
        <div className="top">
          <div>
            <h2>Questões</h2>
            <p className="muted">Monte o filtro e resolva só o que importa.</p>
          </div>
        </div>
        {carregando
          ? <div className="panel empty"><h3>Carregando questões...</h3></div>
          : <FiltrosPanel qs={questoes} f={f} setF={setF} ctx={ctx} total={resultado.length} onResolver={resolver} />}
      </>
    )
  }

  // ---------- Etapa 2: resolver ----------
  const fim = ids.length > 0 && i >= ids.length

  return (
    <>
      <div className="top">
        <div>
          <h2>Questões</h2>
          <button className="btn ghost sm" onClick={() => setIds(null)}>← Editar filtros</button>
        </div>
        <div className="sess">
          <span className="ok">{sessao.ok} acertos</span>
          <span className="bad">{sessao.erro} erros</span>
        </div>
      </div>

      {fim && (
        <div className="panel empty">
          <h3>Lista concluída</h3>
          <p>Nesta sessão: {sessao.ok} acertos e {sessao.erro} erros.</p>
          <div className="cta center">
            <button className="btn" onClick={resolver}>Recomeçar</button>
            <button className="btn ghost" onClick={() => setIds(null)}>Mudar filtros</button>
            <Link href="/perfil" className="btn ghost">Ver meu painel</Link>
          </div>
        </div>
      )}

      {q && !fim && (
        <div className="panel q">
          <div className="qtop">
            <div>
              <span className="muted">Questão {i + 1} de {ids.length}</span>
              <div className="qmeta">
                <span>Matéria: <b>{q.materia}</b></span>
                {q.assunto && <span>Assunto: <b>{q.assunto}</b></span>}
              </div>
              <div className="qorigem">
                {[q.banca, q.ano, q.orgao && `${q.orgao}${q.cargo ? ` (${q.cargo})` : ''}`].filter(Boolean).join(' · ')}
                <em>#{q.id}</em>
              </div>
            </div>
            <button className={'star' + (fav.includes(q.id) ? ' on' : '')} onClick={() => alternarFav(q.id)}
              aria-pressed={fav.includes(q.id)} title="Favoritar">★</button>
          </div>
          <div className="bar"><div style={{ width: `${(i / ids.length) * 100}%` }} /></div>
          <h3>{q.enunciado}</h3>

          {q.alt.map((a, k) => {
            const estado = done ? (k === q.certa ? ' ok' : k === sel ? ' bad' : '') : sel === k ? ' sel' : ''
            return (
              <div key={k} className={'opt' + estado + (riscadas.includes(k) ? ' cut' : '')}>
                <button className="optb" disabled={done} onClick={() => setSel(k)}>
                  <i>{letra(q.tipo, q.alt, k)}</i><span>{a}</span>
                </button>
                {!done && <button className="scis" onClick={() => riscar(k)}>{riscadas.includes(k) ? 'desfazer' : 'riscar'}</button>}
              </div>
            )
          })}

          {done && (
            <>
              <div className={'res ' + (sel === q.certa ? 'ok' : 'bad')}>
                <b>{sel === q.certa ? 'Você acertou. Parabéns!' : `Você errou. Gabarito: ${letra(q.tipo, q.alt, q.certa)}.`}</b>
                {q.comentario && <p>{q.comentario}</p>}
              </div>
              <Desempenho key={q.id} q={q} historico={rs.filter(r => r.q === q.id).sort((a, b) => b.t - a.t)} />
            </>
          )}

          <div style={{ marginTop: 22 }}>
            {!done
              ? <button className="btn lg" onClick={confirmar} disabled={sel === null}>Confirmar resposta</button>
              : <button className="btn lg" onClick={proxima}>Próxima questão</button>}
          </div>
        </div>
      )}
    </>
  )
}