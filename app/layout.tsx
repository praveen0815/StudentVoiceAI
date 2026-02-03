import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'college complaint',
  description: 'Created AI-powered campus complaint management',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
