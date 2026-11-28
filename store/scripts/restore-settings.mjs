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
const { error } = await supabase
  .from('store_settings')
  .upsert({ key: 'free_delivery_enabled', value: 'true', updated_at: new Date().toISOString() }, { onConflict: 'key' })
console.log(error ? `ERROR: ${error.message}` : 'Restored free_delivery_enabled = true')

const { data } = await supabase.from('store_settings').select('key, value').in('key', ['cancellations_enabled', 'free_delivery_enabled'])
console.log('Current state:', JSON.stringify(data))
