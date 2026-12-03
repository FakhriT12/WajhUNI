import './globals.css'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'WajhUni',
  description: 'Verified student insights and university ratings across Tunisia.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50 text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <nav
            aria-label="Main navigation"
            className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 items-center text-xl font-bold tracking-tight text-slate-950"
            >
              WajhUni
            </Link>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:text-sm">
              Submit Review (Soon)
            </span>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-4 text-xs text-slate-500 sm:px-6">
            WajhUni — Student-verified campus insights in Tunisia.
          </div>
        </footer>
      </body>
    </html>
  )
}