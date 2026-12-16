// Keep the latest sample while the optional WebGL chunk loads.
export function connectViewer() {
  const root=document.getElementById('lab-viewer')!;
  const drawing=document.querySelector<HTMLElement>('.instrument .stage')!;
  let latest: unknown;
  let paint: ((sample: any)=>void) | undefined;
  const fallback=()=>{ root.hidden=true; drawing.hidden=false; paint=undefined; };
  import('./lab-device.js').then(({mountDevice})=>{
    paint=mountDevice(root,drawing,fallback);
    if(latest) paint!(latest);
  }).catch(fallback);
  return (sample: unknown, caption: string)=>{
    latest=sample;
    document.getElementById('lab-caption')!.textContent=caption;
    paint?.(sample);
  };
}
