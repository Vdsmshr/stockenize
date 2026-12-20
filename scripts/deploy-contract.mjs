import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { createPublicClient, createWalletClient, encodeDeployData, getAddress, http, isAddress, zeroAddress } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { assertChain, rejectHardhatAccounts, testChain } from '../server/network.ts'
import { instrumentId } from '../src/blockchain/protocol.ts'

export async function deployStockenize(env = process.env) {
  const { chain, url } = testChain(env)
  const { CHAIN_DEPLOYER_PRIVATE_KEY: privateKey, CHAIN_ISSUER_ADDRESS: issuer } = env
  const publicNetwork = chain.id === 11155111
  if (!issuer || !isAddress(issuer) || issuer === zeroAddress || publicNetwork && !privateKey) {
    throw new Error('Configure the issuer address and a dedicated funded Sepolia deployer key.')
  }
  const tickers = [...new Set((env.CHAIN_INSTRUMENTS ?? 'BBCA,BBRI,GOTO,TLKM').split(',').map(t => t.trim()))]
  if (tickers.some(ticker => !/^[A-Z0-9]{1,12}$/.test(ticker))) throw new Error('Invalid instrument list.')

  const artifact = JSON.parse(readFileSync('artifacts/StockenizeTokens.json', 'utf8'))
  const { abi, bytecode } = artifact
  const transport = http(url, { timeout: 10000, retryCount: 0 })
  const wallet = createWalletClient({ chain, transport })
  const client = createPublicClient({ chain, transport })
  await assertChain(client, chain.id)
  const account = privateKey ? privateKeyToAccount(privateKey) : (await wallet.getAddresses())[0]
  if (!account) throw new Error('No deployer is configured.')
  const admin = getAddress(typeof account === 'string' ? account : account.address)
  const issuerAddress = getAddress(issuer)
  if (admin === issuerAddress) throw new Error('Use separate deployer and issuer accounts.')
  if (publicNetwork) rejectHardhatAccounts(admin, issuerAddress)

  const path = publicNetwork ? 'deployments/sepolia.json' : 'artifacts/hardhat-deployment.json'
  const save = details => {
    writeFileSync(`${path}.tmp`, `${JSON.stringify(details, null, 2)}\n`)
    renameSync(`${path}.tmp`, path)
  }
  const prior = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
  let hash = env.CHAIN_DEPLOYMENT_TX_HASH ?? prior?.deploymentTransaction
  const suppliedAddress = env.CHAIN_CONTRACT_ADDRESS
  if (publicNetwork && suppliedAddress && !hash) throw new Error('Supply the existing contract deployment transaction hash.')
  if (hash && !/^0x[0-9a-f]{64}$/i.test(hash)) throw new Error('Invalid deployment transaction hash.')
  if (!hash && prior) throw new Error('A deployment was started. Recover its hash from the deployer history before continuing.')
  const confirmations = publicNetwork ? 2 : 1
  if (!hash && !suppliedAddress) {
    const args = [admin, issuerAddress]
    const [balance, gas, gasPrice] = await Promise.all([
      client.getBalance({ address: admin }),
      client.estimateGas({ account: admin, data: encodeDeployData({ abi, bytecode, args }) }),
      client.getGasPrice(),
    ])
    if (balance < gas * gasPrice) throw new Error('The dedicated deployer needs more test ETH.')
    mkdirSync(publicNetwork ? 'deployments' : 'artifacts', { recursive: true })
    writeFileSync(path, JSON.stringify({ chainId: chain.id, deployer: admin, issuer: issuerAddress, status: 'started' }), { flag: 'wx' })
    await assertChain(client, chain.id)
    hash = await wallet.deployContract({ account, abi, bytecode, args })
    save({ chainId: chain.id, deployer: admin, issuer: issuerAddress, deploymentTransaction: hash, status: 'submitted' })
  }
  const receipt = hash && await client.waitForTransactionReceipt({ hash, confirmations, timeout: 180000 })
  const deployedAddress = receipt ? receipt.contractAddress : suppliedAddress
  const address = deployedAddress && getAddress(deployedAddress)
  if (!address || receipt && (receipt.status !== 'success' || receipt.from.toLowerCase() !== admin.toLowerCase())
    || suppliedAddress && getAddress(suppliedAddress) !== address) throw new Error('Contract deployment could not be verified.')

  if (receipt) {
    const tx = await client.getTransaction({ hash })
    const expected = encodeDeployData({ abi, bytecode, args: [admin, issuerAddress] })
    if (tx.input.toLowerCase() !== expected.toLowerCase()) throw new Error('Deployment transaction differs from the compiled contract and configured roles.')
    const { timestamp } = await client.getBlock({ blockHash: receipt.blockHash })
    save({ network: publicNetwork ? 'Ethereum Sepolia' : 'Local Hardhat', chainId: chain.id, contractAddress: address,
      deploymentTransaction: hash, deploymentBlock: Number(receipt.blockNumber), deployer: admin, issuer: issuerAddress,
      deployedAt: new Date(Number(timestamp) * 1000).toISOString(), contractVersion: '2' })
  }
  const target = { address, abi }
  const [role, scale] = await Promise.all([
    client.readContract({ ...target, functionName: 'ISSUER_ROLE' }),
    client.readContract({ ...target, functionName: 'UNITS_PER_TOKEN' }),
  ])
  if (scale !== 1_000_000n || !await client.readContract({ ...target, functionName: 'hasRole', args: [role, issuerAddress] })) {
    throw new Error('ERC-1155 contract or issuer configuration is incorrect.')
  }
  for (const ticker of tickers) {
    const id = instrumentId(ticker)
    const registered = () => client.readContract({ ...target, functionName: 'instruments', args: [id] })
    if (!await registered()) {
      await assertChain(client, chain.id)
      const tx = await wallet.writeContract({ ...target, account, functionName: 'registerInstrument', args: [ticker] })
      if ((await client.waitForTransactionReceipt({ hash: tx, confirmations })).status !== 'success' || !await registered()) {
        throw new Error(`Registration failed for ${ticker}.`)
      }
    }
    console.log(`Registered ${ticker}`)
  }
  console.log(`CHAIN_CONTRACT_ADDRESS=${address}`)
  if (publicNetwork) console.log(`https://sepolia.etherscan.io/address/${address}`)
}

if (import.meta.main) {
  try { await deployStockenize() }
  catch (error) {
    console.error(error?.constructor === Error ? error.message : 'Deployment failed. Check the configured test network and deployer history.')
    process.exitCode = 1
  }
}
