import { useEffect, useState } from 'react'
import { injectedProvider } from '../blockchain/wallet'
import type { BrowserProvider } from '../blockchain/wallet'

type Wallet = { id: string; name: string; rdns: string; provider: BrowserProvider }

export function useInjectedWallet(userId?: string) {
  const key = userId ? `stockenize:wallet-provider:${userId}` : undefined
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [selected, setSelected] = useState(() => {
    try { return key ? localStorage.getItem(key) ?? '' : '' } catch { return '' }
  })
  useEffect(() => {
    const announce = (event: Event) => {
      if (!(event instanceof CustomEvent)) return
      const detail = event.detail as { info?: { uuid?: string; name?: string; rdns?: string }; provider?: BrowserProvider } | undefined
      const { info, provider } = detail ?? {}
      if (!info?.uuid || !info.name || typeof provider?.request !== 'function'
        || typeof provider.on !== 'function' || typeof provider.removeListener !== 'function') return
      const next = { id: info.uuid, name: info.name, rdns: info.rdns ?? '', provider }
      setWallets(current => current.some(wallet => wallet.id === next.id) ? current : [...current, next])
    }
    window.addEventListener('eip6963:announceProvider', announce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))
    return () => window.removeEventListener('eip6963:announceProvider', announce)
  }, [])
  const wallet = wallets.find(item => item.id === selected)
    ?? wallets.find(item => selected && item.rdns === selected) ?? wallets[0]
  const select = (id: string) => {
    setSelected(id)
    const rdns = wallets.find(item => item.id === id)?.rdns
    try { if (key && rdns) localStorage.setItem(key, rdns) } catch { /* storage can be unavailable */ }
  }
  return { wallets, selected: wallet?.id ?? '', select, provider: wallet?.provider ?? injectedProvider() }
}
