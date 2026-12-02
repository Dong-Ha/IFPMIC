import * as T from 'three';
import { lightBench, boardFinish } from './board-studio.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const copper = 0xda862f, aqua = 0x32cfbe, violet = 0xaf68dc;
const terminals = [-.65,.65];
const presets = {
  all: { target:[0,.05,-.42], angle:[2.1,7,8.3], width:10.9 },
  shunt: { target:[0,.37,.02], angle:[1.1,6.0,6.5], width:5.1 },
  inputs: { target:[0,.19,-1.3], angle:[.1,7,3.1], width:5.1 },
};
export function mountSense(host) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34,1,.1,90);
  const orbit = new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false; orbit.minDistance=2.1; orbit.maxDistance=27;
  const releaseEnvironment=lightBench(scene,renderer);
  const surface=(color,metalness=0,roughness=.48)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const board=surface(0x14564e,.32,.34),dark=surface(0x20262e,.08,.69),silver=surface(0xc0cbd0,.88,.23),foil=surface(0xc5cbd2,.91,.31);
  const amber=surface(copper,.57,.28), traces=[surface(aqua),surface(violet)];
  function place(geometry,material,x,y,z) {
    const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);scene.add(obj); return obj;
  }
  function block(x,y,z,w,h,d,material,r=.035){
    return place(new RoundedBoxGeometry(w,h,d,2,r),material,x,y,z);
  }
  function mark(text,x,y,z,width,color='#eaf6eb'){
    const c=document.createElement('canvas'),ctx=c.getContext('2d');
    ctx.font='bold 80px monospace';
    c.width=Math.ceil(ctx.measureText(text).width)+20;c.height=100;
    ctx.fillStyle=color;ctx.font='bold 80px monospace';ctx.textAlign='center';ctx.fillText(text,c.width/2,77);
    const height=Math.min(.38,width*c.height/c.width);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    const label=place(new T.PlaneGeometry(height*c.width/c.height,height),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),x,y,z);
    label.rotation.x=-Math.PI/2;
  }
  function wire(points,material,r){
    for(let i=1;i<points.length;i++){
      const a=new T.Vector3(...points[i-1]),b=new T.Vector3(...points[i]),d=b.clone().sub(a);
      const m=place(new T.CylinderGeometry(r,r,d.length(),12),material,0,0,0);
      m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
      place(new T.SphereGeometry(r,10,8),material,...points[i]);
    }
  }
  block(0,-.16,-.48,8.65,.29,5.05,board,.13);
  boardFinish(scene,{width:8.65,depth:5.05,z:-.48,top:-.015,footprints:[[-3,.05,1.86,2.47],[3.02,.14,1.69,1.63],[0,-2.03,1.75,.91],[0,.2,1.64,.72]]});
  for(const x of [-4,4])for(const z of [-2.68,1.72]){
    const ring=place(new T.RingGeometry(.095,.17,24),new T.MeshBasicMaterial({color:0xc7ad7d}),x,.002,z);ring.rotation.x=-Math.PI/2;
    const hole=place(new T.CircleGeometry(.091,24),dark,x,.004,z);hole.rotation.x=-Math.PI/2;
  }
  block(-3,.22,.05,1.86,.42,2.47,foil,.15);
  // Crimped pouch edges and an insulating band distinguish the cell from the IC packages.
  for(const x of [-3.9,-2.1])block(x,.18,.05,.14,.13,2.3,foil,.04);
  block(-3,.45,.01,1.57,.042,2.11,surface(0x213d48,.16,.56),.06);
  block(-3,.46,.86,1.80,.045,.11,foil,.02);
  mark('CELL',-3,.476,-.13,1.41);mark('+',-2.47,.477,.42,.55);
  block(3.02,.24,.14,1.69,.42,1.63,dark,.08);mark('SYS',3.02,.457,.06,1.55);
  for(let i=0;i<6;i++)for(const side of [-1,1])block(2.43+i*.23,.11,.14+side*.86,.1,.12,.33,silver,.01);
  for(const x of [-1.7,1.7])block(x,.12,.2,1.9,.17,.38,amber);
  block(0,.24,.2,1.38,.28,.69,surface(0x383d36));mark('R010',0,.384,.2,1.22);
  for(const x of terminals)block(x,.25,.2,.26,.31,.72,silver);
  block(-2.08,.23,.2,.27,.3,.28,amber);
  block(2.15,.23,.2,.28,.3,.28,amber);
  block(0,.22,-2.03,1.75,.39,.91,dark,.08);mark('FG',0,.421,-2.07,1.27);
  for(let i=0;i<6;i++)for(const side of [-1,1])block(-.67+i*.27,.095,-2.03+side*.47,.12,.13,.29,silver,.01);
  for(const [i,x] of terminals.entries()){
    const sign=Math.sign(x);
    wire([[x,.39,.03],[x,.39,-.16],[x,.075,-.44],[sign*.98,.075,-.76],[sign*.98,.075,-1.11],[sign*.405,.14,-1.57]],traces[i],.047);
    mark(i?'B':'A',x,.02,.98,.66,i?'#ecc2ff':'#a0fff1');
  }
  for(let i=0;i<4;i++){
    const x=1.9+i*.4;
    block(x,.08,-2.28,.24,.13,.41,silver,.02);block(x,.1,-2.28,.245,.125,.24,dark,.02);
  }
  const arrows=new T.Group();scene.add(arrows);
  const arrowMaterial=new T.MeshBasicMaterial({color:0xffe29b});
  for(const x of [-1.47,1.47]){
    const glyph=new T.Mesh(new T.ConeGeometry(.15,.36,5),arrowMaterial);
    glyph.position.set(x,.4,.2); arrows.add(glyph);
  }
  let current=1, view='all', frame=0, started=0, disposed=false;
  const draw=()=>{if(!disposed)renderer.render(scene,camera);};
  orbit.addEventListener('change',draw);
  function aim(name){
    view=name;const pose=presets[name];const target=new T.Vector3(...pose.target);
    const distance=pose.width/(2*Math.tan(camera.fov*Math.PI/360)*Math.min(1.55,camera.aspect));
    orbit.target.copy(target);camera.position.copy(new T.Vector3(...pose.angle).normalize().multiplyScalar(distance).add(target));
    orbit.update();draw();
  }
  const resize=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();aim(view);
  });resize.observe(host);
  function paint(now){
    const t=Math.max(0,Math.min(1,(now-started)/1800));
    arrows.children.forEach((m,i)=>{
      const offset=t===1?0:((t*2)%1-.5)*.64;
      m.position.x=(i?1.47:-1.47)-Math.sign(current)*offset;
    });draw();
    if(t<1)frame=requestAnimationFrame(paint);
  }
  return {
    aim,
    update(amps,selection){
      current=amps;arrows.visible=current!==0;
      for(const m of arrows.children)m.rotation.z=Math.sign(current)*Math.PI/2;
      amber.color.setHex(current?copper:0xaaa89a);
      for(const [i,m] of traces.entries()){
        const active=selection==='both'||selection===(i?'B':'A');
        m.color.setHex(active?(i?violet:aqua):0x607971);m.emissive.setHex(active?(i?violet:aqua):0);m.emissiveIntensity=.18;
      }
      cancelAnimationFrame(frame);started=performance.now();
      paint(started+(current===0||matchMedia('(prefers-reduced-motion: reduce)').matches?1800:0));
    },
    dispose(){
      disposed=true;cancelAnimationFrame(frame);resize.disconnect();orbit.dispose();
      scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();});releaseEnvironment();renderer.dispose();
    }
  };
}
