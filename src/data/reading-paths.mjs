export const readingPaths = [
  {
    label: 'Charger',
    items: [
      { slug: 'deep/charger', label: '벅 스위칭·입력 조절·보호' },
      { slug: 'deep/charge-completion', label: '초기 충전부터 종료와 재충전까지' },
      { slug: 'waves/charger', label: '파형 읽기 · CC와 CV' },
    ],
  },
  {
    label: 'Fuel Gauge',
    items: [
      { slug: 'deep/fuel-gauge', label: '전류 측정·결과 갱신·잔량 추정' },
      { slug: 'deep/gauge-empty', label: '부하에서 읽는 0%와 회복 전압' },
      { slug: 'waves/fuel-gauge', label: '파형 읽기 · 전류와 누적 전하량' },
    ],
  },
  {
    label: 'MUIC',
    items: [
      { slug: 'deep/muic', label: '액세서리 감지와 포트 판정' },
      { slug: 'deep/muic-switch', label: '스위치 경로와 온저항' },
    ],
  },
  {
    label: 'PDIC',
    items: [
      { slug: 'deep/typec-attach', label: '연결 방향·전력 역할·VCONN' },
      { slug: 'deep/pdic', label: '요청 거절·전원 복구·VBUS 방전' },
      { slug: 'waves/pdic', label: '파형 읽기 · 계약 메시지와 VBUS' },
    ],
  },
];

export const codebookChapters = [
  { slug: 'codebook/fuel-gauge', label: 'FG · 잔량 읽기' },
  { slug: 'codebook/charger', label: 'Charger · 전류 설정' },
  { slug: 'codebook/muic', label: 'MUIC · PC 연결과 스위치' },
  { slug: 'codebook/pdic', label: 'PDIC · 고정 전원 계약' },
];

export const codebookSections = [
  { label: 'S2MF301 기본 네 장', items: codebookChapters },
  { label: 'IP별 코드 심화', items: [
    { slug: 'codebook/battery-event', label: 'FG · 배터리 상태 변경 알림' },
    { slug: 'codebook/fg-alert', label: 'FG · 저잔량·저전압 경보' },
    { slug: 'codebook/charger-vote', label: 'Charger · 입력전류와 충전전류 결정' },
    { slug: 'codebook/charger-ivr', label: 'Charger · IVR 이후의 입력전류 상한' },
    { slug: 'codebook/muic-detach', label: 'MUIC · PC 연결 해제와 데이터 경로' },
    { slug: 'codebook/pdic-timeout', label: 'PDIC · 전원 전환 시간 초과' },
  ] },
  { label: 'IP를 연결해서 읽기', items: [
    { slug: 'codebook/charger-fg-current', label: 'Charger와 FG · 충전 목표와 측정 전류' },
    { slug: 'codebook/pc-charge-policy', label: 'MUIC와 Charger · PC 연결과 충전 정책' },
    { slug: 'codebook/pd-charge-policy', label: 'PDIC와 Charger · 고정 PDO와 두 전류' },
    { slug: 'codebook/direct-charge-selection', label: 'Charger와 FG · 직접 충전 경로 선택' },
  ] },
  { label: '배터리 충전 상태와 온도', items: [
    { slug: 'codebook/full-charge', label: '완충 판정과 Full 표시' },
    { slug: 'codebook/recharge', label: '완충 후 재충전' },
    { slug: 'codebook/charge-temperature', label: '배터리 온도와 유선 충전 제한' },
  ] },
  { label: '충전 중지와 배터리 모니터', items: [
    { slug: 'codebook/charger-timers', label: '충전 타이머와 워치독' },
    { slug: 'codebook/charger-off-modes', label: '충전 중지와 벅 전력 경로' },
    { slug: 'codebook/overheat-report', label: '과열 시 온도·건강 상태·충전 상태' },
    { slug: 'codebook/monitor-order', label: '배터리 모니터의 검사 순서' },
  ] },
  { label: '공통 소스 길잡이', items: [
    { slug: 'codebook/mfd-fg', label: 'MFD와 FG 장치 등록' },
  ] },
];
