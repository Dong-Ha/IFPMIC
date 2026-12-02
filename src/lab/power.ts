export const inputVoltage = 5;
export const batteryVoltage = 4;
export const efficiency = 0.9;
export const defaultSettings = { load: 1, inputLimit: 2, chargeTarget: 2 };
export type Settings = typeof defaultSettings;

export function powerAt(load: number, { inputLimit, chargeTarget }: Settings, pinVoltage = inputVoltage) {
  const available = pinVoltage * inputLimit * efficiency;
  const systemPower = Math.min(load, available);
  const batteryCurrent = Math.min(chargeTarget, (available - systemPower) / batteryVoltage);
  const batteryPower = batteryCurrent * batteryVoltage;
  const inputPower = (systemPower + batteryPower) / efficiency;
  const inputCurrent = inputPower / pinVoltage;
  return {
    systemPower, batteryPower, inputPower, inputCurrent, batteryCurrent,
    loss: inputPower - systemPower - batteryPower, shortage: load - systemPower,
    inputLimited: Math.abs(inputCurrent - inputLimit) < 1e-8,
    atTarget: Math.abs(batteryCurrent - chargeTarget) < 1e-8,
  };
}
export type Sample = ReturnType<typeof powerAt>;
export const changeTick = 50;
export const endTick = 100;
export const ticksPerSecond = 10;
export function sampleAt(tick: number, settings: Settings) {
  return powerAt(tick < changeTick ? defaultSettings.load : settings.load, settings);
}
