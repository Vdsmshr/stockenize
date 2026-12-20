import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { friendlyError } from '../../services/errors'
import { complete, hasCompleted } from '../../utils/onboarding'

const steps = [
  ['greeting', 'Your profile', 'Open your profile to change your display name or photo and manage your test wallet.'],
  ['cash', 'Available cash', 'See the cash available for your next purchase.'],
  ['overview', 'Account overview', 'See your cash and the current value of the equities in your portfolio.'],
  ['funding', 'Add funds', 'Open funding to see the funding methods available for this account.'],
  ['market', 'Market snapshot', 'Select an equity to see its price and details.'],
  ['holdings', 'Your holdings', 'See the equities you hold and open the full portfolio.'],
  ['recent-activity', 'Recent activity', 'Open a transaction to see its status and receipt.'],
  ['navigation', 'Main navigation', 'Switch between Home, Market, Portfolio, Activity, and Profile.'],
] as const

export function HomeTutorial({ userId, replay, completed, onComplete }: { userId: string; replay: boolean; completed: boolean; onComplete: () => Promise<void> }) {
  const key = `stockenize:tutorial:${userId}`
  const [open, setOpen] = useState(() => replay || (!completed && !hasCompleted(key)))
  const [syncError, setSyncError] = useState("")
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState<DOMRect>()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [target, heading, copy] = steps[index]

  useEffect(() => {
    const modal = dialog.current
    if (!open || !modal) return
    const trigger = document.activeElement
    modal.showModal()
    return () => {
      modal.close()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const element = document.querySelector<HTMLElement>(`[data-tour="${target}"]`)
    if (!element) return
    const main = element.closest('main')
    const scroll = main?.style.overflowY
    element.scrollIntoView({ block: 'center', behavior: 'instant' })
    if (main) main.style.overflowY = 'hidden'
    const measure = () => setRect(element.getBoundingClientRect())
    const frame = requestAnimationFrame(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    document.addEventListener('scroll', measure, true)
    title.current?.focus({ preventScroll: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
      if (main) main.style.overflowY = scroll ?? ''
    }
  }, [open, target])

  function finish() {
    complete(key)
    setOpen(false)
    void onComplete().catch(error => setSyncError(friendlyError(error)))
  }

  if (!open) return syncError ? <p role="status" className="text-body-sm text-error">Tutorial progress was saved on this device. {syncError}</p> : null
  const showAtTop = rect && rect.top > window.innerHeight * 0.49
  return <dialog ref={dialog} aria-labelledby="tour-heading" aria-describedby="tour-copy"
    onCancel={event => { event.preventDefault(); finish() }}
    className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-on-surface backdrop:bg-transparent">
    {rect && <div aria-hidden="true" className="pointer-events-none fixed rounded-md ring-2 ring-primary"
      style={{ top: rect.top - 3, left: rect.left - 3, width: rect.width + 6, height: rect.height + 6, boxShadow: '0 0 0 200vmax color-mix(in srgb, var(--color-on-surface) 60%, transparent)' }} />}
    <div className={`absolute inset-x-3 mx-auto flex max-w-sm flex-col gap-3 rounded-lg bg-surface-container-lowest p-4 shadow-lg ${showAtTop ? 'top-[max(0.75rem,env(safe-area-inset-top))]' : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'}`}>
      <p className="text-body-sm text-on-surface-variant">{index + 1} of {steps.length}</p>
      <h2 id="tour-heading" ref={title} tabIndex={-1} className="text-headline-sm font-semibold outline-none">{heading}</h2>
      <p id="tour-copy" className="text-body-md">{copy}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" size="compact" onClick={finish}>Skip</Button>
        <Button variant="secondary" size="compact" disabled={!index} onClick={() => setIndex(index - 1)}>Previous</Button>
        <Button size="compact" onClick={() => index + 1 === steps.length ? finish() : setIndex(index + 1)}>{index + 1 === steps.length ? 'Done' : 'Next'}</Button>
      </div>
    </div>
  </dialog>
}
