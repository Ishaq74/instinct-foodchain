export interface FlightAltitudeInput {
  readonly altitude: number;
  readonly deltaSeconds: number;
}

/**
 * Moves a flying animal's altitude toward 14 at no more than 6 units per
 * second. The caller is responsible for invoking this only outside a dash.
 *
 * deltaSeconds must be positive.
 */
export function calculateFlightAltitude(
  input: FlightAltitudeInput,
): number {
  const { altitude, deltaSeconds } = input;
  const maxAltitudeChange = 6 * deltaSeconds;
  const altitudeDifference = 14 - altitude;
  const altitudeChange = Math.min(
    maxAltitudeChange,
    Math.max(-maxAltitudeChange, altitudeDifference),
  );

  return altitude + altitudeChange;
}
