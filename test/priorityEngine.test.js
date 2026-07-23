import {
  calculatePriority,
  rankTickets,
  calculateBatch,
  getPriorityLabel,
  normalizeTicket,
  DEFAULT_WEIGHTS,
} from '../lib/priorityEngine.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log('  PASS:', message);
  } else {
    failed++;
    console.error('  FAIL:', message);
  }
}

function assertClose(actual, expected, tolerance, message) {
  const ok = Math.abs(actual - expected) <= tolerance;
  if (ok) {
    passed++;
    console.log('  PASS:', message, `(${actual})`);
  } else {
    failed++;
    console.error('  FAIL:', message, `- expected ~${expected}, got ${actual}`);
  }
}

console.log('=== SwipeOps Priority Engine Tests ===\n');

// --- normalizeTicket ---

console.log('[normalizeTicket]');

assert(normalizeTicket(null).impact === 0.5, 'null input gets defaults');
assert(normalizeTicket(undefined).impact === 0.5, 'undefined input gets defaults');
assert(normalizeTicket({}).impact === 0.5, 'empty object gets default impact');
assert(normalizeTicket({ impact: 1.5 }).impact === 1, 'clamps impact above 1');
assert(normalizeTicket({ impact: -0.5 }).impact === 0, 'clamps impact below 0');
assert(normalizeTicket({ daysInactive: -10 }).daysInactive === 0, 'negative days become 0');
assert(normalizeTicket({ impact: '0.8' }).impact === 0.8, 'parses string impact');

// --- calculatePriority ---

console.log('\n[calculatePriority]');

const freshHigh = { impact: 0.9, complexity: 0.8, daysInactive: 2 };
const staleLow = { impact: 0.4, complexity: 0.3, daysInactive: 45 };
const staleHigh = { impact: 0.9, complexity: 0.5, daysInactive: 60 };
const identicalOld = { impact: 0.6, complexity: 0.5, daysInactive: 30 };
const identicalNew = { impact: 0.6, complexity: 0.5, daysInactive: 1 };
const zeroAll = { impact: 0, complexity: 0, daysInactive: 0 };
const maxAll = { impact: 1, complexity: 1, daysInactive: 0 };

assertClose(calculatePriority(freshHigh), 0.88, 0.01, 'fresh high-impact');
assertClose(calculatePriority(staleLow), 0.26, 0.01, 'stale low-impact');
assertClose(calculatePriority(staleHigh), 0.48, 0.01, 'stale high-impact');
assert(calculatePriority(identicalNew) > calculatePriority(identicalOld), 'fresher version of same ticket scores higher');
assert(calculatePriority(zeroAll) > 0, 'zero inputs still produce a score (decay term)');
assertClose(calculatePriority(maxAll), 1.0, 0.01, 'max inputs produce perfect score');
assert(calculatePriority({}) >= 0, 'missing fields produce a valid score');

// Custom weights

const customWeights = { alpha: 0.6, beta: 0.2, gamma: 0.2, lambda: 0.1 };
const customScore = calculatePriority(freshHigh, customWeights);
assert(customScore !== calculatePriority(freshHigh), 'custom weights change the score');

// Edge: extreme staleness

const ancient = { impact: 0.5, complexity: 0.5, daysInactive: 1000 };
const ancientScore = calculatePriority(ancient);
assertClose(ancientScore, 0.3, 0.01, 'extremely old ticket approaches base impact+complexity only');

// --- getPriorityLabel ---

console.log('\n[getPriorityLabel]');

assert(getPriorityLabel(0.9) === 'critical', '0.9 maps to critical');
assert(getPriorityLabel(0.8) === 'critical', '0.8 maps to critical');
assert(getPriorityLabel(0.79) === 'high', '0.79 maps to high');
assert(getPriorityLabel(0.6) === 'high', '0.6 maps to high');
assert(getPriorityLabel(0.59) === 'medium', '0.59 maps to medium');
assert(getPriorityLabel(0.4) === 'medium', '0.4 maps to medium');
assert(getPriorityLabel(0.39) === 'low', '0.39 maps to low');

// --- calculateBatch ---

console.log('\n[calculateBatch]');

const batch = [
  { id: 'A', impact: 0.9, complexity: 0.3 },
  { id: 'B', impact: 0.3, complexity: 0.9 },
];
const results = calculateBatch(batch);
assert(results.length === 2, 'returns same number of items');
assert(typeof results[0].priority_score === 'number', 'each item has priority_score');

const empty = calculateBatch([]);
assert(Array.isArray(empty) && empty.length === 0, 'empty input returns empty array');

const bad = calculateBatch(null);
assert(Array.isArray(bad) && bad.length === 0, 'null input returns empty array');

// --- rankTickets ---

console.log('\n[rankTickets]');

const toRank = [
  { id: 'A', impact: 0.5, complexity: 0.5, daysInactive: 10 },
  { id: 'B', impact: 0.9, complexity: 0.5, daysInactive: 10 },
  { id: 'C', impact: 0.5, complexity: 0.5, daysInactive: 60 },
];
const ranked = rankTickets(toRank);
assert(ranked[0].id === 'B', 'highest impact ticket ranks first');
assert(ranked[1].id === 'A' || ranked[1].id === 'C', 'remaining tickets fill middle and last');
assert(ranked[2].id === 'A' || ranked[2].id === 'C', 'all tickets present in results');
assert(ranked[0].priority_score >= ranked[1].priority_score, 'descending order');

// Preserve existing priority_score
const withExisting = [
  { id: 'X', priority_score: 0.99, impact: 0.1 },
  { id: 'Y', impact: 0.9 },
];
const rankedExisting = rankTickets(withExisting);
assert(rankedExisting[0].id === 'X', 'preserves existing priority_score');

// null/undefined input
const noInput = rankTickets(null);
assert(Array.isArray(noInput) && noInput.length === 0, 'null input returns empty array');

// --- Summary ---

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
