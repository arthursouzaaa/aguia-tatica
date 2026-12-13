'use client'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

// m = alternativa marcada (0 a 3), usada na sincronização com a conta
export type Resp = { q: number; materia: string; ok: boolean; t: number; m?: number; d?: number }

const listeners = new Set<() => void>()
const cache = new Map<string, { raw: string | null; val: unknown }>()

function read<T>(key: string, init: T): T {
  let raw: string | null = null
  try { raw = localStorage.getItem(key) } catch {}
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.val as T
  let val = init
  try { if (raw) val = JSON.parse(raw) as T } catch {}
  cache.set(key, { raw, val })
  return val
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener('storage', cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', cb)
  }
}

export function useLS<T>(key: string, init: T) {
  const [base] = useState(() => init)
  const v = useSyncExternalStore(subscribe, () => read(key, base), () => base)

  const set = useCallback((next: T | ((prev: T) => T)) => {
    const prev = read(key, base)
    const val = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
    try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
    listeners.forEach(l => l())
  }, [key, base])

  return [v, set] as const
}

// Hora atual, atualizada a cada 30 s (para os cards que vencem com a página aberta)
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}