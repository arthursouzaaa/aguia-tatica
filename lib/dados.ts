'use client'
import { useEffect, useState } from 'react'
import { supabase } from './supabase/client'
import { CARDS, MATERIAS, QUESTOES, type Card, type Questao } from './data'

export type Conteudo = { materias: string[]; questoes: Questao[]; cards: Card[]; origem: 'banco' | 'local' }
export type Estat = { total: number; acertos: number }
export type Detalhe = { total: number; acertos: number; tempo_medio_ms: number; alternativas: Record<string, number> }

const LOCAL: Conteudo = { materias: MATERIAS, questoes: QUESTOES, cards: CARDS, origem: 'local' }
const VAZIO: Conteudo = { materias: [], questoes: [], cards: [], origem: 'local' }

type Mat = { nome: string } | { nome: string }[] | null
type QRow = {
  id: number; enunciado: string; alternativas: string[]; correta: number; comentario: string | null
  assunto: string | null; banca: string | null; ano: number | null; orgao: string | null; cargo: string | null
  area: string | null; escolaridade: string | null; formacao: string | null; regiao: string | null
  tipo: string | null; anulada: boolean | null; desatualizada: boolean | null; materias: Mat
}
type CRow = { id: number; frente: string; verso: string; materias: Mat }
const nomeDe = (m: Mat) => (Array.isArray(m) ? m[0]?.nome : m?.nome) ?? ''

const COLUNAS = 'id, enunciado, alternativas, correta, comentario, assunto, banca, ano, orgao, cargo, area, escolaridade, formacao, regiao, tipo, anulada, desatualizada, materias(nome)'

let cache: Promise<Conteudo> | undefined

// Busca uma vez e reaproveita. Se o banco falhar, usa o conteúdo local.
export function carregar(): Promise<Conteudo> {
  cache ??= (async (): Promise<Conteudo> => {
    try {
      const sb = supabase()
      const [m, q, c] = await Promise.all([
        sb.from('materias').select('nome').order('id'),
        sb.from('questoes').select(COLUNAS).order('id'),
        sb.from('cards').select('id, frente, verso, materias(nome)').order('id'),
      ])
      if (m.error || q.error || c.error || !q.data?.length) return LOCAL
      return {
        origem: 'banco',
        materias: (m.data as unknown as { nome: string }[]).map(x => x.nome),
        questoes: (q.data as unknown as QRow[]).map(x => ({
          id: x.id, materia: nomeDe(x.materias), enunciado: x.enunciado, alt: x.alternativas,
          certa: x.correta, comentario: x.comentario ?? '',
          assunto: x.assunto ?? undefined, banca: x.banca ?? undefined, ano: x.ano ?? undefined,
          orgao: x.orgao ?? undefined, cargo: x.cargo ?? undefined, area: x.area ?? undefined,
          escolaridade: x.escolaridade ?? undefined, formacao: x.formacao ?? undefined, regiao: x.regiao ?? undefined,
          tipo: x.tipo === 'certo_errado' ? 'certo_errado' : 'multipla',
          anulada: x.anulada ?? false, desatualizada: x.desatualizada ?? false,
        })),
        cards: (c.data as unknown as CRow[]).map(x => ({
          id: x.id, materia: nomeDe(x.materias), frente: x.frente, verso: x.verso,
        })),
      }
    } catch {
      return LOCAL
    }
  })()
  return cache
}

export function useConteudo() {
  const [c, setC] = useState<Conteudo>(VAZIO)
  const [carregando, setCarregando] = useState(true)
  useEffect(() => {
    let vivo = true
    carregar().then(x => {
      if (vivo) { setC(x); setCarregando(false) }
    })
    return () => { vivo = false }
  }, [])
  return { ...c, carregando }
}

// Estatísticas gerais (todas as questões), usadas no filtro de dificuldade
let cacheStats: Promise<Map<number, Estat>> | undefined

export function carregarStats(): Promise<Map<number, Estat>> {
  cacheStats ??= (async () => {
    const vazio = new Map<number, Estat>()
    try {
      const { data, error } = await supabase().rpc('estatisticas_questoes')
      if (error || !data) return vazio
      const linhas = data as { questao_id: number; total: number; acertos: number }[]
      return new Map(linhas.map(x => [x.questao_id, { total: Number(x.total), acertos: Number(x.acertos) }] as [number, Estat]))
    } catch {
      return vazio
    }
  })()
  return cacheStats
}

export function useStatsGerais() {
  const [m, setM] = useState<Map<number, Estat>>(() => new Map())
  useEffect(() => {
    let vivo = true
    carregarStats().then(x => { if (vivo) setM(x) })
    return () => { vivo = false }
  }, [])
  return m
}

// Estatísticas detalhadas de uma questão (painel pós-resposta)
export async function estatQuestao(id: number): Promise<Detalhe | null> {
  try {
    const { data, error } = await supabase().rpc('estatisticas_questao', { qid: id })
    if (error || !data) return null
    return data as Detalhe
  } catch {
    return null
  }
}