import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, attach, canAttach, detach, unplugged } from '../src/lab/muic.ts';

test('PC 판정과 USB 경로 설정, 분리 기록과 OPEN이 서로 다른 단계다', () => {
  const plugged = attach(unplugged(), 'SDP');
  assert.equal(plugged.record, null);
  const identified = advance(plugged);
  assert.equal(identified.record, 'SDP');
  assert.equal(identified.usb, false);
  const routed = advance(identified);
  assert.equal(routed.usb, true);
  const removed = detach(routed);
  assert.equal(removed.port, null);
  assert.equal(canAttach(removed), false);
  const cleared = advance(removed);
  assert.equal(cleared.record, null);
  assert.equal(cleared.usb, true);
  const open = advance(cleared);
  assert.equal(open.usb, false);
  assert.equal(canAttach(open), true);
});
test('DCP도 전원이 감지되지만 AP USB 스위치는 열려 있다', () => {
  const ready = advance(advance(attach(unplugged(),'DCP')));
  assert.deepEqual([ready.port,ready.record,ready.usb],['DCP','DCP',false]);
});
test('검출 중 분리 후 이전 완료 사건은 재연결 전후 모두 무효다', () => {
  const removed = detach(attach(unplugged(),'SDP'));
  for (const s of [removed, attach(removed,'DCP')]) {
    const late = advance(s);
    assert.equal(late.record,null);
    assert.equal(late.usb,false);
    assert.match(late.event,/무시/);
  }
  const next = advance(advance(advance(attach(removed,'DCP'))));
  assert.equal(next.record,'DCP');
  assert.equal(next.usb,false);
});
test('포트 판정 직후 분리하면 대기 중인 USB 경로 요청도 취소된다', () => {
  const removed = detach(advance(attach(unplugged(),'SDP')));
  const final = advance(advance(advance(removed)));
  assert.equal(final.record,null);
  assert.equal(final.usb,false);
  assert.equal(final.pending.length,0);
});
