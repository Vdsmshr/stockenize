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
  const expected=['is_admin','quote_purchase','create_purchase_order','create_demo_top_up','execute_transaction']
  const {rows:functions}=await db.query(`select proname,oidvectortypes(proargtypes) as args,proargnames as names,pronargdefaults as defaults,format_type(prorettype,null) as result from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'`)
  if(expected.some(name=>!functions.some(f=>f.proname===name))) throw new Error('RPC schema changed; update generator')
  const contracts = {
    is_admin: {args:'',names:null,defaults:0,result:'boolean'},
    quote_purchase: {args:'text, numeric',names:['p_symbol','p_amount'],defaults:0,result:'jsonb'},
    create_purchase_order: {args:'text, numeric, uuid, boolean',names:['p_symbol','p_amount','p_idempotency_key','p_simulate_failure'],defaults:1,result:'transactions'},
    create_demo_top_up: {args:'numeric, text, uuid, boolean',names:['p_amount','p_payment_code','p_idempotency_key','p_simulate_failure'],defaults:1,result:'transactions'},
    execute_transaction: {args:'uuid',names:['p_transaction_id'],defaults:0,result:'transactions'},
  }
  for(const name of expected) {
    const found=functions.find(f=>f.proname===name),wanted=contracts[name]
    if(found.args!==wanted.args || JSON.stringify(found.names)!==JSON.stringify(wanted.names) || found.defaults!==wanted.defaults || found.result!==wanted.result) throw new Error(`RPC ${name} signature changed: update generated contract`)
  }
  const output=`// Generated from the migrated isolated PostgreSQL schema: npm run db:types.\n// Numeric financial fields are bounded below JS safe-integer limits by RPCs.\nexport type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]\nexport interface Database {\n  public: {\n    Tables: {\n${tables}\n    }\n    Views: {\n${views}\n    }\n    Functions: {\n      is_admin: { Args: Record<string, never>; Returns: boolean }\n      quote_purchase: { Args: { p_symbol: string; p_amount: number }; Returns: Json }\n      create_purchase_order: { Args: { p_symbol: string; p_amount: number; p_idempotency_key: string; p_simulate_failure?: boolean }; Returns: Database['public']['Tables']['transactions']['Row'][] }\n      create_demo_top_up: { Args: { p_amount: number; p_payment_code: string; p_idempotency_key: string; p_simulate_failure?: boolean }; Returns: Database['public']['Tables']['transactions']['Row'][] }\n      execute_transaction: { Args: { p_transaction_id: string }; Returns: Database['public']['Tables']['transactions']['Row'][] }\n    }\n    Enums: {\n${enumTypes}\n    }\n    CompositeTypes: Record<string, never>\n  }\n}\nexport type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']\n`
  writeFileSync('src/types/database.types.ts',output)
  console.log('Generated database types from migrated PostgreSQL schema')
} finally { await db.close() }
