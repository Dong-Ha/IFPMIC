export interface WaveLesson {
  title: string;
  axis: string;
  description: string;
  traces: { label: string; min: number; max: number; ticks: number[]; points: [number, number][] }[];
  stages: { t: number; tick: string; label: string; reading: string }[];
}

export const charger: WaveLesson = {
  title: '배터리 단자에서 본 충전', axis: '충전 진행 시간 (상대)',
  description: '정전류 구간에서는 배터리 전압이 상승한다. 정전압 구간에서는 전압을 유지하며 전류가 감소한다.',
  traces: [
    { label: '배터리 단자전압 (V)', min: 3.6, max: 4.2, ticks: [3.6,3.9,4.2], points: [[0,3.65],[.2,3.86],[.4,4.05],[.6,4.2],[1,4.2]] },
    { label: '배터리 충전전류 (A)', min: 0, max: 1, ticks: [0,.5,1], points: [[0,1],[.6,1],[.7,.70],[.8,.46],[.9,.30],[1,.20]] },
  ],
  stages: [
    { t:.2, tick:'CC', label:'정전류', reading:'충전 제어가 전류를 1 A로 유지하는 동안 배터리 단자전압은 올라간다.' },
    { t:.6, tick:'전환', label:'목표 전압 도달', reading:'이 모델의 목표 전압 4.2 V에 도달하면서 전압 조절이 충전전류를 제한하기 시작한다.' },
    { t:.9, tick:'CV', label:'정전압', reading:'단자전압은 목표 근처에 머물고 배터리로 들어가는 전류는 감소한다.' },
  ],
};

export const gauge: WaveLesson = {
  title: '전류와 누적 전하량 변화', axis: '경과 시간 (분)',
  description: '첫 20분간 0.6 A 충전하면 200 mAh 증가한다. 20분간 정지한 뒤 20분간 0.3 A 방전하면 처음보다 100 mAh 많다.',
  traces: [
    { label:'배터리 순전류 (A)', min:-.3, max:.6, ticks:[-.3,0,.6], points:[[0,.6],[1/3,.6],[1/3,0],[2/3,0],[2/3,-.3],[1,-.3]] },
    { label:'시작점 대비 전하량 (mAh)', min:0, max:200, ticks:[0,100,200], points:[[0,0],[1/3,200],[2/3,200],[1,100]] },
  ],
  stages: [
    { t:1/6, tick:'10', label:'충전 중', reading:'10분 지점 · +0.6 A가 흘러 시작점보다 100 mAh 증가했다.' },
    { t:.5, tick:'30', label:'전류 0', reading:'30분 지점 · 순전류가 0 A라서 누적 변화량은 +200 mAh에 머문다.' },
    { t:5/6, tick:'50', label:'방전 중', reading:'50분 지점 · −0.3 A로 10분간 방전하면서 누적 변화량이 +150 mAh로 내려왔다.' },
  ],
};

export const pd: WaveLesson = {
  title:'계약 메시지와 포트 전압', axis:'사건 순서 (간격은 도식화)',
  description:'5 V 공급 중 조건 제시와 요청, 수락 후 VBUS가 9 V로 전환된다. 전원이 준비되면 PS_RDY 메시지가 이어진다.',
  traces:[{label:'커넥터 VBUS (V)',min:5,max:9,ticks:[5,7,9],points:[[0,5],[.5,5],[.72,9],[1,9]]}],
  stages:[
    {t:.08,tick:'제시',label:'공급 조건',reading:'Source_Capabilities · 공급자가 가능한 조건을 알린다. 이때 VBUS는 기존 5 V다.'},
    {t:.27,tick:'요청',label:'요청',reading:'Request · 단말이 9 V 조건을 선택해 요청한다.'},
    {t:.45,tick:'수락',label:'수락',reading:'Accept · 공급자가 요청을 받아들였다. 실제 전압은 뒤이어 전환된다.'},
    {t:.88,tick:'준비',label:'준비 완료',reading:'PS_RDY · 공급자가 새 전원이 준비되었음을 알린다. VBUS는 새 목표 근처에 있다.'},
  ],
};
