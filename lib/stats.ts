import type { Resp } from './store'

export const META = 10

const dia = (t: number) => {
  const d = new Date(t)
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

export const pct = (a: Resp[]) => (a.length ? Math.round((a.filter(r => r.ok).length / a.length) * 100) : 0)

export function hoje(rs: Resp[], now: number) {
  const k = dia(now)
  return rs.filter(r => dia(r.t) === k).length
}

export function sequencia(rs: Resp[], now: number) {
  const dias = new Set(rs.map(r => dia(r.t)))
  const d = new Date(now)
  if (!dias.has(dia(d.getTime()))) d.setDate(d.getDate() - 1)
  let n = 0
  while (dias.has(dia(d.getTime()))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function ultimos7(rs: Resp[], now: number) {
  const letras = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
  const out: { rotulo: string; total: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const x = new Date(now)
    x.setDate(x.getDate() - i)
    const k = dia(x.getTime())
    out.push({ rotulo: letras[x.getDay()], total: rs.filter(r => dia(r.t) === k).length })
  }
  return out
}

// resultado da última resposta de cada questão (true = acertou)
export function ultimaPorQuestao(rs: Resp[]) {
  const m = new Map<number, boolean>()
  rs.forEach(r => m.set(r.q, r.ok))
  return m
}