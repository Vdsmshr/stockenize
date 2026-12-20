export function WalletProviderSelect({ wallets, selected, select, disabled }: {
  wallets: { id: string; name: string }[]
  selected: string
  select: (id: string) => void
  disabled: boolean
}) {
  if (wallets.length < 2) return null
  return <label className="flex flex-col gap-space-xs text-body-sm">
    Browser wallet
    <select className="min-h-11 rounded-md border border-outline bg-surface p-space-sm"
      value={selected} disabled={disabled} onChange={event => select(event.target.value)}>
      {wallets.map(wallet => <option key={wallet.id} value={wallet.id}>{wallet.name}</option>)}
    </select>
  </label>
}
