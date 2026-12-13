'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { useUser } from '@/lib/useUser'

const LINKS = [['/', 'Início'], ['/questoes', 'Questões'], ['/cards', 'Cards'], ['/perfil', 'Meu perfil']]

export default function Nav() {
  const path = usePathname()
  const { user, loading } = useUser()
  const inicial = String(user?.user_metadata?.nome ?? user?.email ?? '?').charAt(0).toUpperCase()

  return (
    <header className="nav">
      <div className="wrap navin">
        <Link href="/" className="brand">
          <svg width="30" height="30" viewBox="0 0 32 32"><path d="M2 8c6 0 10 3 14 9 4-6 8-9 14-9-3 5-5 8-6 12l-5 5-3-4-3 4-5-5C7 16 5 13 2 8z" fill="#e6b64c" /></svg>
          Águia Tática
        </Link>
        <nav>
          {LINKS.map(([h, t]) => <Link key={h} href={h} className={path === h ? 'on' : ''}>{t}</Link>)}
        </nav>
        <div className="navuser">
          {!loading && (user ? (
            <>
              <span className="avatar" title={user.email ?? ''}>{inicial}</span>
              <button className="btn ghost sm" onClick={() => supabase().auth.signOut()}>Sair</button>
            </>
          ) : (
            <Link href="/entrar" className="btn sm">Entrar</Link>
          ))}
        </div>
      </div>
    </header>
  )
}