'use client'
import { useEffect, useState } from 'react'
import { estatQuestao, type Detalhe } from '@/lib/dados'
import { dificuldade } from '@/lib/filtros'
import type { Questao } from '@/lib/data'
import type { Resp } from '@/lib/store'

const pc = (a: number, b: number) => (b ? (a / b) * 100 : 0)
const p2 = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
const fmt = (ms: number) => {
  const s = Math.round(ms / 1000)
  return s >= 60 ? `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s` : `${s}s`
}

function Donut({ ok, total }: { ok: number; total: number }) {
  const r = 52
  const c = 2 * Math.PI * r
  const p = total ? ok / total : 0
  return (
    <svg className="donut" width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={`${p2(p * 100)}% de acertos`}>
      <circle cx="70" cy="70" r={r} className={total ? 'dbad' : 'dnone'} />
      {total > 0 && <circle cx="70" cy="70" r={r} className="dok" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 70 70)" />}
    </svg>
  )
}

export default function Desempenho({ q, historico }: { q: Questao; historico: Resp[] }) {
  const [dados, setDados] = useState<{ id: number; d: Detalhe | null } | null>(null)

  // pequena espera para a resposta recém-dada chegar ao banco antes de calcular
  useEffect(() => {
    let vivo = true
    const t = setTimeout(() => {
      estatQuestao(q.id).then(d => { if (vivo) setDados({ id: q.id, d }) })
    }, 1200)
    return () => { vivo = false; clearTimeout(t) }
  }, [q.id])

  const d = dados?.id === q.id ? dados.d : undefined // undefined = carregando, null = indisponível
  const letra = (k: number) => (q.tipo === 'certo_errado' ? q.alt[k].charAt(0) : 'ABCDE'[k])
  const somaAlt = d ? Object.values(d.alternativas).reduce((s, n) => s + n, 0) : 0
  const dif = d ? dificuldade({ total: d.total, acertos: d.acertos }) : ''
  const meusOk = historico.filter(r => r.ok).length

  return (
    <details className="desemp" open>
      <summary>Desempenho nesta questão</summary>
      <div className="dgrid">
        <div className="dcol">
          <h5>Desempenho geral</h5>
          {d === undefined && <p className="muted tc">Carregando...</p>}
          {d === null && <p className="muted tc">Estatísticas gerais indisponíveis no momento.</p>}
          {d && d.total === 0 && <p className="muted tc">Ainda sem resoluções registradas. Estatísticas contam quem resolve logado.</p>}
          {d && d.total > 0 && (
            <>
              <Donut ok={d.acertos} total={d.total} />
              <ul className="dlist">
                <li><span className="sq ok" />Acertos: <b>{p2(pc(d.acertos, d.total))}%</b></li>
                <li><span className="sq bad" />Erros: <b>{p2(100 - pc(d.acertos, d.total))}%</b></li>
                <li>Dificuldade: <b>{dif === 'Sem dados' ? 'aguardando 5 resoluções' : dif}</b></li>
                <li>Total de resoluções: <b>{d.total}</b></li>
                <li>Tempo médio: <b>{d.tempo_medio_ms ? fmt(d.tempo_medio_ms) : '—'}</b></li>
              </ul>
            </>
          )}
        </div>

        <div className="dcol">
          <h5>Alternativas marcadas</h5>
          {d && somaAlt > 0 ? (
            <>
              <div className="abars">
                {q.alt.map((_, k) => (
                  <div className="ab" key={k}>
                    <i className={k === q.certa ? 'ok' : ''} style={{ height: `${pc(d.alternativas[String(k)] ?? 0, somaAlt)}%` }} />
                    <span>{letra(k)}</span>
                  </div>
                ))}
              </div>
              <ul className="dlist">
                {q.alt.map((_, k) => (
                  <li key={k}>
                    <span className={'sq ' + (k === q.certa ? 'ok' : 'bad')} />
                    {letra(k)}): <b>{p2(pc(d.alternativas[String(k)] ?? 0, somaAlt))}%</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted tc">Sem dados de alternativas ainda.</p>
          )}
        </div>

        <div className="dcol">
          <h5>Meu desempenho</h5>
          <Donut ok={meusOk} total={historico.length} />
          <ul className="dlist">
            <li><span className="sq ok" />Acertos: <b>{p2(pc(meusOk, historico.length))}%</b></li>
            <li><span className="sq bad" />Erros: <b>{p2(historico.length ? 100 - pc(meusOk, historico.length) : 0)}%</b></li>
            <li>Total de resoluções: <b>{historico.length}</b></li>
          </ul>
          <ul className="hist">
            {historico.slice(0, 5).map(r => (
              <li key={r.t}>
                {new Date(r.t).toLocaleDateString('pt-BR')} - <b className={r.ok ? 'ok' : 'bad'}>{r.ok ? 'Acertou' : 'Errou'}</b>
                {r.m !== undefined && r.m < q.alt.length ? ` - ${letra(r.m)}` : ''}
                {r.d ? ` · ${fmt(r.d)}` : ''}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  )
}