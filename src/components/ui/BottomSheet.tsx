import { useEffect, useId, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Button, Icon } from './Button'

export interface BottomSheetProps {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  returnFocus?: RefObject<HTMLElement | null>
  children: ReactNode
}

/** Native modal semantics provide focus trapping, Escape, and focus restoration. */
export function BottomSheet({ open, title, description, onClose, returnFocus, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={onClose} onClose={() => { onClose(); returnFocus?.current?.focus({ preventScroll: true }) }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[85dvh] w-full max-w-lg overflow-hidden rounded-t-xl border border-border-brand bg-surface p-0 text-on-surface backdrop:bg-scrim open:flex open:flex-col">
      <div className="flex min-h-0 flex-col" onClick={event => event.stopPropagation()}>
        <div className="mx-auto mt-space-sm h-1 w-10 shrink-0 rounded-full bg-outline-variant" />
        <header className="flex shrink-0 items-start gap-space-sm px-space-md pb-space-md pt-space-sm">
          <div className="min-w-0 flex-1"><h2 id={titleId} className="font-headline-sm text-headline-sm">{title}</h2>{description && <p id={descriptionId} className="mt-space-xs font-body-sm text-body-sm text-on-surface-variant">{description}</p>}</div>
          <Button size="icon" variant="ghost" aria-label="Close panel" onClick={onClose}><Icon name="close" /></Button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-space-md pb-[max(var(--spacing-space-lg),env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </dialog>
  )
}
