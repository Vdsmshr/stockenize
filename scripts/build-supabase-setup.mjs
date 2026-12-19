import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const readSql = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const files = readdirSync('supabase/migrations').filter(f => f.endsWith('.sql')).sort()
const content = '-- GENERATED: npm run db:bundle. Fresh install only; run this OR migrations, never both.\nBEGIN;\n' + files.map(f => `\n-- ${f}\n${readSql(`supabase/migrations/${f}`)}`).join('\n') + '\n-- Reference data\n' + readSql('supabase/seed.sql') + '\nCOMMIT;\n'
if (process.argv.includes('--check')) {
  if (readSql('supabase/setup.sql') !== content) throw new Error('setup.sql is out of sync: npm run db:bundle')
} else writeFileSync('supabase/setup.sql', content)
