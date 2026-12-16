import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { lightBench } from './board-studio.js';
import { assemble } from './phone-model.js';

export function mountPhone(host,onLoss) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene();
  lightBench(scene,renderer);
  const {frame,lid,sys,bat,input}=assemble(scene);
  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,80);
  camera.position.set(-3,-8,15);
  const canvas=renderer.domElement;
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.minZoom=.72;
  controls.maxZoom=3;
  // Target XYZ, viewing direction XYZ and orthographic zoom.
  const views={
    inside: [0,0,0,-3,-8,15,1],
    shell: [0,0,0,-3,-8,15,1],
    parts: [0,0,0,0,-16,6,.72],
    port: [-3.67,0,.2,-6,-4,14,2.7],
    charger: [-2.46,0,.28,-1,-3,16,1.55],
    battery: [-.3,-.12,.28,0,-2,16,1.85],
  };
  let current='inside';
  const draw=()=>renderer.render(scene,camera);
  let moving=false;
  controls.addEventListener('change',()=>{ if (!moving) draw(); });
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if(!w || !h) return;
    const unit=Math.max(10.3/w,5.9/h)/2;
    Object.assign(camera,{left:-w*unit,right:w*unit,top:h*unit,bottom:-h*unit});
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(w,h,false);
    draw();
  }
  const observer=new ResizeObserver(resize);
  let animation;
  const buttons=document.querySelectorAll('[data-mode]');
  const caption=document.querySelector('#focus-caption');
  function view(mode) {
    cancelAnimationFrame(animation);
    current=mode;
    for (const b of buttons) {
      const active=b.dataset.mode===mode;
      b.setAttribute('aria-pressed',String(active));
      if (active) caption.textContent=b.dataset.caption || '';
    }
    const [x,y,z,dx,dy,dz,zoom]=views[mode];
    const goal=new T.Vector3(x,y,z);
    const offset=new T.Vector3(dx,dy,dz);
    const initial=controls.target.clone();
    const startOffset=camera.position.clone().sub(initial);
    // Rotate around the target even when starting from the opposite side.
    const rotation=new T.Quaternion().setFromUnitVectors(startOffset.clone().normalize(),offset.normalize());
    const startZoom=camera.zoom, from=lid.position.z;
    const target=mode==='parts'?2.35:0;
    lid.visible=mode==='shell'||mode==='parts';
    input.visible=mode!=='shell';
    const start=performance.now();
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:540;
    function move(time) {
      const t=duration?T.MathUtils.clamp((time-start)/duration,0,1):1;
      const f=t*t*(3-2*t);
      lid.position.z=T.MathUtils.lerp(from,target,f);
      frame.position.z=-lid.position.z;
      controls.target.lerpVectors(initial,goal,f);
      camera.position.copy(startOffset).applyQuaternion(new T.Quaternion().slerp(rotation,f)).add(controls.target);
      camera.zoom=T.MathUtils.lerp(startZoom,zoom,f);
      camera.updateProjectionMatrix();
      moving=true;
      controls.update();
      moving=false;
      draw();
      if(t<1) animation=requestAnimationFrame(move);
    }
    move(start);
  }
  lid.visible=false;
  resize();
  observer.observe(host);
  host.append(canvas);
  for (const button of buttons) button.onclick=()=>view(button.dataset.mode);
  document.querySelector('#reset').onclick=()=>view(current);
  canvas.addEventListener('webglcontextlost',()=>{
    cancelAnimationFrame(animation);
    observer.disconnect();
    controls.dispose();
    canvas.remove();
    onLoss();
  });
  return {
    update(system,battery) {
      sys.material.color.setHex(0xffb357).multiplyScalar(.35+.65*system/9);
      bat.visible=battery>0;
      bat.material.color.setHex(0x52ffbd).multiplyScalar(.25+.75*battery/8);
      draw();
    }
  };
}
