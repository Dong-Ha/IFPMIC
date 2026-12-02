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
  return { ...state, port, connection, event: 'VBUS에서 5 V 감지 · 포트 검출 시작',
    pending: [...state.pending, { connection, operation: 'detect' }] };
}
export function detach(state: Muic): Muic {
  if (!state.port) return state;
  const cleanup: Pending[] = state.record
    ? [{ connection: state.connection, operation: 'clear' }, { connection: state.connection, operation: 'open' }]
    : [];
  return { ...state, port: null, pending: [...cleanup, ...state.pending],
    event: '케이블 분리 · VBUS가 0 V로 내려가고 외부 데이터 경로가 끊김' };
}
export function advance(state: Muic): Muic {
  const [task, ...pending] = state.pending;
  if (!task) return state;
  const next = { ...state, pending };
  if (task.operation === 'clear') return { ...next, record: null, event: '드라이버가 연결 기록을 NONE으로 변경' };
  if (task.operation === 'open') return { ...next, usb: false, event: '데이터 스위치를 OPEN으로 설정' };
  if (!state.port || task.connection !== state.connection) {
    return { ...next, event: task.operation === 'detect' ? '이전 연결에서 뒤늦게 도착한 검출 결과 무시' : '이전 연결에서 요청한 데이터 경로 설정 취소' };
  }
  if (task.operation === 'detect') {
    return { ...next, record: state.port, pending: [...pending, { ...task, operation: 'route' }],
      event: state.port === 'SDP' ? 'PC 일반 USB 포트(SDP)로 판정 · 연결 종류를 USB로 기록' : '충전 전용 포트(DCP)로 판정 · 연결 종류를 충전기로 기록' };
  }
  return { ...next, usb: state.port === 'SDP', event: state.port === 'SDP'
    ? '데이터 스위치를 USB로 설정 · D+와 D−를 AP에 연결' : '충전 전용 포트이므로 데이터 스위치는 OPEN 유지' };
}
