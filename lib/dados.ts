'use client'
import { useEffect, useState } from 'react'
import { supabase } from './supabase/client'
import { CARDS, MATERIAS, QUESTOES, type Card, type Questao } from './data'

export type Conteudo = { materias: string[]; questoes: Questao[]; cards: Card[]; origem: 'banco' | 'local' }

const LOCAL: Conteudo = { materias: MATERIAS, questoes: QUESTOES, cards: CARDS, origem: 'local' }
const VAZIO: Conteudo = { materias: [], questoes: [], cards: [], origem: 'local' }

type Mat = { nome: string } | { nome: string }[] | null
type QRow = { id: number; enunciado: string; alternativas: string[]; correta: number; comentario: string | null; materias: Mat }
type CRow = { id: number; frente: string; verso: string; materias: Mat }
const nomeDe = (m: Mat) => (Array.isArray(m) ? m[0]?.nome : m?.nome) ?? ''

let cache: Promise<Conteudo> | undefined

// Busca uma vez e reaproveita. Se o banco falhar, usa o conteúdo local.
export function carregar(): Promise<Conteudo> {
  cache ??= (async (): Promise<Conteudo> => {
    try {
      const sb = supabase()
      const [m, q, c] = await Promise.all([
        sb.from('materias').select('nome').order('id'),
        sb.from('questoes').select('id, enunciado, alternativas, correta, comentario, materias(nome)').order('id'),
        sb.from('cards').select('id, frente, verso, materias(nome)').order('id'),
      ])
      if (m.error || q.error || c.error || !q.data?.length) return LOCAL
      return {
        origem: 'banco',
        materias: (m.data as unknown as { nome: string }[]).map(x => x.nome),
        questoes: (q.data as unknown as QRow[]).map(x => ({
          id: x.id, materia: nomeDe(x.materias), enunciado: x.enunciado,
          alt: x.alternativas, certa: x.correta, comentario: x.comentario ?? '',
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