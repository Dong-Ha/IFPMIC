import { efficiency, inputVoltage, powerAt } from './power.ts';

export const ivrFloor = 4.5;
export const currentLimit = 2;
export const defaultResistance = 40; // hundredths of an ohm

export function cableAt(hundredths: number) {
  const resistance = hundredths / 100;
  const inputLimit = resistance === 0 ? currentLimit :
    Math.min(currentLimit, (inputVoltage - ivrFloor) / resistance);
  const pin = inputVoltage - inputLimit * resistance;
  const power = powerAt(2, { load: 2, inputLimit, chargeTarget: 2 }, pin);
  return {
    pin, power, unregulated: inputVoltage - currentLimit * resistance,
    cableLoss: resistance * power.inputCurrent ** 2,
    converterLoss: power.inputPower * (1 - efficiency),
  };
}

export function readCablePreset(value: string | null) {
  if (value === null || !/^\d{1,2}$/.test(value)) return defaultResistance;
  const step = Number(value);
  return step <= 50 ? step : defaultResistance;
}
