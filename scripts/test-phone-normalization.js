// Phone number normalization function (copied from lib/validation.ts)
function normalizePhoneNumber(phone) {
  // Remove any non-digit characters
  let cleanPhone = phone.replace(/\D/g, '')
  
  // Handle different formats:
  // 1. If it starts with 00, remove the 00 (international format)
  if (cleanPhone.startsWith('00')) {
    cleanPhone = cleanPhone.substring(2)
  }
  // 2. If it starts with +, the + is already removed by the regex
  // 3. If it's 10 digits and starts with 0, it's likely a local format, but we'll leave as is
  // 4. For Slovakia specifically, if it's 9 digits, it might be a local number
  
  return cleanPhone
}

// Test cases for phone number normalization
const testCases = [
  // Different formats for the same Slovak number
  { input: '+421949733731', expected: '421949733731' },
  { input: '00421949733731', expected: '421949733731' },
  { input: '421949733731', expected: '421949733731' },
  { input: '+421 949 733 731', expected: '421949733731' },
  { input: '421-949-733-731', expected: '421949733731' },
  
  // Other test cases
  { input: '+1234567890', expected: '1234567890' },
  { input: '001234567890', expected: '1234567890' },
  { input: '123-456-7890', expected: '1234567890' },
];

console.log('Testing phone number normalization...\n');

let passed = 0;
let failed = 0;

testCases.forEach((testCase, index) => {
  const result = normalizePhoneNumber(testCase.input);
  const success = result === testCase.expected;
  
  console.log(`Test ${index + 1}: ${testCase.input} -> ${result}`);
  console.log(`Expected: ${testCase.expected}`);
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