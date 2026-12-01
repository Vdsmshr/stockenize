import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const files = readdirSync('supabase/migrations').filter(f => f.endsWith('.sql')).sort()
const content = '-- GENERATED: npm run db:bundle. Fresh install only; run this OR migrations, never both.\nBEGIN;\n' + files.map(f => `\n-- ${f}\n${readFileSync(`supabase/migrations/${f}`, 'utf8')}`).join('\n') + '\n-- Reference data\n' + readFileSync('supabase/seed.sql', 'utf8') + '\nCOMMIT;\n'
if (process.argv.includes('--check')) {
  if (readFileSync('supabase/setup.sql', 'utf8') !== content) throw new Error('setup.sql is out of sync: npm run db:bundle')
} else writeFileSync('supabase/setup.sql', content)
