import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pdSteps } from '../src/lab/pdic.ts';
test('9 V 도달과 PS_RDY 수신을 분리하고, 지연 조건은 같은 시간축을 쓴다',()=>{
  const normal = pdSteps('normal'), delayed = pdSteps('delayed');
  for(const steps of [normal,delayed]){
    const reached = steps.at(-2), ready = steps.at(-1);
    assert.equal(reached.volts,9);
    assert.equal(reached.state,'전원 준비 대기');
    assert.equal(ready.label,'PS_RDY');
    assert.equal(ready.state,'9 V 계약 완료');
    assert.ok(steps.every((s,i)=>i===0 || s.time>steps[i-1].time));
  }
  assert.deepEqual(normal.slice(0,3),delayed.slice(0,3));
  assert.ok(delayed.at(-1).time>normal.at(-1).time);
});
test('거절 시 기존 계약을 유지하고 미지원 PDO는 요청하지 않는다',()=>{
  const rejected = pdSteps('reject');
  assert.deepEqual(rejected.map(s=>s.label),['기존 계약','Request','Reject']);
  assert.ok(rejected.every(s=>s.volts===5));
  assert.deepEqual(pdSteps('normal',false).map(s=>s.label),['기존 계약']);
});
