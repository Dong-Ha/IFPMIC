import test from 'node:test';
import assert from 'node:assert/strict';
import { chargingTour } from '../src/lab/tour.ts';

test('체결과 CC 감지 뒤에 5 V 계약부터 재협상을 이어 간다', () => {
  const tour = chargingTour();
  assert.deepEqual(tour.slice(0,3).map(s=>s.scene), ['unplugged','attach','cc']);
  assert.deepEqual(tour.filter(s=>s.scene==='pd').map(s=>s.volts), [5,5,5,7,9,9]);
  const atNine = tour.findIndex(s=>s.volts===9);
  assert.equal(tour[atNine].value,'전원 준비 대기');
  assert.equal(tour[atNine+1].title,'PS_RDY');
  assert.equal(tour[atNine+2].scene,'power');
});

test('계약 후의 전류를 검출 저항과 6분 누적 계산에 사용한다', () => {
  for(let pass=0;pass<2;pass++)
    assert.deepEqual(chargingTour().slice(-3).map(s=>s.value),['2.00 A','+20 mV','56.67%']);
});
