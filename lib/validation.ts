export function validatePhoneNumber(phone: string): boolean {
  // Remove any non-digit characters
  const cleanPhone = phone.replace(/\D/g, '')
  
  // Check if it's a valid phone number (between 7 and 15 digits)
  return cleanPhone.length >= 7 && cleanPhone.length <= 15 && /^\d+$/.test(cleanPhone)
}

export function validateEmail(email: string): boolean {
  // Simple email validation
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function normalizePhoneNumber(phone: string): string {
  // Remove any non-digit characters
  let cleanPhone = phone.replace(/\D/g, '')
  
  // Handle different formats:
  // 1. If it starts with 00, remove the 00 (international format)
  if (cleanPhone.startsWith('00')) {
    cleanPhone = cleanPhone.substring(2)
  }
  // 2. If it starts with +, the + is already removed by the regex
  // 3. For Slovakia specifically, if it's 9 digits and starts with 0, it might be a local number
  //    We'll handle this in the lookup function by trying different combinations
  
  return cleanPhone
}

export function createPhoneSearchPatterns(phone: string): string[] {
  // Remove any non-digit characters
  const cleanPhone = phone.replace(/\D/g, '')
  
  const patterns: string[] = []
  
  // Pattern 1: Exact match
  patterns.push(cleanPhone)
  
  // Pattern 2: If it starts with 00, remove the 00 (international format)
  if (cleanPhone.startsWith('00')) {
    patterns.push(cleanPhone.substring(2))
  }
  
  // Pattern 3: For Slovak numbers - handle 9-digit local format
  // If it's 9 digits, it might be a Slovak local number
  if (cleanPhone.length === 9) {
    // If it starts with 0, replace with 421 (Slovak country code)
    if (cleanPhone.startsWith('0')) {
      patterns.push('421' + cleanPhone.substring(1))
    }
    // Also try adding 421 prefix
    patterns.push('421' + cleanPhone)
  }
  
  // Pattern 4: For 8-10 digit numbers, try common Slovak patterns
  if (cleanPhone.length >= 8 && cleanPhone.length <= 10) {
    // Try adding 421 prefix for Slovak numbers
    patterns.push('421' + cleanPhone)
    
    // If it starts with 0, replace with 421
    if (cleanPhone.startsWith('0')) {
      patterns.push('421' + cleanPhone.substring(1))
    }
  }
  
  // Remove duplicates
  return [...new Set(patterns)]
}