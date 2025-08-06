import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Validate environment variables
if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
}

if (!supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
}

if (supabaseAnonKey.includes('placeholder') || supabaseAnonKey.includes('your-actual-anon-key-here')) {
  console.warn('⚠️ You are using a placeholder Supabase anon key. Please replace it with your actual key from the Supabase dashboard.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Test connection (optional - for debugging)
export const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('todos').select('count', { count: 'exact', head: true })
    if (error) {
      console.error('Supabase connection test failed:', error)
      return { success: false, error }
    }
    console.log('✅ Supabase connection successful')
    return { success: true, data }
  } catch (err) {
    console.error('Supabase connection test error:', err)
    return { success: false, error: err }
  }
} 