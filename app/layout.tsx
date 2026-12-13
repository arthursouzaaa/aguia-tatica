import type { Metadata } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import Sync from '@/components/Sync'
import './globals.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--fd' })
const body = Instrument_Sans({ subsets: ['latin'], variable: '--fb' })

export const metadata: Metadata = { title: 'Águia Tática', description: 'Questões, cards e desempenho para concursos policiais.' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>
        <Sync />
        <Nav />
        <main className="wrap">{children}</main>
        <Footer />
      </body>
    </html>
  )
}