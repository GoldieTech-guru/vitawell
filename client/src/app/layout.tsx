import type { Metadata } from 'next'
import { AuthProvider } from '@/store/AuthContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'VitaWell - Health & Wellness Ecosystem',
  description: 'Your complete health and wellness platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  )
}