import { Component } from 'react'
import type { ReactNode } from 'react'
import AppShell from './AppShell'
import { Button, NoticePanel } from '../ui'

export class RouteErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <AppShell><div className="flex flex-col gap-space-md p-gutter-mobile">
      <NoticePanel variant="error" title="Stockenize could not open this page">Reload to recover the current page and check any pending requests.</NoticePanel>
      <Button onClick={() => window.location.reload()}>Reload page</Button>
      <a className="inline-flex min-h-11 items-center text-primary underline" href="/">Go to Stockenize</a>
    </div></AppShell>
  }
}
