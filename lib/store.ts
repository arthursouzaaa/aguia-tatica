'use client'
import { useEffect, useState } from 'react'

export type Resp = { q: number; materia: string; ok: boolean; t: number }

export function useLS<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try { const x = localStorage.getItem(key); if (x) setV(JSON.parse(x)) } catch {}
    setReady(true)
  }, [key])
  useEffect(() => { if (ready) localStorage.setItem(key, JSON.stringify(v)) }, [key, v, ready])
  return [v, setV, ready] as const
}