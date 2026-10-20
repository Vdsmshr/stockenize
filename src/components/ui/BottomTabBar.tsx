import type { ReactNode } from 'react'
import { Icon } from './Button'

export interface BottomTabItem {
  id: string
  label: string
  icon: string | ReactNode
  disabled?: boolean
}

export interface BottomTabBarProps {
  items: readonly BottomTabItem[]
  activeId: string
  onChange: (id: string) => void
  label?: string
  className?: string
}

/** Shell slot content; AppShell owns the bottom safe-area inset. */
export function BottomTabBar({ items, activeId, onChange, label = 'Main navigation', className = '' }: BottomTabBarProps) {
  return (
    <nav aria-label={label} className={`flex shrink-0 items-stretch border-t border-divider bg-surface-container-lowest/95 px-space-xs py-space-sm ${className}`}>
      {items.map(item => (
        <button key={item.id} type="button" aria-current={activeId === item.id ? 'page' : undefined} disabled={item.disabled}
          onClick={() => onChange(item.id)}
          className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 py-1 transition-colors active:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40 ${activeId === item.id ? 'text-primary' : 'text-on-surface-variant'}`}>
          {typeof item.icon === 'string' ? <Icon name={item.icon} className="text-headline-md" /> : item.icon}
          <span className="max-w-full truncate font-label-mono-sm text-label-mono-sm">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
