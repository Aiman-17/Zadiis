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

const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(30)
const { data: products } = await supabase.from('products').select('id, cost_price')
const costMap = Object.fromEntries((products || []).map(p => [p.id, p.cost_price || 0]))

const gatewayFeePct = 2.9
const gatewayFeeFlat = 30

const qualifying = (orders || []).filter(o =>
  o.order_status !== 'cancelled' && o.order_status !== 'returned' &&
  (o.payment_method === 'cod' ? o.order_status === 'delivered' : o.payment_status === 'paid')
)

console.log(`Total orders sampled: ${(orders || []).length}, qualifying for profit calc: ${qualifying.length}`)

let netProfit = 0
let totalFees = 0
for (const o of qualifying) {
  const items = o.items || []
  let orderMargin = 0
  for (const i of items) {
    const cost = costMap[i.product_id] || 0
    orderMargin += (i.price - cost) * i.quantity
  }
  const fee = o.payment_method === 'cod' ? 0 : (o.total * (gatewayFeePct / 100) + gatewayFeeFlat)
  netProfit += orderMargin - fee
  totalFees += fee
  console.log(`  order ${o.order_number}: method=${o.payment_method} total=${o.total} margin=${orderMargin.toFixed(0)} fee=${fee.toFixed(0)} net=${(orderMargin - fee).toFixed(0)}`)
}
console.log(`\nNet Profit (sample): PKR ${netProfit.toFixed(0)}`)
console.log(`Total gateway fees (sample): PKR ${totalFees.toFixed(0)}`)

// Sanity check: any qualifying order item referencing a product_id not in costMap?
const missingCost = qualifying.flatMap(o => (o.items || [])).filter(i => !(i.product_id in costMap))
console.log(`\nOrder items with no matching product cost_price row: ${missingCost.length}`)
if (missingCost.length > 0) console.log(JSON.stringify(missingCost.slice(0, 3)))
