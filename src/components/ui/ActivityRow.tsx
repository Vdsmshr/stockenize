import type { DemoOrder } from '../../types/runtime'
import { idr } from '../../utils/finance'
import { Icon } from './Button'

const labels = { success: 'Completed', failed: 'Failed', pending: 'Pending' }

export function ActivityRow({ order, onOpen }: { order: DemoOrder; onOpen: () => void }) {
  const deposits = order.kind === 'top-up'
  const settled = order.status === 'success'
  const date = new Date(order.createdAt)
  return <button onClick={onOpen} className="flex w-full items-center gap-2 rounded-lg border border-border-brand bg-surface-container-lowest p-3 text-left transition-colors duration-150 hover:bg-surface-container-low active:bg-surface-container">
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-fixed text-primary">
      <Icon name={deposits ? 'top_up' : 'swap_horiz'} />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{deposits ? 'Add funds' : 'Stock purchase'}</span>
      {order.description && <span className="block truncate text-body-sm text-on-surface-variant">{order.description}</span>}
      <time dateTime={order.createdAt} className="text-body-sm text-on-surface-variant">
        {date.toLocaleDateString('en-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
      </time>
    </span>
    <span className="max-w-[43%] shrink-0 text-right">
      <span className={`block break-words text-body-sm font-semibold tabular-nums ${settled ? (deposits ? 'text-positive' : 'text-on-error-container') : ''}`}>
        {settled ? (deposits ? '+' : '−') : ''}{idr(order.amountIdr)}
      </span>
      <span className={`text-body-sm ${order.status === 'failed' ? 'text-error' : 'text-on-surface-variant'}`}>{labels[order.status]}</span>
    </span>
  </button>
}
