import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// A local reflection rig for plated metal and solder. Generated once per WebGL context.
export function lightBench(scene, renderer) {
  renderer.setClearColor(0x17252f,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.87;
  let environment;
  if(renderer.extensions.has('EXT_color_buffer_float')){
    const room=new RoomEnvironment();
    const generator=new T.PMREMGenerator(renderer);
    try {
      environment=generator.fromScene(room,0,.1,100,{size:128});
      scene.environment=environment.texture;
      scene.environmentIntensity=.78;
      scene.environmentRotation.y=.65;
    } finally {
      room.dispose();
      generator.dispose();
    }
  } else {
    scene.add(new T.HemisphereLight(0xe5f3ff,0x85908c,1.1));
  }
  const key=new T.DirectionalLight(0xffecd3,1.6);
  key.position.set(-3,7,4);
  const rim=new T.DirectionalLight(0xb8e8ff,1.0);
  rim.position.set(4,4,-6);
  scene.add(key,rim);
  return ()=>{scene.environment=null;environment?.dispose();};
}

// Board finish, silk registration marks and soft contact shadows share one decal.
export function boardFinish(scene,{width,depth,z,top,footprints}){
  const pixels=115;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(width*pixels);
  canvas.height=Math.ceil(depth*pixels);
  const ctx=canvas.getContext('2d');
  ctx.scale(pixels,pixels);
  ctx.translate(width/2,depth/2-z);
  ctx.lineWidth=.014;
  ctx.strokeStyle='rgba(204,227,210,.48)';
  ctx.beginPath();ctx.roundRect(-width/2+.15,z-depth/2+.15,width-.3,depth-.3,.12);ctx.stroke();
  for(const [x,cz,w,d,shadow=true] of footprints){
    ctx.save();
    ctx.shadowColor='rgba(4,14,17,.85)';
    ctx.shadowBlur=13;ctx.shadowOffsetY=5;
    ctx.fillStyle='rgba(10,23,26,.65)';
    if(shadow)ctx.fillRect(x-w/2,cz-d/2,w,d);
    ctx.restore();
    const dx=w/2+.085,dz=d/2+.085;
    for(const sx of [-1,1])for(const sz of [-1,1]){
      ctx.beginPath();ctx.moveTo(x+sx*(dx-.15),cz+sz*dz);
      ctx.lineTo(x+sx*dx,cz+sz*dz);ctx.lineTo(x+sx*dx,cz+sz*(dz-.15));ctx.stroke();
    }
  }
  // Exposed edge vias help judge scale without competing with the active nets.
  for(const side of [-1,1]){
    for(let j=0;j<13;j++){
      const vz=z+(j-6)*depth*.052, vx=side*(width/2-.26);
      ctx.beginPath();ctx.arc(vx,vz,.045,0,2*Math.PI);ctx.fillStyle='#ae9471';ctx.fill();
      ctx.beginPath();ctx.arc(vx,vz,.026,0,2*Math.PI);ctx.fillStyle='#283933';ctx.fill();
    }
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const silk=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));
  silk.rotation.x=-Math.PI/2;silk.position.set(0,top+.002,z);scene.add(silk);
  // This translucent plane vanishes when the camera looks up at the board.
  const stamp=document.createElement('canvas');stamp.width=stamp.height=256;
  const brush=stamp.getContext('2d');
  const shade=brush.createRadialGradient(128,128,25,128,128,123);
  shade.addColorStop(0,'rgba(0,5,11,.75)');shade.addColorStop(.62,'rgba(0,5,11,.52)');shade.addColorStop(1,'transparent');
  brush.fillStyle=shade;brush.fillRect(0,0,256,256);
  const shadow=new T.Mesh(new T.PlaneGeometry(width*1.72,depth*1.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true,depthWrite:false,toneMapped:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(.16,top-.57,z+.12);scene.add(shadow);
}
