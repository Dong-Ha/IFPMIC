// One run holds terminal current constant. Scrubbing evaluates the integral
// from the original state, so revisiting a time cannot count charge twice.
export function gaugeAt(amps: number, seconds: number, capacity: number, initialSoc: number) {
  const initialCharge = capacity * initialSoc / 100;
  const integrated = amps * seconds / 3.6;
  const remaining = Math.max(0, Math.min(capacity, initialCharge + integrated));
  return { integrated, remaining, soc: 100 * remaining / capacity };
}
