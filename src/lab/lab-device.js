import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { lightBench } from './board-studio.js';
import { assemble } from './phone-model.js';

function dataSwitch({core,plug,input}) {
  const layer=new T.Group();
  core.add(layer);
  const inset=new T.Mesh(new T.BoxGeometry(2.41,.88,.05),new T.MeshBasicMaterial({color:0x172932}));
  inset.position.set(-1.3,.84,.45); layer.add(inset);
  function chip(x,text) {
    const c=document.createElement('canvas');
    c.width=256; c.height=120;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#10171e'; ctx.fillRect(0,0,256,120);
    ctx.font='bold 65px monospace'; ctx.fillStyle='#eff9ff';
    ctx.textAlign='center'; ctx.fillText(text,128,82);
    const block=new T.Mesh(new T.BoxGeometry(.93,.47,.12),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));
    block.position.set(x,.83,.54);
    layer.add(block);
  }
  chip(-2.86,'MUIC');
  chip(-.62,'AP');
  const blades=[];
  for (const [i,color] of [0x84f6ce,0xf9ba65].entries()) {
    const y=.92-i*.19;
    const material=new T.MeshBasicMaterial({color});
    function wire(from,to) {
      const curve=new T.LineCurve3(new T.Vector3(...from,.57),new T.Vector3(...to,.57));
      layer.add(new T.Mesh(new T.TubeGeometry(curve,2,.024,6),material));
    }
    const x=-3.68+.16*i;
    wire([x,.16],[x,y]); wire([x,y],[-3.32,y]);
    wire([-2.4,y],[-2.08,y]); wire([-1.54,y],[-1.08,y]);
    const blade=new T.Mesh(new T.BoxGeometry(.55,.048,.048).translate(.275,0,0),material);
    blade.position.set(-2.08,y,.57);
    blades.push(blade); layer.add(blade);
  }
  return ({port,usb})=>{
    plug.position.x=port?0:-.85;
    input.visible=!!port;
    blades.forEach((blade,i)=>{blade.rotation.z=usb?0:(i?-1:1)*.57;});
  };
}

function pdSignal({cc,input,transmit},draw) {
  cc.visible=true;
  let frame;
  return step=>{
    cancelAnimationFrame(frame);
    input.material.color.setHex(step.volts===9?0x78efff:step.volts===7?0x62baff:0x428dc7);
    const reverse=step.direction==='단말 → 어댑터';
    transmit(0);
    if((!reverse && step.direction!=='어댑터 → 단말') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start=performance.now();
    function signal(now) {
      const t=T.MathUtils.clamp((now-start)/740,0,1);
      transmit(reverse?1-t:t);
      draw();
      if(t<1) frame=requestAnimationFrame(signal);
    }
    frame=requestAnimationFrame(signal);
  };
}

function marker(core) {
  const ring=new T.Mesh(new T.RingGeometry(.115,.166,40),new T.MeshBasicMaterial({color:0xfff3c4,side:T.DoubleSide}));
  core.add(ring);
  return (x,y)=>ring.position.set(x,y,.56);
}

function distribution({core,input,sys,bat}) {
  const point=marker(core);
  return s=>{
    sys.visible=s.systemPower>0;
    bat.visible=s.batteryPower>0;
    input.visible=s.inputCurrent>0;
    sys.material.color.setHex(0xffb357).multiplyScalar(.35+.65*s.systemPower/5);
    bat.material.color.setHex(0x52ffbd).multiplyScalar(.25+.75*s.batteryPower/8);
    if(s.probe==='battery') point(-1.76,-.98);
    else point(-3,0);
  };
}

function cableEnds({core,cable,input}) {
  const point=marker(core);
  const adapter=new T.Mesh(new RoundedBoxGeometry(1.48,1.55,.82,3,.17),new T.MeshStandardMaterial({color:0xdce3e9}));
  adapter.position.set(-8.06,0,.19);
  core.add(adapter);
  const stamp=document.createElement('canvas');
  stamp.width=256; stamp.height=128;
  const ctx=stamp.getContext('2d');
  ctx.font='bold 86px monospace'; ctx.fillStyle='#355166';
  ctx.fillText('5 V',50,96);
  const label=new T.Mesh(new T.PlaneGeometry(1.08,.54),new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true}));
  label.position.set(-8.06,0,.603); core.add(label);
  cable.scale.y=.43;
  cable.position.x=-6.30;
  const rail=new T.Mesh(new T.BoxGeometry(3.32,.062,.062),new T.MeshBasicMaterial());
  rail.position.set(-5.7,0,.43);
  core.add(rail);
  return ({pin,power,probe})=>{
    rail.material.color.setHex(0x78ccff).lerp(new T.Color(0xffb145),Math.min(1,(5-pin)/.5));
    input.material.color.setHex(0x78ccff).multiplyScalar(power.inputCurrent/2);
    point(probe==='adapter'?-7.33:-3,0);
  };
}

function batteryLevel({core,plug,bat,input,probe}) {
  input.visible=plug.visible=false;
  const level=new T.Mesh(new T.BoxGeometry(2.85,.52,.045).translate(1.425,0,0),new T.MeshBasicMaterial());
  level.position.set(-1.54,.02,.49);
  const track=new T.Mesh(new T.BoxGeometry(2.99,.66,.04),new T.MeshBasicMaterial({color:0x111e26}));
  track.position.set(-.115,.02,.46);
  const arrow=new T.Mesh(new T.ConeGeometry(.095,.22,16),new T.MeshBasicMaterial());
  arrow.position.set(-2.01,-.98,.59);
  core.add(track,level,arrow);
  return ({amps,soc,gauge})=>{
    const color=amps<0?0xffb565:0x80f4ce;
    level.scale.x=soc/100;
    level.visible=soc>0;
    level.material.color.setHex(color);
    arrow.visible=bat.visible=amps!==0;
    arrow.rotation.z=amps<0?Math.PI/2:-Math.PI/2;
    arrow.material.color.setHex(color);
    bat.material.color.setHex(color);
    probe.visible=gauge;
  };
}

const views={
  gauge: { target:[-.74,0,.22], zoom:1.62, setup:batteryLevel },
  cable: { target:[-5.5,0,.2], zoom:1.42, setup:cableEnds },
  charger: { target:[-.38,0,.25], zoom:1.15, setup:distribution },
  pdic: { target:[-3.5,.33,.24], zoom:2.3, setup:pdSignal },
  muic: { target:[-2.49,.46,.3], zoom:1.72, setup:dataSwitch },
};

export function mountDevice(root,drawing,fallback) {
  const host=root.querySelector('.lab-canvas');
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const scene=new T.Scene();
  const release=lightBench(scene,renderer);
  const model=assemble(scene);
  model.lid.visible=model.sys.visible=model.bat.visible=false;
  const {target,zoom,setup}=views[root.dataset.focus];

  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,80);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;
  controls.minZoom=.6; controls.maxZoom=4;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  host.append(renderer.domElement);
  root.hidden=false;
  const draw=()=>{ if(!host.hidden) renderer.render(scene,camera); };
  const update=setup(model,draw);
  function fit() {
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h) return;
    const scale=Math.max(10.5/w,5.9/h)/2;
    Object.assign(camera,{left:-w*scale,right:w*scale,top:h*scale,bottom:-h*scale});
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    draw();
  }
  const buttons=root.querySelectorAll('[data-camera]');
  function select(name) {
    for(const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.camera===name));
    host.hidden=name==='drawing';
    drawing.hidden=!host.hidden;
    if(host.hidden) return;
    const wide=root.dataset.focus==='cable';
    controls.target.fromArray(name==='all'?[wide?-2.4:0,0,0]:target);
    camera.position.set(...(name==='top'?[0,0,16]:[-2,-6,16])).add(controls.target);
    camera.zoom=name==='all'?(wide ? .72 : 1):zoom;
    controls.update(); fit();
  }
  buttons.forEach(b=>b.onclick=()=>select(b.dataset.camera));
  select('focus');
  controls.addEventListener('change',draw);
  const observer=new ResizeObserver(fit);
  observer.observe(host);
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    observer.disconnect(); controls.dispose(); release(); fallback();
  });
  return sample=>{ update(sample); draw(); };
}
