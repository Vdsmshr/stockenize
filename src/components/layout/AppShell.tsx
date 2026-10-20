import type { ReactNode } from 'react'

export interface AppShellProps {
  children: ReactNode
  topBar?: ReactNode
  bottomTabBar?: ReactNode
}

export default function AppShell({
  children,
  topBar,
  bottomTabBar,
}: AppShellProps) {
  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-surface-dim">
      <div className="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-surface text-on-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] md:aspect-[9/21] md:w-auto md:max-w-full">
        {topBar != null && <div className="shrink-0">{topBar}</div>}

        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain" tabIndex={0}>
          {children}
        </main>

        {bottomTabBar != null && (
          <div className="shrink-0">{bottomTabBar}</div>
        )}
      </div>
    </div>
  )
}
