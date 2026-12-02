import test from 'node:test';
import assert from 'node:assert/strict';
import { powerAt, sampleAt } from '../src/lab/power.ts';

test('부하 변화, 입력 한도 증가, 공급 부족과 충전 중지', () => {
  const cases = [
    [1, 2, 2, 2, 2, 0], [5, 2, 2, 2, 1, 0], [5, 3, 2, 26/9, 2, 0],
    [5, 1, 2, 1, 0, .5], [1, 2, 0, 2/9, 0, 0],
  ];
  for (const [load, inputLimit, chargeTarget, iin, ibat, deficit] of cases) {
    const sample = powerAt(load, { load, inputLimit, chargeTarget });
    assert.ok(Math.abs(sample.inputCurrent - iin) < 1e-9);
    assert.ok(Math.abs(sample.batteryCurrent - ibat) < 1e-9);
    assert.equal(sample.shortage, deficit);
  }
});

test('지원하는 입력 범위에서 전력 보존과 상한, 5초 사건 경계', () => {
  for (let l = 10; l <= 50; l++)
    for (let i = 10; i <= 30; i++)
      for (let c = 0; c <= 20; c++) {
        const settings = { load: l / 10, inputLimit: i / 10, chargeTarget: c / 10 };
        const sample = sampleAt(50, settings);
        assert.ok(Math.abs(sample.inputPower * .9 - sample.systemPower - sample.batteryPower) < 1e-9);
        assert.ok(sample.inputCurrent <= settings.inputLimit + 1e-9);
        assert.ok(sample.batteryCurrent >= 0 && sample.batteryCurrent <= settings.chargeTarget);
        assert.equal(sampleAt(49, settings).systemPower, 1);
        assert.deepEqual(sampleAt(100, settings), sample);
      }
});
