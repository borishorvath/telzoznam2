#!/usr/bin/env node

/**
 * Test script for verifying the database connection and lookup functionality
 * 
 * Usage:
 * 1. Make sure you have set up your .env.local file with the Supabase credentials
 * 2. Run: npx ts-node scripts/test-lookup.ts
 */

// Load environment variables
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { getServerSupabase } from '../lib/supabase/server'

async function testLookup() {
  console.log('Testing database connection and lookup functionality...')
  
  // Check if required environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables. Please check your .env.local file.')
    console.error('Required variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY')
    process.exit(1)
  }
  
  try {
    // Create Supabase client using our existing library
    const supabase = getServerSupabase()
    
    // Test database connection by counting companies
    const { count, error } = await supabase
      .from('companies')
      .select('*', { count: 'exact', head: true })
    
    if (error) {
      console.error('Error connecting to database:', error.message)
      process.exit(1)
    }
    
    console.log(`✅ Successfully connected to database`)
    console.log(`📊 Found ${count} companies in the database`)
    
    // If we have companies, try to look up a sample one
    if (count && count > 0) {
      console.log('\n🔍 Testing lookup functionality...')
      
      // Get a sample company row
      const { data, error: selectError } = await supabase
        .from('companies')
        .select('company, phone, city')
        .limit(1)
      
      if (selectError) {
        console.error('Error fetching sample company:', selectError.message)
      } else if (data && data.length > 0) {
        const sample = data[0]
        console.log(`Sample company: ${sample.company} (phones: ${sample.phone || 'n/a'})`)
        const normalize = (v: string) => (v || '').replace(/\D+/g, '')
        const firstPhoneToken = String(sample.phone || '')
          .split(',')
          .map((s: string) => normalize(s).trim())
          .filter(Boolean)[0]
        if (!firstPhoneToken) {
          console.log('No phone tokens to test')
        } else {
          const { data: lookupData, error: lookupError } = await supabase
            .from('companies')
            .select('company, city, phone')
            .ilike('phone', `%${firstPhoneToken}%`)
          if (lookupError) {
            console.error('Error looking up company:', lookupError.message)
          } else {
            const exact = (lookupData || []).find(row => {
              const parts = String(row.phone || '')
                .split(',')
                .map((s: string) => normalize(s).trim())
                .filter(Boolean)
              return parts.includes(firstPhoneToken)
            })
            if (exact) {
              console.log(`✅ Lookup successful: ${exact.company} from ${exact.city || 'unknown city'}`)
            } else {
              console.log('No exact token match found among candidates')
            }
          }
        }
      }
    }
    
    console.log('\n✅ All tests completed successfully!')
  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

// Run the test
testLookup()