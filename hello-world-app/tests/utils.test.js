// Simple test suite (use Jest/Mocha in production)

function assert(condition, message) {
  if (!condition) console.error('❌ FAIL:', message);
  else console.log('✅ PASS:', message);
}

// Test movingAverage
const testMA = () => {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const ma = movingAverage(arr, 3);
  assert(ma[0] === 1, 'MA: first element');
  assert(ma[2] === 2, 'MA: avg of first 3');
  assert(ma[ma.length - 1] === 8, 'MA: last element');
};

// Test percentChange
const testPercentChange = () => {
  assert(percentChange(100, 50) === '100.0', 'percentChange: +100%');
  assert(percentChange(50, 100) === '-50.0', 'percentChange: -50%');
  assert(percentChange(100, 0) === '0', 'percentChange: div by zero');
};

// Run tests
console.log('=== Running Unit Tests ===');
testMA();
testPercentChange();
console.log('=== Tests Complete ===');