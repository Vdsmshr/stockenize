import { useEffect, useRef, useState } from 'react'
import { Button, Icon } from './Button'

export interface CopyableIdentifierProps {
  value: string
  displayValue?: string
  label?: string
  copyLabel?: string
  copiedLabel?: string
  disabled?: boolean
  onCopy?: (value: string) => void | Promise<void>
  className?: string
}

/** Truncated account/contract/transaction label with full-value clipboard copying. */
export function CopyableIdentifier({ value, displayValue, label, copyLabel = 'Copy', copiedLabel = 'Copied', disabled = false, onCopy, className = '' }: CopyableIdentifierProps) {
  const [feedback, setFeedback] = useState<{ value: string; status: 'idle' | 'copying' | 'copied' | 'error' }>({ value, status: 'idle' })
  const state = feedback.value === value ? feedback.status : 'idle'
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(false)
  const requestId = useRef(0)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; clearTimeout(timer.current) }
  }, [])
  useEffect(() => { requestId.current += 1; clearTimeout(timer.current) }, [value])
  async function copy() {
    const request = ++requestId.current
    setFeedback({ value, status: 'copying' })
    clearTimeout(timer.current)
    try {
      if (onCopy) await onCopy(value)
      else {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
        await navigator.clipboard.writeText(value)
      }
      if (!mounted.current || requestId.current !== request) return
      setFeedback({ value, status: 'copied' })
      timer.current = setTimeout(() => { if (mounted.current && requestId.current === request) setFeedback({ value, status: 'idle' }) }, 2000)
    } catch {
      if (mounted.current && requestId.current === request) setFeedback({ value, status: 'error' })
    }
  }
  return (
    <div className={`flex min-w-0 flex-wrap items-center gap-space-xs rounded-md bg-surface-container-low px-space-sm py-1 ${className}`}>
      <div className="min-w-0 flex-1 font-label-mono-sm text-label-mono-sm text-on-surface-variant">{label && <span className="mr-1">{label}</span>}<code title={value} className="break-all font-mono text-on-surface">{displayValue ?? value}</code></div>
      <Button variant="ghost" size="compact" disabled={disabled || !value || state === 'copying'} aria-label={`${copyLabel} ${label ?? 'identifier'}`} onClick={copy} leadingIcon={<Icon name={state === 'copied' ? 'check' : 'content_copy'} className="text-body-md" />}>
        {state === 'copied' ? copiedLabel : copyLabel}
      </Button>
      <span role="status" className={state === 'error' ? 'w-full font-body-sm text-body-sm text-error' : 'sr-only'}>{state === 'error' ? 'Could not copy. Please try again.' : state === 'copied' ? copiedLabel : ''}</span>
    </div>
  )
}
