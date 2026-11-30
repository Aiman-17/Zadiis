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

const { data: paidOrders } = await supabase.from('orders').select('order_number, payment_method, payment_status, order_status, total').eq('payment_status', 'paid').limit(10)
console.log('Paid non-COD orders sample:', JSON.stringify(paidOrders, null, 1))

const { data: statusCounts } = await supabase.from('orders').select('order_status, payment_status, payment_method')
const counts = {}
for (const o of statusCounts || []) {
  const key = `${o.payment_method}/${o.order_status}/${o.payment_status}`
  counts[key] = (counts[key] || 0) + 1
}
console.log('\nAll orders grouped by method/status/payment_status:')
console.log(JSON.stringify(counts, null, 1))
