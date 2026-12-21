import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'

const MAIN_CONTENT_ID = 'main-content'

interface AppLayoutProps {
  activePath: string
  children: ReactNode
}

/** Page shell shared by every screen: side menu plus a scrolling main area. */
export function AppLayout({ activePath, children }: AppLayoutProps) {
  return (
    <div className="min-h-dvh bg-background tablet:flex">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-nav focus:bg-card focus:px-4 focus:py-2 focus:font-semibold focus:text-primary focus:shadow"
      >
        Skip to content
      </a>
      <Sidebar activePath={activePath} />
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 pt-6 pb-10 outline-none tablet:px-10 tablet:pt-8 tablet:pb-12"
      >
        {children}
      </main>
    </div>
  )
}
