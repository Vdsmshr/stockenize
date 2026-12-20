import { createTestDatabase } from './database-harness.mjs'
import { writeFileSync } from 'node:fs'
const db = await createTestDatabase()
try {
  const { rows } = await db.query(`select table_name,column_name,data_type,udt_name,is_nullable from information_schema.columns where table_schema='public' order by table_name,ordinal_position`)
  const { rows: relations } = await db.query(`select table_name,table_type from information_schema.tables where table_schema='public'`)
  const { rows: enums } = await db.query(`select t.typname,e.enumlabel from pg_type t join pg_enum e on e.enumtypid=t.oid join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' order by t.typname,e.enumsortorder`)
  const enumNames=[...new Set(enums.map(e=>e.typname))]
  const tsType = c => enumNames.includes(c.udt_name) ? `Database['public']['Enums']['${c.udt_name}']` : ['numeric','integer','bigint'].includes(c.data_type) ? 'number' : c.data_type==='boolean' ? 'boolean' : c.data_type==='jsonb' ? 'Json' : 'string'
  const row = name => '{\n' + rows.filter(c=>c.table_name===name).map(c=>`          ${c.column_name}: ${tsType(c)}${c.is_nullable==='YES'?' | null':''}`).join('\n')+'\n        }'
  const tables=relations.filter(t=>t.table_type==='BASE TABLE').map(t=>`      ${t.table_name}: { Row: ${row(t.table_name)}; Insert: Partial<Database['public']['Tables']['${t.table_name}']['Row']>; Update: Partial<Database['public']['Tables']['${t.table_name}']['Row']>; Relationships: [] }`).join('\n')
  const views=relations.filter(t=>t.table_type==='VIEW').map(t=>`      ${t.table_name}: { Row: ${row(t.table_name)}; Relationships: [] }`).join('\n')
  const enumTypes=enumNames.map(name=>`      ${name}: ${enums.filter(e=>e.typname===name).map(e=>`'${e.enumlabel}'`).join(' | ')}`).join('\n')
  // RPC signatures are checked against pg_proc below, while JSON payloads remain Json.
  const {rows:functions}=await db.query(`select proname,oidvectortypes(proargtypes) as args,proargnames as names,pronargdefaults as defaults,format_type(prorettype,null) as result from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'`)
  const contracts = {
    update_investor_profile: {args:'text, text, text, boolean',names:['p_name','p_investor_type','p_risk_tolerance','p_onboarding_completed'],defaults:0,result:'void'},
    is_admin: {args:'',names:null,defaults:0,result:'boolean'},
    quote_purchase: {args:'text, numeric',names:['p_symbol','p_amount'],defaults:0,result:'jsonb'},
    create_purchase_order: {args:'text, numeric, uuid, boolean',names:['p_symbol','p_amount','p_idempotency_key','p_simulate_failure'],defaults:1,result:'transactions'},
    create_demo_top_up: {args:'numeric, text, uuid, boolean',names:['p_amount','p_payment_code','p_idempotency_key','p_simulate_failure'],defaults:1,result:'transactions'},
    execute_transaction: {args:'uuid',names:['p_transaction_id'],defaults:0,result:'transactions'},
    create_reviewed_purchase_order: {args:'text, numeric, uuid, boolean, numeric, numeric',names:['p_symbol','p_amount','p_idempotency_key','p_simulate_failure','p_price','p_fee'],defaults:0,result:'transactions'},
    reserve_blockchain_purchase: {args:'uuid, uuid, integer, text, text, bigint',names:['p_user_id','p_transaction_id','p_chain_id','p_contract','p_wallet','p_deadline'],defaults:0,result:'transactions'},
    finish_blockchain_purchase: {args:'uuid, uuid, text, bigint',names:['p_user_id','p_transaction_id','p_tx_hash','p_block_number'],defaults:2,result:'transactions'},
    create_blockchain_challenge: {args:'uuid, uuid',names:['p_user_id','p_transaction_id'],defaults:0,result:'jsonb'},
    reserve_issuer_purchase: {args:'uuid, uuid, integer, text, text, bigint, uuid, bigint',names:['p_user_id','p_transaction_id','p_chain_id','p_contract','p_wallet','p_deadline','p_nonce','p_expires'],defaults:0,result:'transactions'},
    claim_blockchain_issuer: {args:'integer, text',names:['p_chain_id','p_issuer'],defaults:0,result:'uuid'},
    record_issuer_submission: {args:'uuid, uuid, text, text, uuid',names:['p_user_id','p_transaction_id','p_hash','p_issuer','p_lease'],defaults:0,result:'void'},
    claim_blockchain_reconciliation: {args:'integer, text',names:['p_chain_id','p_contract'],defaults:0,result:'blockchain_allocations'},
  }
  for(const name of Object.keys(contracts)) {
    const found=functions.find(f=>f.proname===name),wanted=contracts[name]
    if(!found || found.args!==wanted.args || JSON.stringify(found.names)!==JSON.stringify(wanted.names) || found.defaults!==wanted.defaults || found.result!==wanted.result) throw new Error(`RPC ${name} signature changed: update generated contract`)
  }
  const rpcTypes = Object.entries(contracts).map(([name, spec]) => {
    const pgTypes = spec.args.split(', ')
    const fields = spec.names?.map((arg, i) => {
      const type = pgTypes[i]
      const optional = i >= pgTypes.length - spec.defaults ? '?' : ''
      return `${arg}${optional}: ${type==='boolean' ? 'boolean' : ['numeric','integer','bigint'].includes(type) ? 'number' : 'string'}`
    })
    const args = fields ? `{ ${fields.join('; ')} }` : 'Record<string, never>'
    const returns = ['transactions','blockchain_allocations'].includes(spec.result)
      ? `Database['public']['Tables']['${spec.result}']['Row'][]`
      : spec.result==='jsonb' ? 'Json' : spec.result==='uuid' ? 'string | null' : spec.result
    return `      ${name}: { Args: ${args}; Returns: ${returns} }`
  }).join('\n')
  const output=`// Generated from the migrated isolated PostgreSQL schema: npm run db:types.\n// Numeric financial fields are bounded below JS safe-integer limits by RPCs.\nexport type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]\nexport interface Database {\n  public: {\n    Tables: {\n${tables}\n    }\n    Views: {\n${views}\n    }\n    Functions: {\n${rpcTypes}\n    }\n    Enums: {\n${enumTypes}\n    }\n    CompositeTypes: Record<string, never>\n  }\n}\nexport type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']\n`
  writeFileSync('src/types/database.types.ts',output)
  console.log('Generated database types from migrated PostgreSQL schema')
} finally { await db.close() }
