import type { Metadata, Viewport } from 'next'
import { Suspense, type ReactNode } from 'react'
import Carregando from '@/components/Carregando'
import ClientRoot from '@/components/ClientRoot'
import '@/styles/portal.css'
import '@/styles/app.css'
import '@/styles/impressao.css'

export const metadata: Metadata = {
  title: 'Portal Argent',
  icons: { icon: { url: '/emblema.svg', type: 'image/svg+xml' } },
}
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0E0C0B',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,600&family=JetBrains+Mono:wght@400;700&family=Lora:ital,wght@0,400;0,600;1,400&display=swap"
        />
      </head>
      <body>
        <div id="app">
          {/* useSearchParams (Arquivos, MobileNav) pede um limite de Suspense no build */}
          <Suspense fallback={<Carregando />}>
            <ClientRoot>{children}</ClientRoot>
          </Suspense>
        </div>
        <noscript>
          <p className="pa carregando">O Portal Argent precisa de JavaScript para abrir o slipgate.</p>
        </noscript>
      </body>
    </html>
  )
}
