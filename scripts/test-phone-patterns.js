// Phone number pattern creation function (copied from lib/validation.ts)
function createPhoneSearchPatterns(phone) {
  // Remove any non-digit characters
  const cleanPhone = phone.replace(/\D/g, '')
  
  const patterns = []
  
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

// Test cases for phone number patterns
const testCases = [
  // Slovak numbers
  { input: '0465422206', expected: ['0465422206', '421465422206', '4210465422206'] },
  { input: '046 542 2206', expected: ['0465422206', '421465422206', '4210465422206'] },
  { input: '421465422206', expected: ['421465422206'] },
  { input: '+421465422206', expected: ['421465422206'] },
  { input: '00421465422206', expected: ['00421465422206', '421465422206'] },
  
  // Other test cases
  { input: '123456789', expected: ['123456789', '421123456789'] },
  { input: '0123456789', expected: ['0123456789', '4210123456789', '421123456789'] },
];

console.log('Testing phone number pattern creation...\n');

let passed = 0;
let failed = 0;

testCases.forEach((testCase, index) => {
  const result = createPhoneSearchPatterns(testCase.input);
  const expectedSet = new Set(testCase.expected);
  const resultSet = new Set(result);
  
  // Check if both sets are equal
  const success = expectedSet.size === resultSet.size && 
    [...expectedSet].every(value => resultSet.has(value));
  
  console.log(`Test ${index + 1}: ${testCase.input}`);
  console.log(`Expected: [${testCase.expected.join(', ')}]`);
  console.log(`Result: [${result.join(', ')}]`);
  console.log(`Result: ${success ? '✅ PASS' : '❌ FAIL'}\n`);
  
  if (success) {
    passed++;
  } else {
    failed++;
  }
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);

if (failed === 0) {
  console.log('✅ All tests passed!');
} else {
  console.log('❌ Some tests failed.');
}