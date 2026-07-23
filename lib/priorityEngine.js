/**
 * Priority Scoring Engine for SwipeOps
 * 
 * Mathematical model:
 * P(t) = α * Impact + β * Complexity + γ * e^(-λ * Δd)
 */

export const DEFAULT_WEIGHTS = {
  alpha: 0.4, // Impact weight
  beta: 0.2,  // Complexity weight
  gamma: 0.4, // Staleness / Decay weight
  lambda: 0.05 // Decay constant (~14 day half-life)
};

/**
 * Calculates priority score for a given ticket.
 * @param {Object} ticket - Ticket data object
 * @param {number} ticket.impact - Severity/impact score (0.0 to 1.0)
 * @param {number} ticket.complexity - Estimated effort score (0.0 to 1.0)
 * @param {number} ticket.daysInactive - Days since last status mutation
 * @param {Object} [weights] - Custom model weights
 * @returns {number} Normalized priority score between 0.0 and 1.0
 */
export function calculatePriority(ticket, weights = DEFAULT_WEIGHTS) {
  const { alpha, beta, gamma, lambda } = { ...DEFAULT_WEIGHTS, ...weights };
  const impact = Math.min(Math.max(ticket.impact || 0.5, 0), 1);
  const complexity = Math.min(Math.max(ticket.complexity || 0.5, 0), 1);
  const days = Math.max(ticket.daysInactive || 0, 0);

  const decayTerm = Math.exp(-lambda * days);
  const score = (alpha * impact) + (beta * complexity) + (gamma * decayTerm);

  return Number(Math.min(Math.max(score, 0), 1).toFixed(2));
}

/**
 * Ranks an array of tickets by priority score in descending order.
 * @param {Array<Object>} tickets 
 * @returns {Array<Object>}
 */
export function rankTickets(tickets) {
  return [...tickets].map(t => ({
    ...t,
    priority_score: t.priority_score ?? calculatePriority(t)
  })).sort((a, b) => b.priority_score - a.priority_score);
}
