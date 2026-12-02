import { initialView, type Probe } from './scene';

export function bindSceneControls(device: SVGSVGElement, view: typeof initialView, drawScene: () => void, selectProbe: (probe: Probe) => void) {
  function rotate(yaw: number, tilt: number) {
    view.yaw = Math.max(-32,Math.min(25,yaw));
    view.tilt = Math.max(32,Math.min(68,tilt));
    drawScene();
  }
  document.getElementById('left')!.onclick = () => rotate(view.yaw-8,view.tilt);
  document.getElementById('right')!.onclick = () => rotate(view.yaw+8,view.tilt);
  document.getElementById('view-reset')!.onclick = () => rotate(initialView.yaw,initialView.tilt);
  let drag: { id: number; x: number; y: number; yaw: number; tilt: number; hit?: string; moved: boolean } | null = null;
  device.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    const hit = (event.target as Element).closest<SVGElement>('[data-probe]')?.dataset.probe;
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY,...view,hit,moved:false};
    device.setPointerCapture(event.pointerId);
  });
  device.addEventListener('pointermove',event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
    if (Math.abs(dx)+Math.abs(dy)>4) drag.moved = true;
    if (drag.moved) rotate(drag.yaw+dx*.24,drag.tilt+dy*.18);
  });
  device.addEventListener('pointerup',event => {
    if (drag?.id === event.pointerId && !drag.moved && (drag.hit==='input' || drag.hit==='battery' || drag.hit==='adapter')) selectProbe(drag.hit);
    drag = null;
  });
  device.addEventListener('lostpointercapture',() => { drag = null; });
}
