import { pdSteps } from './pdic.ts';
import { defaultSettings, powerAt } from './power.ts';
import { senseReading } from './shunt.ts';
import { gaugeAt } from './gauge.ts';

export type Stage = {
  scene: 'unplugged'|'attach'|'cc'|'pd'|'power'|'sense'|'soc';
  title: string;
  note: string;
  volts: number;
  metric: string;
  value: string;
};

// The pre-existing 5 V contract is a deliberate time skip after Type-C attach.
export function chargingTour(): Stage[] {
  const steps = pdSteps('normal');
  const volts = steps[steps.length - 1].volts;
  const power = powerAt(8.2, defaultSettings, volts);
  const sense = senseReading(power.batteryCurrent);
  const charge = gaugeAt(sense.measuredAmps, 360, 3000, 50);
  return [
    { scene:'unplugged', title:'연결 전', volts:0, metric:'USB-C', value:'분리',
      note:'왼쪽의 플러그와 단자 사이를 보세요. 아직 어댑터에서 단말로 전력이 들어오지 않습니다.' },
    { scene:'attach', title:'플러그 체결', volts:0, metric:'USB-C', value:'체결',
      note:'플러그가 단자에 들어갑니다. 어댑터가 연결을 확인하기 전의 순간입니다.' },
    { scene:'cc', title:'CC 접점 감지', volts:0, metric:'활성 접점', value:'CC1',
      note:'이 방향에서는 CC1이 연결됩니다. 보라색 선은 PDIC로 이어지는 CC 신호 경로입니다.' },
    ...steps.map((step,i):Stage=>({
      scene:'pd', title:i ? step.label : '5 V 계약에서 시작', volts:step.volts,
      note:i ? step.note : '초기 전원 공급과 5 V 계약 과정을 건너뛰었습니다. 이제 단말이 CC 선으로 9 V를 요청합니다.',
      metric:step.direction, value:step.state
    })),
    { scene:'power', title:'전력 분배', volts, metric:'배터리 전류', value:power.batteryCurrent.toFixed(2)+' A',
      note:'입력 '+power.inputCurrent.toFixed(2)+' A에 변환 효율 90%를 적용합니다. 시스템이 8.2 W를 쓰고 배터리에는 '+power.batteryPower.toFixed(1)+' W가 공급됩니다.' },
    { scene:'sense', title:'전류 측정', volts, metric:'전압차 B − A', value:'+'+sense.millivolts+' mV',
      note:'연료 게이지(FG)가 10 mΩ 검출 저항 양끝의 전압차를 읽습니다. 이때 배터리로 흐르는 전류는 +'+sense.measuredAmps.toFixed(2)+' A입니다.' },
    { scene:'soc', title:'6분 뒤의 잔량', volts, metric:'모델 잔량', value:charge.soc.toFixed(2)+'%',
      note:'3,000 mAh 배터리를 50%부터 같은 전류로 6분간 충전하면 '+charge.integrated.toFixed(0)+' mAh가 더해집니다. 실제 화면에 표시되는 잔량은 다를 수 있습니다.' }
  ];
}
