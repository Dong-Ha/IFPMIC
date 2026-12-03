import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { boardFinish, lightBench } from './board-studio.js';

const poses = {
  all: { x: 0, z: 0, width: 11.3 },
  input: { x: -2.35, z: -.1, width: 5.9 },
  battery: { x: 1.9, z: 1.05, width: 5.6 },
};

export function mountContractBoard(host) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.prepend(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, .1, 90);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.minDistance = 2.7;
  orbit.maxDistance = 32;
  orbit.maxPolarAngle = Math.PI * .47;
  const releaseLight = lightBench(scene, renderer);
  const surface = (color, metalness, roughness) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const solder = surface(0xbac6cc, .88, .23);
  const black = surface(0x202c33, .1, .64);
  const copper = surface(0xb87939, .65, .38);
  function box(x, y, z, w, h, d, material, radius = .04) {
    const part = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
    part.position.set(x, y, z);
    scene.add(part);
    return part;
  }
  function label(word, x, y, z, width) {
    const c = document.createElement('canvas');
    c.width = 384; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 66px monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#edf8f5'; ctx.fillText(word, 192, 73, 352);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
    const part = new T.Mesh(new T.PlaneGeometry(width, width / 4),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
    part.rotation.x = -Math.PI / 2; part.position.set(x, y, z); scene.add(part);
  }
  function chip(x, z, w, d, name) {
    box(x, .21, z, w, .38, d, black, .075);
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
      box(x + (i - 2) * w / 6, .085, z + side * d / 2, .095, .13, .26, solder);
    }
    label(name, x, .407, z, w);
  }
  box(0, -.13, 0, 9, .28, 4.9, surface(0x15564c, .29, .42), .14);
  boardFinish(scene, { width: 9, depth: 4.9, z: 0, top: .012,
    footprints: [[-3.93,0,1.05,1.45],[-1.8,-1.45,1.27,.79],[-.47,0,1.7,1.23],[3,-1.3,1.48,1.04],[3,1.22,1.9,1.37]] });
  box(-4.22, .22, 0, .95, .52, 1.4, solder, .11);
  box(-4.7, .22, 0, .03, .3, 1.11, black);
  box(-4.85, .22, 0, .45, .22, .77, black);
  label('USB-C', -3.89, .028, .98, 1.04);
  chip(-1.8, -1.45, 1.27, .79, 'PDIC');
  chip(-.47, 0, 1.7, 1.23, 'CHG');
  chip(3, -1.3, 1.48, 1.04, 'SYS');
  box(3, .19, 1.22, 1.9, .34, 1.37, solder, .12);
  box(3, .368, 1.22, 1.65, .03, 1.14, surface(0x23424c, .26, .46));
  label('CELL', 3, .39, 1.22, 1.58);
  box(1.56, .14, 1.22, .62, .23, .41, black);
  for (const x of [1.27,1.85]) box(x,.13,1.22,.14,.25,.43,solder);
  label('SHUNT', 1.55, .03, 1.78, 1.15);
  for(const [x,z] of [[-2.7,1.52],[-2.35,1.52],[-2,1.52],[.51,-1.65],[.86,-1.65]]) {
    box(x,.09,z,.21,.13,.41,solder); box(x,.11,z,.22,.13,.23,copper);
  }

  // Strips share their centreline with the travelling signal marker.
  function route(points, color) {
    const mat = new T.MeshBasicMaterial({ color });
    const strips = [];
    const path = new T.CurvePath();
    for (let i = 1; i < points.length; i++) {
      const [ax,az] = points[i-1], [bx,bz] = points[i];
      const a = new T.Vector3(ax,.065,az), b = new T.Vector3(bx,.065,bz);
      const part = box((ax+bx)/2,.065,(az+bz)/2,a.distanceTo(b),.04,1,mat,.012);
      part.rotation.y = -Math.atan2(bz-az,bx-ax);
      strips.push(part); path.add(new T.LineCurve3(a,b));
    }
    return { mat, strips, path, color };
  }
  const cc = route([[-3.8,-.4],[-3.26,-.4],[-3.26,-1.45],[-2.42,-1.45]],0xcaa3ff);
  const input = route([[-3.78,0],[-1.28,0]],0x84caff);
  const system = route([[.34,-.24],[.94,-.24],[1.53,-1.3],[2.28,-1.3]],0xf4b068);
  const battery = route([[.34,.24],[.73,.24],[1.09,1.22],[2.15,1.22]],0x62efd0);
  const marker = new T.Mesh(new T.SphereGeometry(.095,16,12),new T.MeshBasicMaterial({color:0xf6eaff}));
  scene.add(marker);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let view = 'all', signal = 0, frame = 0, started = 0;
  const draw = () => renderer.render(scene,camera);
  orbit.addEventListener('change',draw);
  function aim(next) {
    view = next;
    const {x,z,width} = poses[next];
    orbit.target.set(x,0,z);
    const distance = width / (2 * Math.tan(camera.fov*Math.PI/360) * Math.min(1.5,camera.aspect));
    camera.position.set(.23,.96,.76).normalize().multiplyScalar(distance).add(orbit.target);
    orbit.update(); draw();
  }
  function resize() {
    const w=host.clientWidth, h=host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); aim(view);
  }
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  function paint(now) {
    const progress = reduced.matches ? .55 : Math.min(1,(now-started)/650);
    marker.position.copy(cc.path.getPoint(signal>0?progress:1-progress));
    marker.position.y += .075; draw();
    if (!reduced.matches && progress<1) frame=requestAnimationFrame(paint);
  }
  return {
    aim,
    update(sample, message) {
      signal = message==='Request' ? -1 : ['Accept','PS_RDY'].includes(message) ? 1 : 0;
      cancelAnimationFrame(frame); marker.visible=Boolean(signal);
      for (const [branch,watts] of [[input,sample?.inputPower],[system,sample?.systemPower],[battery,sample?.batteryPower]]) {
        branch.mat.color.setHex(sample ? branch.color : 0x60726d);
        for (const strip of branch.strips) strip.scale.z=.045+(watts??0)*.017;
      }
      cc.mat.color.setHex(signal?0xe8c4ff:0x9573b5);
      for(const strip of cc.strips) strip.scale.z=.082;
      if(signal) { started=performance.now(); paint(started); } else draw();
    },
    dispose() {
      cancelAnimationFrame(frame); observer.disconnect(); orbit.dispose();
      scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
      releaseLight();renderer.dispose();
    }
  };
}
