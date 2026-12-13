'use client'
import { useState } from 'react'
import type { Questao } from '@/lib/data'
import { ABAS, CAMPOS, OPCOES, VAZIO, contagem, type Ctx, type Filtros } from '@/lib/filtros'

type Props = {
  qs: Questao[]
  f: Filtros
  setF: React.Dispatch<React.SetStateAction<Filtros>>
  ctx: Ctx
  total: number
  onResolver: () => void
}
type Chip = { id: string; rotulo: string; tirar: () => void }

export default function FiltrosPanel({ qs, f, setF, ctx, total, onResolver }: Props) {
  const [aba, setAba] = useState('assunto')

  const alternar = (chave: string, v: string) =>
    setF(p => {
      const cur = p.sel[chave] ?? []
      return { ...p, sel: { ...p.sel, [chave]: cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v] } }
    })
  const opcao = (k: string) =>
    setF(p => ({ ...p, opcoes: p.opcoes.includes(k) ? p.opcoes.filter(x => x !== k) : [...p.opcoes, k] }))
  const preset = (opcoes: string[]) => setF(p => ({ ...p, opcoes }))

  const nAba = (k: string) => {
    if (k === 'enunciado') return f.busca.trim() ? 1 : 0
    if (k === 'opcoes') return f.opcoes.length
    return CAMPOS.filter(c => c.aba === k).reduce((s, c) => s + (f.sel[c.chave]?.length ?? 0), 0)
  }
  const rotuloOpcao = (k: string) => OPCOES.flatMap(g => g.itens).find(([id]) => id === k)?.[1] ?? k

  const chips: Chip[] = [
    ...CAMPOS.flatMap(c =>
      (f.sel[c.chave] ?? []).map(v => ({ id: `${c.chave}:${v}`, rotulo: `${c.rotulo}: ${v}`, tirar: () => alternar(c.chave, v) })),
    ),
    ...f.opcoes.map(k => ({ id: `o:${k}`, rotulo: rotuloOpcao(k), tirar: () => opcao(k) })),
    ...(f.busca.trim() ? [{ id: 'busca', rotulo: `Texto: ${f.busca.trim()}`, tirar: () => setF(p => ({ ...p, busca: '' })) }] : []),
  ]

  const camposDaAba = CAMPOS.filter(c => c.aba === aba)

  return (
    <div className="fpanel panel">
      <div className="ftabs">
        {ABAS.map(([k, t]) => (
          <button key={k} className={'ftab' + (aba === k ? ' on' : '')} onClick={() => setAba(k)}>
            {t}{nAba(k) > 0 && <i>{nAba(k)}</i>}
          </button>
        ))}
      </div>

      <div className="fbody">
        {aba === 'enunciado' && (
          <>
            <h4>Buscar no enunciado</h4>
            <input className="fbusca" value={f.busca} onChange={e => setF(p => ({ ...p, busca: e.target.value }))}
              placeholder="Ex.: inquérito, flagrante, princípio" />
          </>
        )}

        {aba === 'opcoes' && (
          <>
            <div className="atalhos">
              <button className="fchip" onClick={() => preset(['rem:acertei', 'rem:naoresolvi'])}>Só as que errei</button>
              <button className="fchip" onClick={() => preset(['rem:resolvi'])}>Só as não resolvidas</button>
              <button className="fchip" onClick={() => preset([])}>Limpar opções</button>
            </div>
            {OPCOES.map(g => (
              <div key={g.titulo} className="fgrupo">
                <h4>{g.titulo}</h4>
                {g.itens.map(([id, t]) => (
                  <label className="fitem" key={id}>
                    <input type="checkbox" checked={f.opcoes.includes(id)} onChange={() => opcao(id)} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            ))}
          </>
        )}

        {camposDaAba.map(c => {
          const itens = contagem(qs, f, ctx, c.chave)
          return (
            <div key={c.chave} className="fgrupo">
              {camposDaAba.length > 1 && <h4>{c.rotulo}</h4>}
              {itens.length === 0 ? (
                <p className="muted fine">Sem opções ainda. Este campo se preenche ao importar as questões.</p>
              ) : (
                itens.map(([v, n]) => (
                  <label className={'fitem' + (n === 0 ? ' zero' : '')} key={v}>
                    <input type="checkbox" checked={(f.sel[c.chave] ?? []).includes(v)} onChange={() => alternar(c.chave, v)} />
                    <span>{v}</span><em>{n}</em>
                  </label>
                ))
              )}
            </div>
          )
        })}
      </div>

      <div className="fativos">
        {chips.length === 0 && <span className="muted fine">Nenhum filtro ativo: todas as questões.</span>}
        {chips.map(c => (
          <button key={c.id} className="fchip" onClick={c.tirar} title="Remover filtro">{c.rotulo} ×</button>
        ))}
        {chips.length > 0 && <button className="fchip" onClick={() => setF(VAZIO)}>Limpar tudo</button>}
      </div>

      <div className="fbar">
        <span><b>{total}</b> {total === 1 ? 'questão encontrada' : 'questões encontradas'}</span>
        <button className="btn lg" onClick={onResolver} disabled={!total}>Resolver questões</button>
      </div>
    </div>
  )
}