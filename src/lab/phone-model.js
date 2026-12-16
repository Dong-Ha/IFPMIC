import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// XY is the back of a generic handset. The USB plug enters from negative X.
export function assemble(scene) {
  const frame=new T.Group(), core=new T.Group(), lid=new T.Group();
  scene.add(frame,core,lid);
  const finish=(color,metalness=0,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const metal=finish(0xbcc6cd,.88,.25), edge=finish(0x606e79,.86,.23);
  const dark=finish(0x10151c), graphite=finish(0x242830,.35);
  const gold=finish(0xeec47b,.68), glass=finish(0x12243e,.6,.09);
  const mint=finish(0x759a96,.55,.31), mask=finish(0x073f39,.32);
  function add(group,geometry,material,x,y,z) {
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }
  function box(g,m,x,y,z,w,h,d,r=.02) {
    return add(g,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  }
  // The outline radius stays independent of the much thinner edge bevel.
  function slab(g,m,z,w,h,d,r,b,x=0,y=0) {
    const s=new T.Shape(), a=w/2-b, c=h/2-b;
    s.moveTo(-a+r,-c);
    for(const [u,v,angle] of [[a-r,-c+r,-1],[a-r,c-r,0],[-a+r,c-r,1],[-a+r,-c+r,2]])
      s.absarc(u,v,r,angle*Math.PI/2,(angle+1)*Math.PI/2,false);
    const geo=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});
    return add(g,geo,m,x,y,z-d/2+b);
  }
  function disk(g,m,x,y,z,r,d) {
    const mesh=add(g,new T.CylinderGeometry(r,r,d,48),m,x,y,z);
    mesh.rotation.x=Math.PI/2;
    return mesh;
  }
  function decal(g,x,y,z,w,h,paint) {
    const c=document.createElement('canvas');
    c.width=Math.ceil(w*220); c.height=Math.ceil(h*220);
    const ctx=c.getContext('2d');
    ctx.scale(c.width/w,c.height/h);
    paint(ctx);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return add(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,toneMapped:false
    }),x,y,z);
  }
  function ink(ctx,text,x,y,size,color='#eff8fa') {
    ctx.fillStyle=color;
    ctx.font='600 '+size+'px monospace';
    ctx.fillText(text,x,y);
  }
  slab(frame,edge,-.18,8,3.93,.46,.45,.06);
  slab(frame,metal,.016,7.99,3.92,.06,.47,.018);
  slab(frame,dark,-.42,7.95,3.88,.075,.47,.03);
  slab(frame,glass,-.464,7.8,3.72,.026,.42,.01);
  slab(frame,dark,.055,7.85,3.8,.075,.42,.02);
  for(const x of [.28,1.52]) box(frame,metal,x,1.98,-.19,x<1?.82:.53,.09,.13,.044);
  for(const x of [-3,2.87]) for(const y of [-1.96,1.96])
    box(frame,graphite,x,y,-.17,.056,.023,.31);
  for(const side of [-1,1]) for(let i=0;i<5;i++)
    box(frame,dark,-4,side*(.64+.16*i),-.175,.026,.089,.12);
  slab(lid,edge,.4,8,3.93,.65,.44,.055);
  slab(lid,mint,.725,7.91,3.84,.08,.44,.028);
  decal(lid,-.45,0,.768,1.6,.4,c=>ink(c,'IFPMIC',.15,.31,.34,'#243c3b'));
  slab(lid,graphite,.783,1.09,2.98,.085,.44,.02,3.14);
  disk(lid,metal,2.32,.89,.779,.14,.039);
  disk(lid,finish(0xffedc7),2.32,.89,.805,.112,.02);
  for(const y of [-.94,0,.94]) {
    for(const [group,z] of [[lid,.84],[core,.245]]) {
      disk(group,edge,3.14,y,z,.428,.18);
      disk(group,metal,3.14,y,z+.094,.395,.022);
      disk(group,dark,3.14,y,z+.11,.374,.024);
      disk(group,glass,3.14,y,z+.13,.274,.021);
      disk(group,graphite,3.14,y,z+.146,.187,.014);
      disk(group,glass,3.14,y,z+.158,.149,.014);
      disk(group,dark,3.14,y,z+.17,.088,.012);
      disk(group,finish(0x617e98),3.03,y+.14,z+.148,.028,.009);
    }
  }

  slab(core,mask,.133,7.67,3.59,.073,.35,.012);
  decal(core,0,0,.171,7.46,3.35,c=>{
    c.strokeStyle='#44908388'; c.lineWidth=.013;
    for(let i=0;i<26;i++) {
      const y=.22+i*.115;
      c.beginPath(); c.moveTo(.18,y); c.lineTo(.56,y);
      c.lineTo(.92,y+.23); c.lineTo(5.93,y+.23); c.lineTo(6.27,y); c.stroke();
    }
    for(let i=0;i<45;i++) for(const y of [.095,3.25]) {
      c.fillStyle='#c49b59';c.fillRect(.35+i*.15,y,.055,.036);
    }
    ink(c,'PWR   J01',.19,1.21,.086);
    ink(c,'REV 02   /   IFPMIC',4.48,3.01,.087);
  });
  // Batch solder lands and ceramic components to keep the draw count bounded.
  const parts=[];
  for(const [x,y,n] of [[-3.49,.65,4],[-3.49,-1.19,4],[-2.74,.81,3],[-2.74,-1.31,3],[1.82,-1.25,3],[1.85,1.07,2]]) {
    for(let row=0;row<n;row++) for(let j=0;j<4;j++)
      parts.push([x+j*.175,y+row*.14,.205]);
  }
  for(const [m,w,dz] of [[metal,.128,0],[finish(0x966f49),.077,.009]]) {
    const batch=new T.InstancedMesh(new T.BoxGeometry(w,.071,.047),m,parts.length);
    parts.forEach(([x,y,z],i)=>batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z+dz)));
    core.add(batch);
  }
  for(const x of [-3.46,-2,2.54,3.42]) for(const y of [-1.43,1.43]) {
    disk(core,gold,x,y,.191,.102,.031);
    disk(core,edge,x,y,.216,.078,.029);
    for(const a of [-.78,.78]) box(core,dark,x,y,.232,.108,.019,.008).rotation.z=a;
  }
  for(const [x,y,name] of [[-2.48,0,'CHG'],[2.18,.31,'SYS']]) {
    box(core,edge,x,y,.205,1.01,1.01,.058);
    box(core,dark,x,y,.291,.958,.958,.144,.039);
    decal(core,x,y,.365,.9,.9,c=>{
      ink(c,name,.18,.49,.28);
      ink(c,name==='SYS'?'LOAD':'IFPMIC',.19,.668,.12,'#a8b3be');
      c.fillRect(.055,.065,.053,.053);
    });
  }
  box(core,metal,2.17,-.59,.25,.82,.57,.15);
  // Foil pouch with folded seams, black tabs and an orange flex connector.
  slab(core,metal,.29,3.47,2.94,.225,.14,.043,-.12,-.1);
  slab(core,graphite,.411,3.32,2.82,.04,.14,.014,-.12,-.1);
  for(const x of [-1.765,1.535]) box(core,dark,x,-.1,.423,.055,2.52,.027);
  box(core,finish(0xbd6d21),-1.805,-.98,.424,.29,.31,.036);
  decal(core,-.12,-.1,.434,3.16,2.57,c=>{
    ink(c,'Li-ion',.19,.54,.332);
    ink(c,'RECHARGEABLE CELL',.2,.78,.121,'#9daeb8');
    ink(c,'+  −',2.29,.52,.216);
    c.fillRect(.2,1.02,2.76,.009);
    ink(c,'BATTERY   /   MODEL',.2,1.35,.139,'#b0c2cf');
    ink(c,'4.0 V',.2,1.77,.31);
    for(let i=0;i<64;i++) c.fillRect(.2+i*.024,2.04,.005+(i*7%5)*.003,.244);
    ink(c,'Li-ion',2.28,2.26,.167);
  });
  box(core,metal,-3.65,0,.259,.65,.65,.166,.048);
  box(core,dark,-3.69,0,.346,.24,.45,.017);
  for(let i=0;i<8;i++) box(core,gold,-3.284,(i-3.5)*.064,.229,.138,.028,.058);
  box(core,metal,-4,0,.19,.19,.599,.239,.061);
  const plug=new T.Group();
  core.add(plug);
  box(plug,metal,-3.963,0,.19,.31,.53,.156,.055);
  box(plug,dark,-4.126,0,.19,.136,.684,.282,.045);
  box(plug,graphite,-4.539,0,.19,.82,.715,.327,.104);
  box(plug,edge,-4.91,0,.19,.066,.687,.295);
  for(let i=0;i<5;i++) box(plug,dark,-5.006-i*.071,0,.19,.062,.412-i*.026,.289);
  const cable=add(plug,new T.CylinderGeometry(.12,.12,5,32),dark,-7.73,0,.19);
  cable.rotation.z=Math.PI/2;
  // Highlighted paths show functional relationships, not board routing.
  function path(color,points) {
    const line=new T.CurvePath();
    const nodes=points.map(([x,y])=>new T.Vector3(x,y,.45));
    nodes.slice(1).forEach((p,i)=>line.add(new T.LineCurve3(nodes[i],p)));
    return add(core,new T.TubeGeometry(line,120,.038,8,false),
      new T.MeshBasicMaterial({color,toneMapped:false}),0,0,0);
  }
  const input=path(0x75c8ff,[[-4.08,0],[-2.95,0]]);
  const sys=path(0xffb357,[[-2.48,.47],[-2.48,1.34],[-2.28,1.54],[2,1.54],[2.18,1.36],[2.18,.79]]);
  const bat=path(0x52ffbd,[[-2.48,-.47],[-2.48,-.84],[-2.34,-.98],[-1.76,-.98]]);
  const cc=new T.Group(), probe=new T.Group();
  core.add(cc,probe);
  const signal=path(0xd596ff,[[-4.04,.14],[-3.39,.14],[-3.39,.70]]);
  cc.add(signal);
  const packet=disk(cc,new T.MeshBasicMaterial({color:0xffffff}),0,0,.51,.063,.019);
  packet.visible=false;
  function transmit(fraction) {
    packet.visible=fraction>0 && fraction<1;
    signal.geometry.parameters.path.getPointAt(fraction,packet.position);
    packet.position.z=.51;
  }
  disk(cc,new T.MeshBasicMaterial({color:0xe5bcff}),-3.39,.14,.46,.07,.025);
  box(cc,dark,-3.12,.94,.36,.62,.45,.14);
  decal(cc,-3.12,.94,.44,.6,.25,c=>ink(c,'PDIC',.05,.18,.195));
  decal(cc,-3.81,.44,.48,.46,.23,c=>ink(c,'CC1',.03,.18,.19,'#efcaff'));

  // Kelvin taps on either side of the series shunt, B on the charger side.
  box(probe,metal,-2.14,-.98,.485,.36,.18,.075);
  box(probe,dark,-2.14,-.98,.527,.21,.18,.035);
  for (const [x,name] of [[-2.30,'B'],[-1.98,'A']]) {
    probe.add(path(0xffdc83,[[x,-.98],[x,-.52]]));
    disk(probe,gold,x,-.98,.55,.046,.02);
    decal(probe,x,-1.17,.56,.16,.18,c=>ink(c,name,.03,.15,.16));
  }
  box(probe,dark,-2.14,-.41,.5,.5,.26,.09);
  decal(probe,-2.14,-.41,.552,.35,.19,c=>ink(c,'FG',.045,.16,.18));
  cc.visible=probe.visible=false;
  return {frame,core,lid,sys,bat,input,cable,plug,cc,probe,transmit};
}
