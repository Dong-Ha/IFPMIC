import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { lightBench } from './board-studio.js';

// Local XY plane faces the removable rear cover. The port is on the left.
function assemble(scene) {
  const frame = new T.Group(), core = new T.Group(), lid = new T.Group();
  scene.add(frame, core, lid);
  const alloy = new T.MeshStandardMaterial({color:0x94a6b6,metalness:.82,roughness:.3});
  const black = new T.MeshStandardMaterial({color:0x161d26,roughness:.46});
  const pcb = new T.MeshStandardMaterial({color:0x136053});
  const gold = new T.MeshStandardMaterial({color:0xe6ad59,metalness:.6});
  function block(group,mat,x,y,z,w,h,d,r=.04) {
    const obj = new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),mat);
    obj.position.set(x,y,z);
    group.add(obj);
    return obj;
  }
  function disc(group,mat,x,y,z,r,d) {
    const obj = new T.Mesh(new T.CylinderGeometry(r,r,d,48),mat);
    obj.rotation.x = Math.PI/2;
    obj.position.set(x,y,z);
    group.add(obj);
  }
  function print(group,text,x,y,z,width) {
    const c=document.createElement('canvas');
    c.width=512; c.height=96;
    const ctx=c.getContext('2d');
    ctx.font='bold 66px monospace'; ctx.fillStyle='#ffffff';
    ctx.textAlign='center'; ctx.fillText(text,256,72,500);
    const plane=new T.Mesh(new T.PlaneGeometry(width,width*96/512),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
    plane.position.set(x,y,z);
    group.add(plane);
  }
  block(frame,alloy,0,0,-.24,8,3.86,.47,.23);
  block(frame,black,0,0,-.02,7.88,3.74,.11);
  block(frame,black,0,0,-.49,7.9,3.76,.08);
  for(const x of [.65,1.52,2.15]) block(frame,alloy,x,1.95,-.23,.54,.08,.13);
  block(core,pcb,0,0,.08,7.68,3.56,.1);
  block(core,alloy,-3.78,0,.17,.61,.68,.24);
  block(core,black,-4.09,0,.17,.03,.54,.14);
  block(core,alloy,-4.45,0,.17,.74,.72,.3);
  const cable=new T.Mesh(new T.CylinderGeometry(.14,.14,5,24),black);
  cable.rotation.z=Math.PI/2; cable.position.set(-7.28,0,.17); core.add(cable);
  for (const x of [-3.58,-2.02,1.94,3.55]) {
    for (const y of [-1.5,1.5]) {
      disc(core,alloy,x,y,.16,.105,.05);
      block(core,black,x,y,.19,.12,.024,.01);
    }
  }
  const pad=new T.BoxGeometry(.12,.057,.045);
  const pads=new T.InstancedMesh(pad,gold,96);
  let i=0;
  for(const x of [-3.56,-3.31,-2.98,-2.73,1.92,2.17,2.42,2.67]) {
    for(const sign of [-1,1]) for(let j=0;j<6;j++)
      pads.setMatrixAt(i++,new T.Matrix4().makeTranslation(x,sign*(.67+j*.125),.17));
  }
  core.add(pads);
  block(core,black,-2.49,0,.22,1.22,1.03,.19);
  block(core,black,2.29,.42,.22,1.13,1.05,.19);
  block(core,alloy,2.33,-.87,.22,1.03,.78,.16);
  print(core,'CHG',-2.49,0,.32,1);
  print(core,'SYS',2.29,.42,.32,1);
  block(core,alloy,-.11,-.12,.22,3.39,2.94,.22,.11);
  block(core,black,-.11,-.12,.34,3.25,2.77,.05);
  print(core,'Li-ion',-.11,-.08,.37,1.75);
  print(core,'4.0 V',-.11,-.53,.37,1.1);
  block(lid,new T.MeshStandardMaterial({color:0x456885,metalness:.45,roughness:.28}),0,0,.5,7.96,3.82,.22,.11);
  print(lid,'IFPMIC',0,0,.62,2.1);
  const glass=new T.MeshStandardMaterial({color:0x203b6c,roughness:.09,metalness:.54});
  for (const group of [core,lid]) {
    const z = group === core ? .24 : .68;
    for (const y of [-.96,0,.96]) {
      disc(group,alloy,3.36,y,z,.41,.18);
      disc(group,black,3.36,y,z+.1,.36,.055);
      disc(group,glass,3.36,y,z+.14,.22,.035);
      disc(group,black,3.36,y,z+.16,.126,.015);
    }
  }
  // Functional paths above the board, not physical PCB traces.
  function path(color,points) {
    const line=new T.CurvePath();
    const nodes=points.map(([x,y])=>new T.Vector3(x,y,.38));
    nodes.slice(1).forEach((p,i)=>line.add(new T.LineCurve3(nodes[i],p)));
    const mesh=new T.Mesh(new T.TubeGeometry(line,100,.046,8,false),
      new T.MeshBasicMaterial({color,toneMapped:false}));
    core.add(mesh);
    return mesh;
  }
  const input=path(0x75c8ff,[[-4.15,0],[-3.1,0]]);
  const sys=path(0xffb357,[[-2.49,.51],[-2.49,1.52],[2.28,1.52],[2.28,.96]]);
  const bat=path(0x52ffbd,[[-2.49,-.51],[-2.49,-.98],[-1.77,-.98]]);
  return { frame,core,lid,sys,bat,input };
}

export function mountPhone(host,onLoss) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene();
  lightBench(scene,renderer);
  const {frame,core,lid,sys,bat,input}=assemble(scene);
  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,80);
  camera.position.set(-4,-8,15);
  const canvas=renderer.domElement;
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.minZoom=.72;
  controls.maxZoom=3;
  const normal=camera.position.clone();
  const exploded=new T.Vector3(0,-16,6);
  let split=false;
  function reset() {
    camera.position.copy(split ? exploded : normal);
    camera.zoom=split ? .72 : 1;
    camera.updateProjectionMatrix();
    controls.update();
    draw();
  }
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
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
  function view(mode) {
    cancelAnimationFrame(animation);
    split=mode==='parts';
    input.visible=mode!=='shell';
    const initial=camera.position.clone(), zoom=camera.zoom;
    const start=performance.now(), from=lid.position.z;
    const target=split?2.35:0;
    lid.visible=mode!=='inside';
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:450;
    function move(time) {
      const t=duration?Math.min(1,Math.max(0,(time-start)/duration)):1;
      const fraction=t*t*(3-2*t);
      lid.position.z=from+(target-from)*fraction;
      camera.position.lerpVectors(initial,split ? exploded : normal,fraction);
      camera.zoom=T.MathUtils.lerp(zoom,split ? .72 : 1,fraction);
      camera.updateProjectionMatrix();
      controls.update();
      frame.position.z=-lid.position.z;
      draw();
      if(t<1) animation=requestAnimationFrame(move);
    }
    move(start);
  }
  lid.visible=false;
  resize();
  observer.observe(host);
  host.append(canvas);
  const buttons=document.querySelectorAll('#views [data-mode]');
  for (const button of buttons) button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    view(button.dataset.mode);
  };
  document.querySelector('#reset').onclick=reset;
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
