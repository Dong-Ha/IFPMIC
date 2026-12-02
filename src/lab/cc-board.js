import * as T from 'three';
import { lightBench, boardFinish } from './board-studio.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const Y = 0.83; // Receptacle axis. +Z looks out of the receptacle toward the cable.
const pitch = 0.233;
const colors = [0xff9d28, 0x17c6df];
const poses = {
  board: [[7.4,8.8,10.4],[0,0,0.65],11.9],
  face: [[0,1.22,8.8],[0,Y,0.35],4.3],
  section: [[3.1,3.6,4.9],[0,Y,0],4.7],
  chip: [[3.7,5.5,-0.3],[0,0.22,-2],5],
};
const v = p => new T.Vector3(...p);
function capsule(path,w,h) {
  const r=h/2, a=w/2-r;
  path.moveTo(-a,-r); path.lineTo(a,-r);
  path.absarc(a,0,r,-Math.PI/2,Math.PI/2,false); path.lineTo(-a,r);
  path.absarc(-a,0,r,Math.PI/2,3*Math.PI/2,false); path.closePath();
  return path;
}

export function mountBoard(host) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.domElement.setAttribute('aria-hidden','true');
  host.prepend(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35,1,0.1,100);
  const orbit = new OrbitControls(camera,renderer.domElement);
  orbit.enablePan = false; orbit.minDistance=2; orbit.maxDistance=30;
  orbit.addEventListener('change',draw);
  const releaseEnvironment=lightBench(scene,renderer);
  const mat=(color,metalness=0,roughness=.46)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const pcb=mat(0x12534d,.32,.30), solder=mat(0xc7ccc7,.86,.27), gold=mat(0xedb65c,.78,.25), ink=mat(0x161c22,.1,.66);
  const silver=mat(0xdfdfd9,.94,.205), nose=mat(0xb8c6cc,.91,.24), rubber=mat(0x283239,.04,.76), tongue=mat(0x171b23,.08,.55);
  const indicator=mat(0xfff0b5), contacts=colors.map(c=>mat(c,.1)), track=colors.map(c=>mat(c,.15));
  const shells=[silver,nose,rubber,tongue]; // Make occluding parts translucent in inspection views.
  function mesh(parent,geometry,material,x,y,z){
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
  }
  function box(parent,x,y,z,w,h,d,material,r=0){
    return mesh(parent,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),material,x,y,z);
  }
  function ring(parent,x,y,z,w,h,len,t,material){
    const shape=capsule(new T.Shape(),w,h);
    shape.holes.push(capsule(new T.Path(),w-2*t,h-2*t));
    return mesh(parent,new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:12}),material,x,y,z);
  }
  function pipe(points,r,material,parent=scene){
    const curve=new T.CurvePath();
    points.slice(1).forEach((p,i)=>curve.add(new T.LineCurve3(v(points[i]),v(p))));
    mesh(parent,new T.TubeGeometry(curve,Math.max(48,points.length*12),r,7,false),material,0,0,0);
    return curve;
  }
  function lettering(text,x,y,z,width,rot=0){
    const c=document.createElement('canvas');c.width=Math.max(160,text.length*47);c.height=100;
    const ctx=c.getContext('2d');ctx.font='bold 69px monospace';ctx.textAlign='center';ctx.fillStyle='#e9f4e9';ctx.fillText(text,c.width/2,73);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    const m=mesh(scene,new T.PlaneGeometry(width,width*100/c.width),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),x,y,z);
    m.rotation.x=-Math.PI/2;m.rotation.z=rot;
  }
  box(scene,0,-.14,-2.2,5.9,.28,5.7,pcb,.10);
  boardFinish(scene,{width:5.9,depth:5.7,z:-2.2,top:0,footprints:[[0,-3.4,1.75,1.16],[0,-.06,3.5,1.14,false],[-2.33,-2.3,.4,2.35]]});
  for(const x of [-2.56,2.56]) for(const z of [-4.64,.31]){
    const eye=mesh(scene,new T.RingGeometry(.1,.19,24),new T.MeshBasicMaterial({color:0xb9b594}),x,.012,z);eye.rotation.x=-Math.PI/2;
    const hole=mesh(scene,new T.CircleGeometry(.095,24),ink,x,.014,z);hole.rotation.x=-Math.PI/2;
  }
  for(let i=0;i<6;i++){
    const z=-1.25-i*.42;
    box(scene,-2.33,.14,z,.4,.2,.19,solder,.025);box(scene,-2.33,.16,z,.23,.20,.195,ink,.015);
  }
  box(scene,0,.18,-3.4,1.75,.34,1.16,ink,.08);
  lettering('PDIC',0,.356,-3.45,1.4);
  lettering('TYPE-C',1.87,.018,-4.43,1.05);
  for(const side of [-1,1]) for(let i=0;i<6;i++) box(scene,side*.91,.09,-3.85+i*.17,.25,.12,.09,solder);
  ring(scene,0,Y,-.76,3.5,1.42,1.86,.08,silver);
  box(scene,0,Y,.04,2.95,.22,1.58,tongue,.085);
  const plug=new T.Group();scene.add(plug);plug.position.y=Y;
  ring(plug,0,0,-.48,3.21,1.17,1.72,.085,nose);
  box(plug,0,0,1.99,3.46,1.38,1.56,rubber,.26);
  box(plug,0,.696,2.05,.56,.033,.10,indicator,.015);
  const cable=mesh(plug,new T.CylinderGeometry(.30,.33,1.5,20),rubber,0,0,3.38);cable.rotation.x=Math.PI/2;
  for(let i=0;i<5;i++){
    const rib=mesh(plug,new T.TorusGeometry(.314-i*.003,.033,7,28),rubber,0,0,2.9+i*.14);
    rib.scale.y=.97;
  }
  const plugCC=mat(0xfff0bd,.2);
  const cx=(4-5.5)*pitch; // Receptacle mating face: A1..A12 left to right, B12..B1 below.
  for(const side of [1,-1]) for(let i=0;i<12;i++){
    const x=(i-5.5)*pitch, active=side===1?i===4:i===7;
    box(scene,x,Y+side*.124,.12,.126,.032,1.35,active?contacts[side===1?0:1]:gold);
  }
  box(plug,cx,.162,.27,.146,.046,1.38,plugCC);
  pipe([[cx,.184,.7],[cx,.32,1],[cx,.32,2]],.045,plugCC,plug);
  const routes = [0,1].map(i=>{
    const s=i?-1:1, x=s*cx, outer=i?1.42:-1.42;
    const points=[[x,Y+s*.125,.64],[x,Y+s*.125,-.64],[x,.09,-1.05],
      [outer,.09,-1.55],[outer,.09,-2.58],[outer*.71,.09,i?-3.51:-3.17],[i?.92:-.92,.10,i?-3.51:-3.17]];
    lettering(i?'CC2':'CC1',outer,.014,-2.05,.65,Math.PI/2);
    return pipe(points,.055,track[i]);
  });
  const pulse=mesh(scene,new T.SphereGeometry(.097,12,10),new T.MeshBasicMaterial({color:0xfff6c7}),0,0,0);
  let attached=false, flipped=false, progress=0, angle=0, frame=0, originTime=0, tracing=false;
  let currentView='board', cut=false, hasSize=false, alive=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tags=['contact','end'].map(name=>host.querySelector('[data-tag="'+name+'"]'));
  function draw(){
    if(!alive || !hasSize)return;
    renderer.render(scene,camera);
    const side=Number(flipped);
    tags.forEach((tag,i)=>{
      tag.hidden=!attached || (!cut && currentView!=='chip');
      if(tag.hidden)return;
      const pos=routes[side].getPoint(i).project(camera);
      const left=(pos.x+1)*host.clientWidth/2, top=(1-pos.y)*host.clientHeight/2;
      tag.hidden=pos.z<0 || pos.z>1 || left<0 || left>host.clientWidth || top<0 || top>host.clientHeight;
      tag.style.left=Math.max(38,Math.min(host.clientWidth-38,left))+'px';
      tag.style.top=Math.max(32,top-7)+'px';
      tag.textContent=i ? 'PDIC '+(side?'CC2':'CC1') : '소켓 '+(side?'B5':'A5');
    });
  }
  function appearance(){
    shells.forEach(m=>{m.transparent=cut;m.opacity=cut?.13:1;m.depthWrite=!cut;m.needsUpdate=true;});
    gold.transparent=cut;gold.opacity=cut?.25:1;gold.depthWrite=!cut;
    for(let i=0;i<2;i++){
      const on=attached && i===Number(flipped);
      for(const m of [track[i],contacts[i]]){
        m.color.setHex(on?colors[i]:0x445351);m.emissive.setHex(on?colors[i]:0);m.emissiveIntensity=.42;
      }
    }
    pulse.visible=attached&&tracing;
  }
  function animate(now){
    frame=0;
    const t=T.MathUtils.clamp((now-originTime)/850,0,1), ease=t*t*(3-2*t);
    plug.position.z=T.MathUtils.lerp(startZ,progress,ease);
    plug.rotation.z=T.MathUtils.lerp(startAngle,angle,ease);
    if(tracing){
      const fraction=T.MathUtils.clamp((now-originTime)/1700,0,1);
      pulse.position.copy(routes[Number(flipped)].getPoint(fraction));
      if(fraction===1){tracing=false;pulse.visible=false;}
    }
    draw();
    if(t<1 || tracing) frame=requestAnimationFrame(animate);
  }
  let startZ=2.65,startAngle=0;plug.position.z=startZ;progress=startZ;
  function change(connected,reverse){
    attached=connected;flipped=reverse;startZ=plug.position.z;startAngle=plug.rotation.z;
    progress=attached?0:2.65;angle=flipped?Math.PI:0;tracing=false;
    cancelAnimationFrame(frame);appearance();originTime=performance.now()-(reduce.matches?850:0);animate(performance.now());
  }
  function view(name){
    currentView=name;
    const [pos,target,span]=poses[name];
    orbit.target.copy(v(target));
    const fov=camera.fov*Math.PI/180;
    const distance=(span/2)/(Math.tan(fov/2)*Math.min(camera.aspect,1.5));
    camera.position.copy(v(pos).sub(v(target)).normalize().multiplyScalar(distance).add(v(target)));
    orbit.update();draw();
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w || !h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();hasSize=true;view(currentView);
  }
  const observer=new ResizeObserver(resize);observer.observe(host);resize();appearance();draw();
  return {
    change,view,
    section(value){cut=value;appearance();draw();},
    trace(){
      if(!attached)return;
      startZ=progress;startAngle=angle;originTime=performance.now();cancelAnimationFrame(frame);
      tracing=!reduce.matches;appearance();animate(originTime+(reduce.matches?850:0));
    },
    destroy(){alive=false;cancelAnimationFrame(frame);observer.disconnect();orbit.dispose();
      scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.map?.dispose();obj.material?.dispose();});
      releaseEnvironment();renderer.dispose();renderer.domElement.remove();
    }
  };
}
