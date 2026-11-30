// Deterministic fixture data for the LOCAL Supabase test instance only.
// Every value here is chosen so net profit / revenue is computable by hand —
// use these numbers as the expected values in analytics assertions instead
// of asserting against whatever real data happens to be in the DB.
//
// Run after `supabase start` + `supabase db reset` (schema is fresh & empty,
// aside from the 3 seed rows the migrations themselves insert).
//
// Expected qualifying-order net profit (mirrors the filter in
// scripts/verify-net-profit.mjs: excludes cancelled/returned; for cod,
// requires order_status='delivered'; for online methods, requires
// payment_status='paid'):
//   Order A (cod, delivered):   margin (1000-400)*2=1200,  fee 0        -> net 1200
//   Order B (card, paid):       margin (5000-2000)*1=3000, fee 180.80   -> net 2819.20
//   Order C (jazzcash, paid):   margin (800-300)*3=1500,   fee 99.60    -> net 1400.40
//   Order D (cod, cancelled):   excluded from profit calc entirely
//   TOTAL expected net profit: 5419.60

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const env = Object.fromEntries(
  readFileSync('.env.test', 'utf-8')
    .split('\n')
    .filter(l => l.includes('=') && !l.trim().startsWith('#'))
    .map(l => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()]
    })
)

if (!env.NEXT_PUBLIC_SUPABASE_URL.includes('127.0.0.1') && !env.NEXT_PUBLIC_SUPABASE_URL.includes('localhost')) {
  console.error('Refusing to seed: NEXT_PUBLIC_SUPABASE_URL in .env.test is not a local address.')
  console.error(`Got: ${env.NEXT_PUBLIC_SUPABASE_URL}`)
  process.exit(1)
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY)

const { data: category, error: catErr } = await supabase
  .from('categories').select('id').eq('slug', 'womens-clothing').single()
if (catErr) { console.error('Missing seeded category — run `supabase db reset` first:', catErr.message); process.exit(1) }

const productsToInsert = [
  { name: 'Test Tee',    slug: 'test-tee',    price: 1000, cost_price: 400,  stock_quantity: 50,  sku: 'TEST-TEE-01', category_id: category.id, images: [], sizes: ['M'], colors: ['Black'] },
  { name: 'Test Jacket', slug: 'test-jacket', price: 5000, cost_price: 2000, stock_quantity: 20,  sku: 'TEST-JKT-01', category_id: category.id, images: [], sizes: ['L'], colors: ['Navy'] },
  { name: 'Test Scarf',  slug: 'test-scarf',  price: 800,  cost_price: 300,  stock_quantity: 100, sku: 'TEST-SCF-01', category_id: category.id, images: [], sizes: [],    colors: ['Red'] },
]
const { data: products, error: prodErr } = await supabase.from('products').insert(productsToInsert).select('id, name, price, sku')
if (prodErr) { console.error('FAILED inserting products:', prodErr.message); process.exit(1) }
console.log(`Seeded ${products.length} products`)

const byName = Object.fromEntries(products.map(p => [p.name, p]))

async function seedOrder({ orderNumber, paymentMethod, paymentStatus, orderStatus, deliveredAt, item, deliveryCharge }) {
  const product = byName[item.name]
  const subtotal = product.price * item.quantity
  const total = subtotal + deliveryCharge

  const { data: order, error: orderErr } = await supabase.from('orders').insert({
    order_number: orderNumber,
    customer_name: 'Test Customer',
    customer_phone: '03001234567',
    customer_email: 'test-customer@example.test',
    address: '123 Test Street',
    city: 'Karachi',
    items: [{
      product_id: product.id, product_name: product.name, sku: product.sku,
      size: 'M', color: 'Black', quantity: item.quantity, price: product.price, original_price: product.price,
    }],
    subtotal, delivery_charge: deliveryCharge, total,
    payment_method: paymentMethod, payment_status: paymentStatus, order_status: orderStatus,
    delivered_at: deliveredAt ?? null,
  }).select('id').single()
  if (orderErr) { console.error(`FAILED inserting order ${orderNumber}:`, orderErr.message); process.exit(1) }

  const { error: itemErr } = await supabase.from('order_items').insert({
    order_id: order.id, product_id: product.id, product_name: product.name, sku: product.sku,
    size: 'M', color: 'Black', quantity: item.quantity, unit_price: product.price, original_price: product.price,
  })
  if (itemErr) { console.error(`FAILED inserting order_items for ${orderNumber}:`, itemErr.message); process.exit(1) }

  const { error: stockErr } = await supabase.from('stock_movements').insert({
    product_id: product.id, delta: -item.quantity, reason: 'sale', order_id: order.id,
  })
  if (stockErr) { console.error(`FAILED inserting stock_movements for ${orderNumber}:`, stockErr.message); process.exit(1) }

  console.log(`Seeded order ${orderNumber}: ${paymentMethod}/${orderStatus}, total ${total}`)
}

await seedOrder({ orderNumber: 'TEST-ORD-A', paymentMethod: 'cod', paymentStatus: 'pending', orderStatus: 'delivered', deliveredAt: new Date().toISOString(), item: { name: 'Test Tee', quantity: 2 }, deliveryCharge: 200 })
await seedOrder({ orderNumber: 'TEST-ORD-B', paymentMethod: 'card', paymentStatus: 'paid', orderStatus: 'processing', item: { name: 'Test Jacket', quantity: 1 }, deliveryCharge: 200 })
await seedOrder({ orderNumber: 'TEST-ORD-C', paymentMethod: 'jazzcash', paymentStatus: 'paid', orderStatus: 'delivered', deliveredAt: new Date().toISOString(), item: { name: 'Test Scarf', quantity: 3 }, deliveryCharge: 0 })
await seedOrder({ orderNumber: 'TEST-ORD-D', paymentMethod: 'cod', paymentStatus: 'pending', orderStatus: 'cancelled', item: { name: 'Test Tee', quantity: 1 }, deliveryCharge: 200 })

console.log('\nDone. Expected qualifying net profit for these 4 orders: PKR 5419.60 (see file header for breakdown).')
