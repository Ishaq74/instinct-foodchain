/**
 * Creates a deterministic presentation-only random stream for biome visuals.
 * Keep this separate from Math.random so scene construction cannot perturb AI.
 */
export function createBiomeVisualRandom(seed: number): () => number {
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4_294_967_296;
  };
}
