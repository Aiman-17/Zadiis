import { createClient } from '@supabase/supabase-js'
import { readFileSync, writeFileSync } from 'fs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf-8')
    .split('\n')
    .filter(l => l.includes('='))
    .map(l => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()]
    })
)

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY)

const TABLES = ['sale_products', 'sales', 'email_otps']

// 1. Backup
const backup = {}
for (const table of TABLES) {
  const { data, error } = await supabase.from(table).select('*')
  if (error) {
    console.error(`FAILED to read ${table}: ${error.message}`)
    process.exit(1)
  }
  backup[table] = data
  console.log(`${table}: ${data.length} rows (backing up)`)
}
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const outFile = `backups/prod-backup-missed-tables-${stamp}.json`
writeFileSync(outFile, JSON.stringify(backup, null, 2))
console.log(`Backup written to: ${outFile}\n`)

// 2. Delete (child first: sale_products before sales; email_otps independent)
for (const table of TABLES) {
  const { error, count } = await supabase
    .from(table)
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000')
  if (error) {
    console.error(`FAILED deleting ${table}: ${error.message}`)
    process.exit(1)
  }
  console.log(`${table}: deleted ${count} rows`)
}

console.log('\nDone.')
