import { NextRequest, NextResponse } from 'next/server'
import { getCurrentPrice } from '@/lib/utils/price'

export async function GET(request: NextRequest) {
  try {
    const price = await getCurrentPrice()
    
    return NextResponse.json({ 
      price,
      priceFormatted: `€${price.toFixed(2)}`
    })
  } catch (error) {
    console.error('Error fetching price:', error)
    return NextResponse.json(
      { error: 'Failed to fetch price' },
      { status: 500 }
    )
  }
}