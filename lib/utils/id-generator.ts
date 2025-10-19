// Utility function for generating short, unique IDs
export function generateShortId(length: number = 6): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return result
}

// Generate a unique search ID with prefix
export function generateSearchId(): string {
  const timestamp = Date.now().toString(36).toUpperCase() // Base36 timestamp
  const random = generateShortId(3) // 3 random characters
  return `S${timestamp}${random}` // Format: S + timestamp + random (e.g., S1K2B3C4D5E)
}

// Generate a unique order number (6 characters)
export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase().slice(-4) // Last 4 chars of timestamp
  const random = generateShortId(2) // 2 random characters
  return `${timestamp}${random}` // Format: 4 chars timestamp + 2 random = 6 total
}