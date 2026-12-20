import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import solc from 'solc'

const file = 'contracts/StockenizeTokens.sol'
const abiPath = 'src/blockchain/abi.json'
const input = {
  language: 'Solidity',
  sources: { [file]: { content: readFileSync(file, 'utf8') } },
  settings: {
    evmVersion: 'cancun',
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
  },
}
const output = JSON.parse(solc.compile(JSON.stringify(input), {
  import: path => {
    if (!path.startsWith('@openzeppelin/contracts/')) return { error: `Unknown import ${path}` }
    const content = readFileSync(`node_modules/${path}`, 'utf8')
    input.sources[path] = { content }
    return { contents: content }
  },
}))
for (const item of output.errors ?? []) console.error(item.formattedMessage)
if (output.errors?.some(item => item.severity === 'error')) process.exit(1)
const { abi, evm } = output.contracts[file].StockenizeTokens
const serialized = `${JSON.stringify(abi, null, 2)}\n`
if (process.argv.includes('--check')) {
  if (readFileSync(abiPath, 'utf8').replaceAll('\r\n', '\n') !== serialized) throw new Error('Run npm run chain:compile to update the ABI.')
} else {
  mkdirSync('src/blockchain', { recursive: true })
  writeFileSync(abiPath, serialized)
}
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/StockenizeTokens.json', JSON.stringify({ abi, bytecode: `0x${evm.bytecode.object}` }))
writeFileSync('artifacts/StockenizeTokens.standard-input.json', JSON.stringify(input))
console.log(`StockenizeTokens compiled with ${solc.version()}`)
