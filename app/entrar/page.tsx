'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function Entrar() {
  const router = useRouter()
  const [modo, setModo] = useState<'entrar' | 'criar'>('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [maior, setMaior] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    const sb = supabase()

    if (modo === 'entrar') {
      const { error } = await sb.auth.signInWithPassword({ email, password: senha })
      if (error) setMsg({ ok: false, texto: 'E-mail ou senha incorretos, ou o e-mail ainda não foi confirmado.' })
      else router.push('/')
    } else {
      const { data, error } = await sb.auth.signUp({
        email,
        password: senha,
        options: {
          data: { nome, maior_de_18: true },
          emailRedirectTo: `${window.location.origin}/entrar`,
        },
      })
      if (error) setMsg({ ok: false, texto: 'Não foi possível criar a conta. Confira os dados (senha com no mínimo 8 caracteres).' })
      else if (data.session) router.push('/')
      else setMsg({ ok: true, texto: 'Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.' })
    }
    setBusy(false)
  }

  const trocar = (m: 'entrar' | 'criar') => { setModo(m); setMsg(null) }

  return (
    <div className="authwrap">
      <div className="authside">
        <h1>Constância vence talento.</h1>
        <p>Crie sua conta e acompanhe sua evolução matéria por matéria.</p>
        <ul>
          <li>Desempenho por matéria, sempre atualizado</li>
          <li>Cards que voltam na hora certa</li>
          <li>Questões comentadas, uma a uma</li>
        </ul>
      </div>

      <div className="auth panel">
        <h2>{modo === 'entrar' ? 'Entrar' : 'Criar conta'}</h2>
        <p className="muted">{modo === 'entrar' ? 'Acesse sua conta para continuar.' : 'Leva menos de um minuto.'}</p>

        <form onSubmit={enviar}>
          {modo === 'criar' && (
            <label>Nome
              <input value={nome} onChange={e => setNome(e.target.value)} required autoComplete="name" />
            </label>
          )}
          <label>E-mail
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required minLength={8}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} />
          </label>

          {modo === 'criar' && (
            <label className="check">
              <input type="checkbox" checked={maior} onChange={e => setMaior(e.target.checked)} required />
              <span>Declaro que tenho 18 anos ou mais e li os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.</span>
            </label>
          )}

          {msg && <div className={'msg ' + (msg.ok ? 'ok' : 'erro')} role="alert">{msg.texto}</div>}
          <button className="btn lg" disabled={busy || (modo === 'criar' && !maior)}>
            {busy ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        <p className="muted troca">
          {modo === 'entrar' ? 'Ainda não tem conta? ' : 'Já tem conta? '}
          <button type="button" onClick={() => trocar(modo === 'entrar' ? 'criar' : 'entrar')}>
            {modo === 'entrar' ? 'Criar conta' : 'Entrar'}
          </button>
        </p>
      </div>
    </div>
  )
}