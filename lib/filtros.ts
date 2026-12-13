import type { Questao } from './data'
import type { Estat } from './dados'
import type { Resp } from './store'

export type Filtros = { sel: Record<string, string[]>; busca: string; opcoes: string[] }
export type Ctx = { feitas: Map<number, { ok: number; erro: number }>; fav: number[]; stats: Map<number, Estat> }

export const VAZIO: Filtros = { sel: {}, busca: '', opcoes: [] }

export const ABAS: [string, string][] = [
  ['assunto', 'Matéria e assunto'], ['banca', 'Banca'], ['orgao', 'Órgão e cargo'], ['ano', 'Ano'],
  ['area', 'Área (carreira)'], ['escolaridade', 'Escolaridade'], ['formacao', 'Formação'], ['regiao', 'Região'],
  ['enunciado', 'Enunciados'], ['opcoes', 'Opções'],
]

export const CAMPOS: { chave: string; rotulo: string; aba: string; get: (q: Questao) => string | undefined }[] = [
  { chave: 'materia', rotulo: 'Matéria', aba: 'assunto', get: q => q.materia },
  { chave: 'assunto', rotulo: 'Assunto', aba: 'assunto', get: q => q.assunto },
  { chave: 'banca', rotulo: 'Banca', aba: 'banca', get: q => q.banca },
  { chave: 'orgao', rotulo: 'Órgão', aba: 'orgao', get: q => q.orgao },
  { chave: 'cargo', rotulo: 'Cargo', aba: 'orgao', get: q => q.cargo },
  { chave: 'ano', rotulo: 'Ano', aba: 'ano', get: q => (q.ano ? String(q.ano) : undefined) },
  { chave: 'area', rotulo: 'Área', aba: 'area', get: q => q.area },
  { chave: 'escolaridade', rotulo: 'Escolaridade', aba: 'escolaridade', get: q => q.escolaridade },
  { chave: 'formacao', rotulo: 'Formação', aba: 'formacao', get: q => q.formacao },
  { chave: 'regiao', rotulo: 'Região', aba: 'regiao', get: q => q.regiao },
]

export const OPCOES: { titulo: string; itens: [string, string][] }[] = [
  { titulo: 'Solução da questão', itens: [['comentadas', 'Somente comentadas']] },
  { titulo: 'Dificuldade da questão', itens: [['dif:Muito fácil', 'Muito fácil'], ['dif:Fácil', 'Fácil'], ['dif:Média', 'Média'], ['dif:Difícil', 'Difícil'], ['dif:Muito difícil', 'Muito difícil']] },
  { titulo: 'Tipo de questão', itens: [['tipo:multipla', 'Múltipla escolha'], ['tipo:certo_errado', 'Certo ou Errado']] },
  { titulo: 'Gabarito da questão', itens: [['gab:certo', 'CERTO'], ['gab:errado', 'ERRADO']] },
  { titulo: 'Resoluções e acertos', itens: [['rem:acertei', 'Remover as que acertei'], ['rem:errei', 'Remover as que errei'], ['rem:resolvi', 'Remover as que resolvi'], ['rem:naoresolvi', 'Remover as que não resolvi']] },
  { titulo: 'Outras características', itens: [['rem:anuladas', 'Remover anuladas'], ['rem:desatualizadas', 'Remover desatualizadas'], ['rem:semassunto', 'Remover sem classificação por assunto']] },
  { titulo: 'Suas atividades', itens: [['fav', 'Somente favoritas']] },
]

export function feitasDe(rs: Resp[]) {
  const m = new Map<number, { ok: number; erro: number }>()
  rs.forEach(r => {
    const x = m.get(r.q) ?? { ok: 0, erro: 0 }
    if (r.ok) x.ok++
    else x.erro++
    m.set(r.q, x)
  })
  return m
}

// Dificuldade pelo acerto geral. Exige amostra mínima para não classificar no escuro.
export function dificuldade(s?: Estat) {
  if (!s || s.total < 5) return 'Sem dados'
  const p = (s.acertos / s.total) * 100
  return p >= 80 ? 'Muito fácil' : p >= 60 ? 'Fácil' : p >= 40 ? 'Média' : p >= 20 ? 'Difícil' : 'Muito difícil'
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const com = (o: string[], pre: string) => o.filter(x => x.startsWith(pre)).map(x => x.slice(pre.length))

// "ignorar" desconsidera um campo (usado para contar as opções daquele campo)
export function passa(q: Questao, f: Filtros, c: Ctx, ignorar?: string): boolean {
  for (const campo of CAMPOS) {
    if (campo.chave === ignorar) continue
    const sel = f.sel[campo.chave]
    if (sel?.length && !sel.includes(campo.get(q) ?? '')) return false
  }
  if (f.busca.trim() && !norm(q.enunciado).includes(norm(f.busca.trim()))) return false

  const o = f.opcoes
  const dif = com(o, 'dif:')
  if (dif.length && !dif.includes(dificuldade(c.stats.get(q.id)))) return false
  const tipos = com(o, 'tipo:')
  if (tipos.length && !tipos.includes(q.tipo ?? 'multipla')) return false
  const gabs = com(o, 'gab:')
  if (gabs.length && (q.tipo !== 'certo_errado' || !gabs.includes(q.certa === 0 ? 'certo' : 'errado'))) return false

  const feita = c.feitas.get(q.id)
  if (o.includes('comentadas') && !q.comentario) return false
  if (o.includes('fav') && !c.fav.includes(q.id)) return false
  if (o.includes('rem:acertei') && feita && feita.ok > 0) return false
  if (o.includes('rem:errei') && feita && feita.erro > 0) return false
  if (o.includes('rem:resolvi') && feita) return false
  if (o.includes('rem:naoresolvi') && !feita) return false
  if (o.includes('rem:anuladas') && q.anulada) return false
  if (o.includes('rem:desatualizadas') && q.desatualizada) return false
  if (o.includes('rem:semassunto') && !q.assunto) return false
  return true
}

// Valores de um campo com a contagem de questões que sobram (considerando os outros filtros)
export function contagem(qs: Questao[], f: Filtros, c: Ctx, chave: string): [string, number][] {
  const campo = CAMPOS.find(x => x.chave === chave)
  if (!campo) return []
  const m = new Map<string, number>()
  qs.forEach(q => {
    const v = campo.get(q)
    if (!v) return
    m.set(v, (m.get(v) ?? 0) + (passa(q, f, c, chave) ? 1 : 0))
  })
  return [...m.entries()].sort((a, b) => (chave === 'ano' ? b[0].localeCompare(a[0]) : a[0].localeCompare(b[0], 'pt-BR')))
}