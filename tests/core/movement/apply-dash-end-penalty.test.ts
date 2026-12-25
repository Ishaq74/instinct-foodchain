import { describe, expect, it } from "vitest";
import { applyDashEndPenalty } from "@/core/movement/apply-dash-end-penalty";
import { calculateStamina } from "@/core/movement/calculate-stamina";

describe("applyDashEndPenalty", () => {
  it("does not change hunger or stamina when no predator penalty is required", () => {
    expect(
      applyDashEndPenalty({
        hunger: 40,
        stamina: 50,
        shouldApplyPredatorDashPenalty: false,
      }),
    ).toEqual({ hunger: 40, stamina: 50 });
  });

  it("adds 14 hunger and removes 18 stamina for a predator dash end", () => {
    expect(
      applyDashEndPenalty({
        hunger: 40,
        stamina: 50,
        shouldApplyPredatorDashPenalty: true,
      }),
    ).toEqual({ hunger: 54, stamina: 32 });
  });

  it("clamps stamina at zero without clamping hunger", () => {
    expect(
      applyDashEndPenalty({
        hunger: 95,
        stamina: 10,
        shouldApplyPredatorDashPenalty: true,
      }),
    ).toEqual({ hunger: 109, stamina: 0 });
  });

  it("does not mutate its input", () => {
    const input = {
      hunger: 40,
      stamina: 50,
      shouldApplyPredatorDashPenalty: true,
    };

    applyDashEndPenalty(input);

    expect(input).toEqual({
      hunger: 40,
      stamina: 50,
      shouldApplyPredatorDashPenalty: true,
    });
  });

  it("allows the continuous stamina update to run after the penalty", () => {
    const afterPenalty = applyDashEndPenalty({
      hunger: 40,
      stamina: 20,
      shouldApplyPredatorDashPenalty: true,
    });
    const afterFrame = calculateStamina({
      stamina: afterPenalty.stamina,
      staminaDrain: 22,
      isRunning: false,
      hasMovementInput: true,
      deltaSeconds: 0.5,
    });

    expect(afterPenalty.stamina).toBe(2);
    expect(afterFrame).toBe(5);
  });
});
