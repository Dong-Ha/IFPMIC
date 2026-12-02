import test from 'node:test';
import assert from 'node:assert/strict';
import { cableAt, readCablePreset } from '../src/lab/cable.ts';
import { gaugeAt } from '../src/lab/gauge.ts';

const close = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-9, actual+' vs '+expected);
test('IVR 경계와 왕복 저항 전체 범위에서 전력 보존',()=>{
  for(const [r,vin,iin,ibat] of [[0,5,2,1.75],[10,4.8,2,1.66],[25,4.5,2,1.525],[40,4.5,1.25,.765625]]) {
    const s=cableAt(r);
    close(s.pin,vin); close(s.power.inputCurrent,iin); close(s.power.batteryCurrent,ibat);
  }
  assert.ok(cableAt(24).pin>4.5 && cableAt(26).power.inputCurrent<2);
  for(let r=0;r<=50;r++){
    const s=cableAt(r);
    close(s.power.inputCurrent*5,s.cableLoss+s.converterLoss+s.power.systemPower+s.power.batteryPower);
  }
});
test('URL 조건과 FG 누적량, 잔량의 양 끝점',()=>{
  for(const r of [0,10,25,40,50]) assert.equal(readCablePreset(String(r)),r);
  for(const r of [null,'','x','51','-1','0.5']) assert.equal(readCablePreset(r),40);
  const s=gaugeAt(cableAt(40).power.batteryCurrent,360,3000,50);
  close(s.integrated,76.5625); close(s.soc,52.55208333333333);
  close(gaugeAt(-1,360,3000,50).integrated,-100);
  close(gaugeAt(0,360,3000,50).soc,50);
  close(gaugeAt(-2,360,1000,1).soc,0);
  close(gaugeAt(2,360,1000,99).soc,100);
});
