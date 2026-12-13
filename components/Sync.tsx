'use client'
import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useUser } from '@/lib/useUser'
import { useLS, Resp } from '@/lib/store'
import { carregar } from '@/lib/dados'

type RespRow = { questao_id: number; marcada: number; acertou: boolean; tempo_ms: number | null; criada_em: string }
type RevRow = { card_id: number; proxima_revisao: string }
type Resultado = { error: { message: string } | null }

function lerLS<T>(k: string, init: T): T {
  try {
    const x = localStorage.getItem(k)
    return x ? (JSON.parse(x) as T) : init
  } catch {
    return init
  }
}

const linhaResp = (uid: string, x: Resp) => ({
  user_id: uid, questao_id: x.q, marcada: x.m ?? -1, acertou: x.ok,
  tempo_ms: x.d ?? null, criada_em: new Date(x.t).toISOString(),
})
const OPCOES_RESP = { onConflict: 'user_id,questao_id,criada_em', ignoreDuplicates: true }

export default function Sync() {
  const { user } = useUser()
  const uid = user?.id
  const [rs, setRs] = useLS<Resp[]>('at:resp', [])
  const [due, setDue] = useLS<Record<number, number>>('at:due', {})

  const pronto = useRef(false)
  const logado = useRef(false)
  const ultimo = useRef(0)
  const conhecidos = useRef(new Map<number, number>())

  // 1) Ao entrar: baixa o que está na conta, envia o que só existe aqui e junta tudo
  useEffect(() => {
    pronto.current = false
    if (!uid) {
      // saiu da conta: limpa o progresso local (ele continua salvo na conta)
      if (logado.current) {
        logado.current = false
        setRs([])
        setDue({})
      }
      return
    }
    logado.current = true
    let cancelado = false

    ;(async () => {
      const sb = supabase()
      const cont = await carregar()
      const [r, d] = await Promise.all([
        // últimas 1000 respostas (limite padrão da API; paginamos quando for preciso)
        sb.from('respostas').select('questao_id, marcada, acertou, tempo_ms, criada_em').order('criada_em', { ascending: false }).range(0, 999),
        sb.from('revisoes_cards').select('card_id, proxima_revisao'),
      ])
      if (cancelado || r.error || d.error) return

      // respostas
      const materia = new Map(cont.questoes.map(q => [q.id, q.materia]))
      const doServidor: Resp[] = ((r.data ?? []) as unknown as RespRow[]).map(x => ({
        q: x.questao_id, materia: materia.get(x.questao_id) ?? '', ok: x.acertou, t: Date.parse(x.criada_em),
        m: x.marcada >= 0 ? x.marcada : undefined, d: x.tempo_ms ?? undefined,
      }))
      const chaves = new Set(doServidor.map(x => `${x.q}:${x.t}`))
      const novas = lerLS<Resp[]>('at:resp', []).filter(x => !chaves.has(`${x.q}:${x.t}`))
      if (novas.length) {
        const { error } = await sb.from('respostas').upsert(novas.map(x => linhaResp(uid, x)), OPCOES_RESP)
        if (error) { console.error('Sync respostas:', error.message); return }
      }

      // revisões de cards (em conflito, vale o que já está na conta)
      const srv: Record<number, number> = {}
      ;((d.data ?? []) as unknown as RevRow[]).forEach(x => { srv[x.card_id] = Date.parse(x.proxima_revisao) })
      const locais = lerLS<Record<string, number>>('at:due', {})
      const soLocal = Object.entries(locais).filter(([id]) => !(Number(id) in srv))
      if (soLocal.length) {
        const { error } = await sb.from('revisoes_cards').upsert(
          soLocal.map(([id, v]) => ({ user_id: uid, card_id: Number(id), proxima_revisao: new Date(v).toISOString() })),
          { onConflict: 'user_id,card_id' },
        )
        if (error) { console.error('Sync cards:', error.message); return }
      }
      if (cancelado) return

      const todas = [...doServidor, ...novas].sort((a, b) => a.t - b.t)
      const mesclado: Record<number, number> = { ...locais, ...srv }
      ultimo.current = todas.length ? todas[todas.length - 1].t : 0
      conhecidos.current = new Map(Object.entries(mesclado).map(([k, v]) => [Number(k), v] as [number, number]))
      pronto.current = true
      setRs(todas)
      setDue(mesclado)
    })()

    return () => { cancelado = true }
  }, [uid, setRs, setDue])

  // 2) Depois disso: cada resposta nova vai para a conta
  useEffect(() => {
    if (!uid || !pronto.current) return
    const novas = rs.filter(x => x.t > ultimo.current)
    if (!novas.length) return
    const antes = ultimo.current
    ultimo.current = Math.max(...novas.map(x => x.t))
    supabase()
      .from('respostas')
      .upsert(novas.map(x => linhaResp(uid, x)), OPCOES_RESP)
      .then(({ error }: Resultado) => {
        if (error) { console.error('Sync respostas:', error.message); ultimo.current = antes }
      })
  }, [rs, uid])

  // 3) E cada revisão de card também
  useEffect(() => {
    if (!uid || !pronto.current) return
    const mudou = Object.entries(due).filter(([id, v]) => conhecidos.current.get(Number(id)) !== v)
    if (!mudou.length) return
    mudou.forEach(([id, v]) => conhecidos.current.set(Number(id), v))
    supabase()
      .from('revisoes_cards')
      .upsert(
        mudou.map(([id, v]) => ({ user_id: uid, card_id: Number(id), proxima_revisao: new Date(v).toISOString() })),
        { onConflict: 'user_id,card_id' },
      )
      .then(({ error }: Resultado) => {
        if (error) {
          console.error('Sync cards:', error.message)
          mudou.forEach(([id]) => conhecidos.current.delete(Number(id)))
        }
      })
  }, [due, uid])

  return null
}