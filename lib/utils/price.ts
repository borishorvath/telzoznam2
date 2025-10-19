import { getServiceRoleSupabase } from '@/lib/supabase/server'

// Cache for price to avoid database calls on every request
let priceCache: { value: number; timestamp: number } | null = null
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

/**
 * Get the current service price from settings
 * Returns cached value if available and not expired
 */
export async function getCurrentPrice(): Promise<number> {
  // Check cache first
  if (priceCache && Date.now() - priceCache.timestamp < CACHE_DURATION) {
    return priceCache.value
  }

  try {
    const supabase = getServiceRoleSupabase()
    
    const { data: priceSetting, error } = await supabase
      .from('settings')
      .select('setting_value')
      .eq('setting_key', 'price')
      .single()

    if (error || !priceSetting) {
      console.warn('Could not fetch price from settings, using default:', error)
      return 4.90 // Fallback to default price
    }

    const price = parseFloat(priceSetting.setting_value)
    if (isNaN(price) || price <= 0) {
      console.warn('Invalid price value in database, using default')
      return 4.90
    }

    // Update cache
    priceCache = {
      value: price,
      timestamp: Date.now()
    }

    return price
  } catch (error) {
    console.error('Error fetching current price:', error)
    return 4.90 // Fallback to default price
  }
}

/**
 * Clear the price cache (useful when price is updated)
 */
export function clearPriceCache(): void {
  priceCache = null
}

/**
 * Get price in cents for Stripe (multiply by 100)
 */
export async function getCurrentPriceInCents(): Promise<number> {
  const price = await getCurrentPrice()
  return Math.round(price * 100)
}