export type Scenario = 'normal' | 'reject' | 'delayed';
export type Step = { time: number; label: string; direction: string; volts: number; state: string; note: string };

const initial: Step = { time: 0, label: '기존 계약', direction: '단말과 어댑터', volts: 5, state: '5 V 공급 중', note: '단말과 어댑터가 이미 5 V 고정 전원에 합의한 시점입니다.' };

export function pdSteps(scenario: Scenario, offersNine = true): Step[] {
  if (!offersNine) return [{ ...initial, note: '어댑터가 5 V만 제시했습니다. 단말이 선택할 9 V 항목이 없어 5 V 계약을 유지합니다.' }];
  const request = { time: 1, label: 'Request', direction: '단말 → 어댑터', volts: 5, state: '응답 대기', note: '단말이 어댑터의 고정 전원 목록에서 9 V를 선택해 요청했습니다.' };
  if (scenario === 'reject') return [initial, request, { time: 2, label: 'Reject', direction: '어댑터 → 단말', volts: 5, state: '5 V 계약 유지', note: '어댑터가 새 요청을 거절했습니다. 기존 5 V 공급을 이어 갑니다.' }];
  const endRamp = scenario === 'delayed' ? 7 : 4;
  return [initial, request,
    { time: 2, label: 'Accept', direction: '어댑터 → 단말', volts: 5, state: '전원 준비 대기', note: '어댑터가 요청을 수락했습니다. 단말은 전원 준비 완료 메시지를 기다립니다.' },
    { time: (2 + endRamp) / 2, label: '전압 상승 중', direction: 'VBUS 관찰', volts: 7, state: '전원 준비 대기', note: '전원선의 전압이 올라갑니다. 그래프의 중간값은 교육용 모델에서 계산한 값입니다.' },
    { time: endRamp, label: '9 V 도달', direction: 'VBUS 관찰', volts: 9, state: '전원 준비 대기', note: '모델의 VBUS가 9 V에 도달했습니다. 단말은 아직 PS_RDY를 받지 못했습니다.' },
    { time: endRamp + 1, label: 'PS_RDY', direction: '어댑터 → 단말', volts: 9, state: '9 V 계약 완료', note: '어댑터가 전원 준비 완료를 알렸습니다. 단말은 새 9 V 공급 조건을 사용할 수 있습니다.' }];
}
