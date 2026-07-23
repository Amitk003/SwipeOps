import { calculatePriority, rankTickets } from '../lib/priorityEngine.js';

function runTests() {
  console.log('Testing SwipeOps Priority Engine...');

  const freshHigh = { impact: 0.9, complexity: 0.8, daysInactive: 2 };
  const staleLow = { impact: 0.4, complexity: 0.3, daysInactive: 45 };
  const staleHigh = { impact: 0.9, complexity: 0.5, daysInactive: 60 };
  const identicalOld = { impact: 0.6, complexity: 0.5, daysInactive: 30 };
  const identicalNew = { impact: 0.6, complexity: 0.5, daysInactive: 1 };

  const scoreFreshHigh = calculatePriority(freshHigh);
  const scoreStaleLow = calculatePriority(staleLow);
  const scoreStaleHigh = calculatePriority(staleHigh);
  const scoreIdOld = calculatePriority(identicalOld);
  const scoreIdNew = calculatePriority(identicalNew);

  const allNumeric = [scoreFreshHigh, scoreStaleLow, scoreStaleHigh, scoreIdOld, scoreIdNew]
    .every(s => typeof s === 'number' && !Number.isNaN(s));

  console.log('  Fresh high-impact:', scoreFreshHigh);
  console.log('  Stale low-impact:', scoreStaleLow);
  console.log('  Stale high-impact:', scoreStaleHigh);
  console.log('  Same ticket (30d stale):', scoreIdOld);
  console.log('  Same ticket (1d fresh):', scoreIdNew);

  let passed = 0;
  let failed = 0;

  if (allNumeric) {
    passed++;
    console.log('  PASS: All scores are valid numbers');
  } else {
    failed++;
    console.error('  FAIL: Some scores are NaN');
  }

  if (scoreFreshHigh > scoreStaleLow) {
    passed++;
    console.log('  PASS: Fresh high-impact beats stale low-impact');
  } else {
    failed++;
    console.error('  FAIL: High impact should outweigh staleness');
  }

  if (scoreIdNew > scoreIdOld) {
    passed++;
    console.log('  PASS: Fresh version of same ticket scores higher (recency boost)');
  } else {
    failed++;
    console.error('  FAIL: Recency should boost newer tickets');
  }

  const ranked = rankTickets([
    { id: 'A', impact: 0.5, complexity: 0.5, daysInactive: 10 },
    { id: 'B', impact: 0.9, complexity: 0.5, daysInactive: 10 },
    { id: 'C', impact: 0.5, complexity: 0.5, daysInactive: 60 },
  ]);

  const first = ranked[0].id;
  if (first === 'B') {
    passed++;
    console.log('  PASS: rankTickets puts highest impact first');
  } else {
    failed++;
    console.error('  FAIL: rankTickets should order by priority descending. Expected B first, got', first);
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
}

runTests();
