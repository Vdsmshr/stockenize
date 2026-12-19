import { readFileSync } from 'node:fs'
import { createPublicClient, createWalletClient, getAddress, http, isAddress } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { hardhat, sepolia } from 'viem/chains'

const id = Number(process.env.CHAIN_ID)
const chain = id === hardhat.id ? hardhat : id === sepolia.id ? sepolia : null
const { CHAIN_RPC_URL: url, CHAIN_DEPLOYER_PRIVATE_KEY: privateKey, CHAIN_ISSUER_ADDRESS: issuer } = process.env
if (!chain || !url || !issuer || !isAddress(issuer) || id === sepolia.id && !privateKey) {
  throw new Error('Set the local or Sepolia chain, RPC URL, issuer address, and (for Sepolia) funded test deployer key.')
}
const { abi, bytecode } = JSON.parse(readFileSync('artifacts/StockenizeTokens.json', 'utf8'))
const transport = http(url, { timeout: 15000 })
const wallet = createWalletClient({ chain, transport })
const publicClient = createPublicClient({ chain, transport })
if (await publicClient.getChainId() !== chain.id) throw new Error('The RPC network does not match CHAIN_ID.')
const account = privateKey ? privateKeyToAccount(privateKey) : (await wallet.getAddresses())[0]
if (!account) throw new Error('No deployer is configured.')
const admin = typeof account === 'string' ? account : account.address
const deployment = await wallet.deployContract({ account, abi, bytecode, args: [admin, getAddress(issuer)] })
const receipt = await publicClient.waitForTransactionReceipt({ hash: deployment })
if (receipt.status !== 'success' || !receipt.contractAddress) throw new Error('Contract deployment failed.')
const address = receipt.contractAddress
console.log(`CHAIN_CONTRACT_ADDRESS=${address}`)
for (const ticker of (process.env.CHAIN_INSTRUMENTS ?? 'BBCA,BBRI,GOTO,TLKM').split(',')) {
  const hash = await wallet.writeContract({ account, address, abi, functionName: 'registerInstrument', args: [ticker.trim()] })
  if ((await publicClient.waitForTransactionReceipt({ hash })).status !== 'success') throw new Error(`Registration failed for ${ticker}.`)
  console.log(`Registered ${ticker.trim()}`)
}
