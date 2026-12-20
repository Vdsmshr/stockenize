import { useEffect, useRef, useState } from 'react'
import { Button, Icon } from './Button'
import { CopyableIdentifier } from './CopyableIdentifier'
import { SurfaceCard } from './SurfaceCard'
import { NoticePanel } from './NoticePanel'
import { useInjectedWallet } from '../../hooks/useInjectedWallet'
import { WalletProviderSelect } from './WalletProviderSelect'
import { rememberWallet, walletPreferred, switchWalletNetwork, walletError, walletChainId as target } from '../../blockchain/browserWallet'

const networkName = (id: number) => id === 11155111 ? 'Ethereum Sepolia' : id === 31337 ? 'Local Hardhat' : `Chain ${id}`

export function WalletSettings({ userId, title = 'Blockchain wallet' }: { userId: string; title?: string }) {
  const [enabled, setEnabled] = useState(() => walletPreferred(userId))
  const [wallet, setWallet] = useState<{ address: string; chainId: number }>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const discovery = useInjectedWallet(userId)
  const { provider } = discovery

  useEffect(() => {
    if (!enabled || !provider) return
    let generation = 0
    const update = () => {
      const request = ++generation
      void Promise.all([provider.request({ method: 'eth_accounts' }), provider.request({ method: 'eth_chainId' })])
        .then(([accounts, chainId]) => {
          if (request === generation) setWallet(accounts[0] ? { address: accounts[0], chainId: Number(chainId) } : undefined)
        }).catch(err => {
          if (request === generation) { setWallet(undefined); setError(walletError(err)) }
        })
    }
    const clear = () => { generation++; setWallet(undefined) }
    update()
    provider.on('accountsChanged', update)
    provider.on('chainChanged', update)
    provider.on('connect', update)
    provider.on('disconnect', clear)
    return () => {
      generation++
      provider.removeListener('accountsChanged', update)
      provider.removeListener('chainChanged', update)
      provider.removeListener('connect', update)
      provider.removeListener('disconnect', clear)
    }
  }, [provider, enabled])

  async function run(action: 'connect' | 'switch') {
    if (lock.current) return
    if (!provider) { setError('Install an Ethereum browser wallet such as MetaMask to connect.'); return }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      if (action === 'switch') {
        await switchWalletNetwork(provider, target)
      } else {
        const accounts = await provider.request({ method: 'eth_requestAccounts' })
        if (!accounts[0]) { setError('Select an account in your wallet to continue.'); return }
        let chainId = Number(await provider.request({ method: 'eth_chainId' }))
        rememberWallet(userId, true)
        setEnabled(true)
        setWallet({ address: accounts[0], chainId })
        if (chainId !== target) {
          await switchWalletNetwork(provider, target)
          chainId = Number(await provider.request({ method: 'eth_chainId' }))
          const [address] = await provider.request({ method: 'eth_accounts' })
          setWallet(address ? { address, chainId } : undefined)
        }
      }
    } catch (err) {
      setError(walletError(err))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return <SurfaceCard className="flex flex-col gap-space-md">
    <h2 className="text-headline-sm font-semibold">{title}</h2>
    <WalletProviderSelect {...discovery} disabled={busy} select={id => {
      setWallet(undefined)
      setError('')
      discovery.select(id)
    }} />
    {enabled && wallet ? <>
      <p role="status" className="text-body-md">Connected · {networkName(wallet.chainId)}</p>
      <CopyableIdentifier label="Wallet address" value={wallet.address} displayValue={`${wallet.address.slice(0, 8)}…${wallet.address.slice(-4)}`} />
      {wallet.chainId !== target && <>
        <p className="text-body-sm">Switch to {networkName(target)} to use this deployment’s test network.</p>
        <Button variant="secondary" loading={busy} onClick={() => void run('switch')}>Switch network</Button>
      </>}
      <Button variant="ghost" disabled={busy} onClick={() => {
        rememberWallet(userId, false)
        setEnabled(false)
        setWallet(undefined)
        setError('')
      }}>Disconnect wallet</Button>
    </> : <>
      {!provider && <p className="text-body-sm text-on-surface-variant">An Ethereum browser wallet is required for test-chain purchases.</p>}
      <Button variant="secondary" leadingIcon={<Icon name="wallet" />} loading={busy} onClick={() => void run('connect')}>Connect wallet</Button>
    </>}
    {error && <NoticePanel variant="error">{error}</NoticePanel>}
  </SurfaceCard>
}
