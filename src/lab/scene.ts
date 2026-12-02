import type { Sample } from './power';

type Point = [number, number, number];
export type Probe = 'input' | 'battery' | 'adapter';
export const initialView = { yaw: -13, tilt: 45 };
const ink = '#203e45';
const sys = '#974000';
const bat = '#006b64';

function rounded(x: number, y: number, width: number, depth: number, radius: number) {
  const corners = [[x + width - radius, y + radius, -90], [x + width - radius, y + depth - radius, 0],
    [x + radius, y + depth - radius, 90], [x + radius, y + radius, 180]];
  return corners.flatMap(([cx, cy, start]) => Array.from({length: 5}, (_, i) => {
    const angle = (start + i * 22.5) * Math.PI / 180;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  }));
}

// Orthographic projection of a layered assembly. All dimensions use model space.
export function deviceScene(sample: Sample, yaw = initialView.yaw, tilt = initialView.tilt, probe: Probe = 'input', voltages?: { adapter: number; pin: number }) {
  const az = yaw * Math.PI / 180, el = tilt * Math.PI / 180;
  const sin = Math.sin(az), cos = Math.cos(az);
  const project = ([x, y, z]: Point) => [
    325 + x * cos - y * sin, 213 + (x * sin + y * cos) * Math.sin(el) - z * Math.cos(el),
  ];
  const xy = (p: Point) => project(p).map(n => n.toFixed(2)).join(',');
  const parts: string[] = [];
  const polygon = (points: Point[], fill: string, stroke = 'none') =>
    parts.push('<polygon points="' + points.map(xy).join(' ') + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width=".8"/>');
  const line = (points: Point[], color: string, width: number) =>
    parts.push('<polyline points="' + points.map(xy).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>');
  function body(x: number, y: number, w: number, d: number, bottom: number, height: number, r: number, top: string, side: string) {
    const ring = rounded(x, y, w, d, r);
    const lower = ring.map(([x,y]): Point => [x,y,bottom]);
    const upper = ring.map(([x,y]): Point => [x,y,bottom+height]);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      if (project(upper[j])[0] < project(upper[i])[0])
        polygon([lower[i], lower[j], upper[j], upper[i]], side);
    }
    polygon(upper, top, side);
  }
  function mark(at: Point, radius: number, color: string) {
    const [x,y] = project(at);
    parts.push('<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+color+'"/>');
  }
  function flow(points: Point[], watts: number, color: string) {
    line(points, '#fbfaf2', watts * .63 + 5);
    line(points, watts > 0 ? color : '#a8b3b5', watts * .63 + 1);
    if (watts <= 0) return;
    const [a,b] = points.slice(-2).map(project);
    const dx = b[0]-a[0], dy = b[1]-a[1];
    const len = Math.hypot(dx,dy), ux = dx/len, uy=dy/len;
    const px = (a[0]+b[0])/2, py=(a[1]+b[1])/2;
    parts.push('<path d="M '+(px-5*ux+4*uy)+' '+(py-5*uy-4*ux)+' L '+(px+2*ux)+' '+(py+2*uy)+' L '+(px-5*ux-4*uy)+' '+(py-5*uy+4*ux)+'" fill="none" stroke="white" stroke-width="2"/>');
  }
  function label(at: Point, x: number, y: number, name: string, value = '', color = ink, anchor = 'middle', id?: Probe) {
    const [px,py] = project(at);
    const endY = y < py ? y+(value ? 24 : 7) : y-15;
    parts.push('<g'+(id ? ' data-probe="'+id+'" style="cursor:pointer"' : '')+'>');
    parts.push('<path d="M '+px+' '+py+' L '+x+' '+endY+'" fill="none" stroke="'+color+'" stroke-width="1.25"/>');
    if (id === probe) { mark(at, 7, 'white'); mark(at, 5, color); }
    else mark(at, 3, color);
    if(id) parts.push('<circle cx="'+px+'" cy="'+py+'" r="16" fill="transparent"/>');
    parts.push('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" stroke="#e9f0ee" stroke-width="4" paint-order="stroke" font-size="16" font-weight="700">'+name+'</text>');
    if(value) parts.push('<text x="'+x+'" y="'+(y+20)+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="17" font-weight="700">'+value+'</text>');
    parts.push('</g>');
  }

  // A USB adapter, lead and plug enter the cutaway handset at the left edge.
  body(-281,-29,62,58,0,25,10,'#fbfcf5','#72858a');
  body(-222,-9,16,18,5,10,3,'#b7c7c7','#637b80');
  const cable: Point[] = [[-207,0,10],[-191,0,10],[-177,13,10],[-162,13,10],[-149,0,10],[-130,0,10]];
  line(cable, '#304d53', 8); line(cable, '#819798', 4);
  body(-126,-78,381,160,0,10,23,'#6f878e','#344c55');
  body(-122,-75,373,152,10,4,20,'#d7e1e1','#637980');
  body(-116,-69,361,140,14,3,16,'#304c53','#678287');
  body(-114,-66,173,134,17,3,12,'#426b64','#254e4a');
  body(65,-61,170,123,17,9,11,'#b6c7cc','#637c86');
  body(71,-55,158,111,26,1,7,'#c8d7d8','#a8bbbd');
  for (let i=0;i<6;i++) line([[180+i*5,20,27.5],[180+i*5,44,27.5]], '#a3b8b9', 1.3);
  for (let i=0;i<4;i++) {
    line([[-100,-44+i*5,21],[-75,-44+i*5,21],[-65,-54+i*5,21],[-45,-54+i*5,21]], '#98b49d', 1);
    body(6+i*10,44,6,12,21,3,1,'#c4c6a5','#75877b');
  }
  for (const [x,y] of [[-105,-56],[-106,56],[233,-55],[233,56]]) {
    mark([x,y,20],3,'#d9e4df');line([[x-2,y,21],[x+2,y,21]],'#6a7d7a',1);
  }
  body(-136,-12,26,24,8,10,4,'#cfdad7','#50636c');
  body(-57,-19,53,42,21,8,4,'#34464c','#152e35');
  body(-14,-59,58,28,21,8,4,'#ae7d4c','#594839');
  flow([[-128,0,22],[-83,0,23],[-55,0,30]],sample.inputPower,'#365c78');
  flow([[-28,-12,30],[-28,-43,30],[14,-43,31]],sample.systemPower,sys);
  flow([[-8,9,30],[39,9,30],[55,-3,30],[113,-3,30]],sample.batteryPower,bat);
  if (voltages) label([-218,0,18],58,107,'어댑터 출력',voltages.adapter.toFixed(2)+' V',ink,'middle','adapter');
  else label([-249,-8,27],48,107,'어댑터');
  label([13,-43,31],310,51,'시스템 공급 전력',sample.systemPower.toFixed(1)+' W',sys);
  label([178,-35,28],529,52,'배터리',sample.batteryPower.toFixed(1)+' W',bat);
  label([-30,12,30],309,308,'충전기');
  label([-90,0,24],170,276,'입력 핀',voltages ? voltages.pin.toFixed(2)+' V' : sample.inputPower.toFixed(1)+' W','#254e70','middle','input');
  label([96,-3,31],490,268,'배터리 단자','','#00655c','middle',voltages ? undefined : 'battery');
  return parts.join('');
}
