import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Fuente única de funciones',
  description:
    'Una cancelación entra una sola vez y los dos agentes, WhatsApp y voz, dejan de ofrecerla sin que nadie los toque.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
