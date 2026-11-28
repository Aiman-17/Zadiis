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

const TABLES = [
  'categories', 'products', 'orders', 'order_items', 'stock_movements',
  'invoices', 'admin_notifications', 'cancellation_requests', 'return_requests',
  'reviews', 'product_waitlist', 'delivery_zones', 'store_settings',
  'sale_products', 'sales', 'email_otps',
]

const backup = {}
let totalRows = 0

for (const table of TABLES) {
  const { data, error } = await supabase.from(table).select('*')
  if (error) {
    console.error(`FAILED to read ${table}: ${error.message}`)
    process.exit(1)
  }
  backup[table] = data
  totalRows += data.length
  console.log(`${table}: ${data.length} rows`)
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const outFile = `backups/prod-backup-${stamp}.json`
writeFileSync(outFile, JSON.stringify(backup, null, 2))

console.log(`\nTotal rows backed up: ${totalRows}`)
console.log(`Backup written to: ${outFile}`)
