import { connectViewer } from './lab-viewer';
import { bindSceneControls } from './scene-controls';
import { changeTick, endTick, ticksPerSecond, defaultSettings, sampleAt } from './power';
import { deviceScene, initialView, type Probe } from './scene';

export function startLab() {
  const root = document.getElementById('charger-lab');
  if (!root) return;
  const showDevice=connectViewer();
  function get<T extends Element = HTMLElement>(id: string): T {
    return root!.querySelector<T>('#' + id)!;
  }
  const device = get<SVGSVGElement>('device'), plot = get<SVGSVGElement>('plot');
  const time = get<HTMLInputElement>('time');
  const settings = { ...defaultSettings }, view = { ...initialView };
  const controls = ['load', 'inputLimit', 'chargeTarget'] as const;
  let probe: Probe = 'input', tick = 0, playing = false, frame = 0;
  let before = sampleAt(0, settings), after = sampleAt(changeTick, settings);
  let lastSceneTick = -1;
  const sample = () => tick < changeTick ? before : after;
  function drawScene() {
    const s=sample();
    showDevice({...s,probe}, (probe==="input"?"충전기 입력":"배터리 단자")+" 측정 중 · 시스템 "+s.systemPower.toFixed(2)+" W · 배터리 "+s.batteryPower.toFixed(2)+" W");
    device.innerHTML = deviceScene(sample(), view.yaw, view.tilt, probe);
    lastSceneTick = tick < changeTick ? 0 : changeTick;
  }
  function selectProbe(next: Probe) {
    probe = next;
    for (const id of ['input','battery']) get('meter-'+id).setAttribute('aria-pressed', String(id === probe));
    drawScene();
  }
  const xAt = (t: number) => 41 + 539 * t / endTick;
  const yAt = (amps: number) => 124 - amps * 34;
  function paintTime() {
    const s = sample(), x = String(xAt(tick)), seconds = (tick/ticksPerSecond).toFixed(1);
    time.value = String(tick);
    time.setAttribute('aria-valuetext', seconds+'초');
    get('clock').textContent = seconds+' s';
    get('cursor').setAttribute('x1',x);
    get('cursor').setAttribute('x2',x);
    for (const [id, amps] of [['input',s.inputCurrent],['battery',s.batteryCurrent]] as const) {
      get(id+'-dot').setAttribute('cx',x);
      get(id+'-dot').setAttribute('cy',String(yAt(amps)));
    }
    get<HTMLButtonElement>('step').disabled = tick === endTick;
    if ((tick < changeTick ? 0 : changeTick) === lastSceneTick) return;
    drawScene();
    get('iin').textContent = s.inputCurrent.toFixed(2);
    get('ibat').textContent = s.batteryCurrent.toFixed(2);
    const conditions: string[] = [];
    if (s.inputLimited) conditions.push('입력 전류가 상한에 도달했습니다.');
    if (s.atTarget) conditions.push('충전 전류가 목표값에 도달했습니다.');
    if (s.shortage > 0) conditions.push('시스템에 공급할 전력이 '+s.shortage.toFixed(2)+' W 부족합니다.');
    get('status').textContent = conditions.join(' ');
  }
  function updateScenario() {
    before = sampleAt(0,settings);
    after = sampleAt(changeTick,settings);
    for (const key of controls) {
      const unit = key === 'load' ? ' W' : ' A';
      get<HTMLInputElement>(key).value = String(settings[key]);
      const value = settings[key].toFixed(1)+unit;
      get(key+'-out').textContent = value;
      get(key).setAttribute('aria-valuetext', value);
    }
    for (const [id,key] of [['input','inputCurrent'],['battery','batteryCurrent']] as const) {
      get(id+'-path').setAttribute('d','M41 '+yAt(before[key])+' H'+xAt(changeTick)+' V'+yAt(after[key])+' H580');
    }
    for (const [prefix, s] of [['before',before],['after',after]] as const) {
      [s.inputCurrent,s.batteryCurrent,s.systemPower,s.batteryPower].forEach((v,i) => {
        get(prefix+'-'+i).textContent = v.toFixed(2)+(i < 2 ? ' A' : ' W');
      });
    }
    lastSceneTick = -1;
    paintTime();
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
    get('play').textContent = '재생';
  }
  function play() {
    pause();
    if (tick === endTick) tick = 0;
    const first = tick, start = performance.now();
    playing = true;
    get('play').textContent = '일시 정지';
    paintTime();
    function advance(now: number) {
      if (!playing) return;
      const next = Math.min(endTick,first+Math.floor((now-start)*ticksPerSecond/1000));
      if (next !== tick) { tick = next; paintTime(); }
      if (tick === endTick) pause();
      else frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  function seek(next: number) {
    pause();
    tick = Math.max(0,Math.min(endTick,Math.round(next)));
    paintTime();
  }
  for (const key of controls) {
    get<HTMLInputElement>(key).addEventListener('input',event => {
      pause();
      settings[key] = Number((event.currentTarget as HTMLInputElement).value);
      tick = changeTick;
      updateScenario();
    });
  }
  get('defaults').onclick = () => {
    pause(); Object.assign(settings,defaultSettings); tick = 0; updateScenario();
  };
  get('play').onclick = () => playing ? pause() : play();
  get('restart').onclick = () => { tick = 0; play(); };
  get('step').onclick = () => seek(tick+1);
  time.oninput = () => seek(Number(time.value));
  plot.addEventListener('click',event => {
    const bounds = plot.getBoundingClientRect();
    seek(((event.clientX-bounds.left)/bounds.width*600-41)/539*endTick);
  });
  get('meter-input').onclick = () => selectProbe('input');
  get('meter-battery').onclick = () => selectProbe('battery');
  bindSceneControls(device, view, drawScene, selectProbe);
  document.addEventListener('visibilitychange', () => { if(document.hidden) pause(); });
  updateScenario();
}
