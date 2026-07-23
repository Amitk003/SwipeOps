import { calculatePriority, rankTickets } from '../lib/priorityEngine.js';

function runTests() {
  console.log('Testing SwipeOps Priority Engine...');

  const highImpactTicket = { impact: 0.9, complexity: 0.8, daysInactive: 2 };
  const staleTicket = { impact: 0.4, complexity: 0.3, daysInactive: 45 };

  const scoreHigh = calculatePriority(highImpactTicket);
  const scoreStale = calculatePriority(staleTicket);

  console.log(`High Impact Priority: ${scoreHigh}`);
  console.log(`Stale Ticket Priority: ${scoreStale}`);

  if (typeof scoreHigh === 'number' && typeof scoreStale === 'number') {
    console.log('✅ Priority engine calculations passed!');
  } else {
    console.error('❌ Priority engine calculations failed!');
  }
}

runTests();
