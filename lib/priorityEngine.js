/**
 * Priority Scoring Engine for SwipeOps
 *
 * Calculates how important a ticket is based on three factors:
 * 1. Business impact (severity)
 * 2. Complexity (effort needed)
 * 3. Recency (how long since the ticket was touched)
 *
 * Formula:
 *   P(t) = alpha * Impact + beta * Complexity + gamma * e^(-lambda * daysInactive)
 *
 * The decay term e^(-lambda * days) gives newer tickets a boost.
 * Older tickets lose this boost over time.
 * This means tickets that have never been updated get looked at first.
 */

export const DEFAULT_WEIGHTS = {
  alpha: 0.4,
  beta: 0.2,
  gamma: 0.4,
  lambda: 0.05
};

const PRIORITY_LABELS = [
  { min: 0.8, label: 'critical' },
  { min: 0.6, label: 'high' },
  { min: 0.4, label: 'medium' },
  { min: 0,   label: 'low' },
];

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function toNumber(value, fallback) {
  const n = parseFloat(value);
  return isNaN(n) ? fallback : n;
}

/**
 * Fills in missing ticket fields with sensible defaults.
 * @param {Object} ticket
 * @returns {Object}
 */
export function normalizeTicket(ticket) {
  if (!ticket || typeof ticket !== 'object') {
    return { impact: 0.5, complexity: 0.5, daysInactive: 0 };
  }
  return {
    ...ticket,
    impact: clamp(toNumber(ticket.impact, 0.5)),
    complexity: clamp(toNumber(ticket.complexity, 0.5)),
    daysInactive: Math.max(toNumber(ticket.daysInactive, 0), 0),
  };
}

/**
 * Calculates priority score for a single ticket.
 * Returns a number between 0.0 (lowest) and 1.0 (highest).
 *
 * @param {Object} ticket
 * @param {Object} [weights] - Override the default weights
 * @returns {number}
 */
export function calculatePriority(ticket, weights = DEFAULT_WEIGHTS) {
  const { alpha, beta, gamma, lambda } = { ...DEFAULT_WEIGHTS, ...weights };
  const t = normalizeTicket(ticket);

  const decayTerm = Math.exp(-lambda * t.daysInactive);
  const score = (alpha * t.impact) + (beta * t.complexity) + (gamma * decayTerm);

  return Number(clamp(score).toFixed(2));
}

/**
 * Calculates priority scores for multiple tickets at once.
 * @param {Array<Object>} tickets
 * @param {Object} [weights]
 * @returns {Array<Object>} Same tickets with priority_score added
 */
export function calculateBatch(tickets, weights) {
  if (!Array.isArray(tickets)) return [];
  return tickets.map(t => ({
    ...t,
    priority_score: t.priority_score ?? calculatePriority(t, weights),
  }));
}

/**
 * Returns a human-readable label for a priority score.
 * @param {number} score - Value between 0.0 and 1.0
 * @returns {'critical'|'high'|'medium'|'low'}
 */
export function getPriorityLabel(score) {
  const s = clamp(toNumber(score, 0));
  for (const level of PRIORITY_LABELS) {
    if (s >= level.min) return level.label;
  }
  return 'low';
}

/**
 * Sorts tickets by priority score from highest to lowest.
 * If a ticket already has priority_score set, it keeps it.
 * Otherwise it calculates a new one.
 *
 * @param {Array<Object>} tickets
 * @param {Object} [weights]
 * @returns {Array<Object>}
 */
export function rankTickets(tickets, weights) {
  if (!Array.isArray(tickets)) return [];
  const scored = calculateBatch(tickets, weights);
  return [...scored].sort((a, b) => b.priority_score - a.priority_score);
}
