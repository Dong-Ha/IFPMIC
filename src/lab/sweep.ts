// A slider also acts as the playback cursor. The simulated clock is derived
// from elapsed time rather than from the browser's frame rate.
export function bindSweep(cursor: HTMLInputElement, perSecond: number, render: () => void) {
  const button = document.querySelector<HTMLButtonElement>('#play')!;
  const step = document.querySelector<HTMLButtonElement>('#step')!;
  const end = Number(cursor.max);
  let frame = 0;
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    button.textContent = '재생';
  }
  function show(value: number) {
    cursor.valueAsNumber = Math.min(end, value);
    step.disabled = cursor.valueAsNumber >= end;
    render();
  }
  function play() {
    pause();
    if (cursor.valueAsNumber >= end) show(0);
    const start = performance.now(), first = cursor.valueAsNumber;
    button.textContent = '일시 정지';
    function advance(now: number) {
      const next = Math.min(end, first + Math.floor((now-start)*perSecond/1000));
      if (next !== cursor.valueAsNumber) show(next);
      if (next === end) pause();
      else frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  function seek(value: number) { pause(); show(value); }
  cursor.addEventListener('input', () => seek(cursor.valueAsNumber));
  button.onclick = () => frame ? pause() : play();
  step.onclick = () => seek(cursor.valueAsNumber + 1);
  document.getElementById('restart')!.onclick = () => { seek(0); play(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  return seek;
}
