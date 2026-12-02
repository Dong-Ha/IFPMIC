// Each queued operation belongs to one physical connection. A detection result
// can outlive that connection when the user pulls the plug during detection.
export type Port = 'SDP' | 'DCP';
type Operation = 'detect' | 'route' | 'clear' | 'open';
type Pending = { operation: Operation; connection: number };
export interface Muic {
  connection: number;
  port: Port | null;
  record: Port | null;
  usb: boolean;
  pending: Pending[];
  event: string;
}

export function unplugged(): Muic {
  return { connection: 0, port: null, record: null, usb: false, pending: [], event: '케이블 분리 상태' };
}
export function canAttach(state: Muic) {
  return !state.port && !state.pending.some(e => e.operation === 'open' || e.operation === 'clear');
}
export function attach(state: Muic, port: Port): Muic {
  if (!canAttach(state)) return state;
  const connection = state.connection + 1;
  return { ...state, port, connection, event: 'VBUS 5 V 감지 · 포트 검출 시작',
    pending: [...state.pending, { connection, operation: 'detect' }] };
}
export function detach(state: Muic): Muic {
  if (!state.port) return state;
  const cleanup: Pending[] = state.record
    ? [{ connection: state.connection, operation: 'clear' }, { connection: state.connection, operation: 'open' }]
    : [];
  return { ...state, port: null, pending: [...cleanup, ...state.pending],
    event: '케이블 분리 · 외부 VBUS와 데이터 접점 끊김' };
}
export function advance(state: Muic): Muic {
  const [task, ...pending] = state.pending;
  if (!task) return state;
  const next = { ...state, pending };
  if (task.operation === 'clear') return { ...next, record: null, event: '드라이버 연결 기록을 NONE으로 변경' };
  if (task.operation === 'open') return { ...next, usb: false, event: 'MUIC 스위치에 OPEN 반영' };
  if (!state.port || task.connection !== state.connection) {
    return { ...next, event: task.operation === 'detect' ? '분리된 연결의 검출 완료 무시' : '분리된 연결의 경로 요청 취소' };
  }
  if (task.operation === 'detect') {
    return { ...next, record: state.port, pending: [...pending, { ...task, operation: 'route' }],
      event: state.port === 'SDP' ? 'PC 일반 포트(SDP) 판정 · USB로 기록' : '충전 전용 포트(DCP) 판정 · 충전기로 기록' };
  }
  return { ...next, usb: state.port === 'SDP', event: state.port === 'SDP'
    ? 'D+·D− 스위치를 USB로 설정' : '충전기 분기 선택 · AP USB 경로는 OPEN 유지' };
}
