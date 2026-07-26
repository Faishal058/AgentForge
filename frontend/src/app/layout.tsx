import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AgentForge — Developer-First AI Agent Builder',
  description: 'Linear 8-Step Wizard to build, translate, and deploy production AI agents onto Lyzr Cloud Infrastructure.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-darkBg text-textMain min-h-screen flex flex-col font-sans antialiased selection:bg-brandPrimary selection:text-white">
        {children}
      </body>
    </html>
  )
}
