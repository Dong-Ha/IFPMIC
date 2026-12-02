import {test} from 'node:test';
import assert from 'node:assert/strict';
import {senseReading,readSenseAmps} from '../src/lab/shunt.ts';
import {gaugeAt} from '../src/lab/gauge.ts';
test('3D 실험의 전압차와 6분 누적량이 같은 부호와 전류 크기를 사용한다',()=>{
  for(let tick=-20;tick<=20;tick++){
    const amps=tick/10, reading=senseReading(amps);
    assert.equal(reading.millivolts,tick);
    assert.equal(reading.measuredAmps,amps);
    const preset=readSenseAmps(String(reading.measuredAmps));
    assert.equal(preset,amps);
    assert.ok(Math.abs(gaugeAt(preset,360,3000,50).integrated-amps*100)<1e-9);
  }
});
test('잘못된 전류와 기존 URL은 케이블 실험의 시작 조건을 유지한다',()=>{
  for(const value of [null,'','3','-2.1','NaN','Infinity','0.01'])assert.equal(readSenseAmps(value),null);
});
