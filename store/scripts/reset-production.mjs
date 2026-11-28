import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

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

// Children before parents so FK constraints never block a delete.
const UUID_PK_TABLES_IN_ORDER = [
  'order_items', 'stock_movements', 'invoices', 'admin_notifications',
  'cancellation_requests', 'return_requests', 'reviews', 'product_waitlist',
  'sale_products', 'email_otps',
  'orders', 'sales', 'products', 'categories', 'delivery_zones',
]

for (const table of UUID_PK_TABLES_IN_ORDER) {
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

{
  const { error, count } = await supabase
    .from('store_settings')
    .delete({ count: 'exact' })
    .neq('key', '__never_matches__')
  if (error) {
    console.error(`FAILED deleting store_settings: ${error.message}`)
    process.exit(1)
  }
  console.log(`store_settings: deleted ${count} rows`)
}

console.log('\nReseeding minimal defaults...')

const { error: catErr } = await supabase
  .from('categories')
  .insert({ name: "Women's Clothing", slug: 'womens-clothing' })
if (catErr) { console.error(`FAILED reseeding categories: ${catErr.message}`); process.exit(1) }
console.log('categories: reseeded "Women\'s Clothing"')

const { error: zoneErr } = await supabase
  .from('delivery_zones')
  .insert({ city: 'Karachi', delivery_charge: 200 })
if (zoneErr) { console.error(`FAILED reseeding delivery_zones: ${zoneErr.message}`); process.exit(1) }
console.log('delivery_zones: reseeded Karachi/200')

const { error: settingsErr } = await supabase
  .from('store_settings')
  .insert([
    { key: 'cod_enabled', value: 'false' },
    { key: 'free_delivery_enabled', value: 'true' },
    { key: 'cancellations_enabled', value: 'true' },
  ])
if (settingsErr) { console.error(`FAILED reseeding store_settings: ${settingsErr.message}`); process.exit(1) }
console.log('store_settings: reseeded cod_enabled=false, free_delivery_enabled=true, cancellations_enabled=true')

console.log('\nDone.')
