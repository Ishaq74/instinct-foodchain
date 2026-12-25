export interface DashEndPenaltyInput {
  readonly hunger: number;
  readonly stamina: number;
  readonly shouldApplyPredatorDashPenalty: boolean;
}

export interface DashEndPenaltyResult {
  readonly hunger: number;
  readonly stamina: number;
}

/**
 * Applies the prototype's predator dash-end penalty.
 *
 * The penalty is applied whenever a predator dash ends, whether its timer
 * expires or a flying predator reaches the ground. Apply the continuous
 * stamina update afterwards, as the prototype does in move().
 */
export function applyDashEndPenalty(
  input: DashEndPenaltyInput,
): DashEndPenaltyResult {
  const { hunger, stamina, shouldApplyPredatorDashPenalty } = input;

  if (!shouldApplyPredatorDashPenalty) {
    return { hunger, stamina };
  }

  return {
    hunger: hunger + 14,
    stamina: Math.max(0, stamina - 18),
  };
}
