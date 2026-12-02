// A is the cell-side tap, B the system-side tap. Charging is positive.
export const senseMilliohms = 10;
export function senseReading(amps: number) {
  const millivolts = Math.round(amps * senseMilliohms);
  return { millivolts, measuredAmps: millivolts / senseMilliohms };
}

// The 3D lab and the gauge's manual slider share a 0.1 A resolution.
export function readSenseAmps(value: string | null): number | null {
  if (!value || !/^-?\d(?:\.\d)?$/.test(value)) return null;
  const amps = Number(value);
  return Math.abs(amps) <= 2 ? amps : null;
}
