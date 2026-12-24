// Each room has an independent coordinate system. No unverified floor plan connects them.
import { WebGLRenderer, PerspectiveCamera } from 'three';
import { makeHall } from './nafl-hall.mjs';
import { makeMajlis } from './nafl-majlis.mjs';
import { makeSuite } from './nafl-suite.mjs';

export function space(id, old) {
  if (id === 'interior-hall') return makeHall(old);
  if (id === 'indoor-majlis' || id === 'outdoor-majlis') return makeMajlis(id, old);
  if (id === 'womens-majlis' || id === 'main-bedroom') return makeSuite(id, old);
  throw new Error('Unknown villa room');
}
export function release(scene) {
  const materials = new Set(), textures = new Set(), shapes = new Set();
  scene.traverse(item => {
    if (item.geometry) shapes.add(item.geometry);
    if (item.material) for (const mat of [].concat(item.material)) {
      materials.add(mat);
      for (const prop of Object.values(mat)) if (prop?.isTexture) textures.add(prop);
    }
  });
  for (const set of [shapes, textures, materials]) for (const resource of set) resource.dispose();
  scene.clear();
}

export function createViewer(canvas) {
  const renderer = new WebGLRenderer({canvas, antialias:true, powerPreference:'low-power'});
  const camera = new PerspectiveCamera(70,1,.035,65);
  const models = new Map();
  let room;
  function clear() {
    for (const {scene} of models.values()) release(scene);
    models.clear();
    renderer.renderLists.dispose();
  }
  function model(before) {
    if (!models.has(before)) models.set(before, space(room,before));
    return models.get(before);
  }
  return {
    select(id, mode) {
      if (room !== id) { clear(); room = id; }
      const view = model(mode === 'before');
      if (mode === 'split') model(true);
      return view;
    },
    draw({w,h,yaw,pitch,fov,fraction,mode,rtl}) {
      const scale = Math.min(1.75,window.devicePixelRatio || 1,Math.sqrt(2200000 / (w*h)));
      const width=Math.round(w*scale), height=Math.round(h*scale);
      if (canvas.width !== width || canvas.height !== height) renderer.setSize(width,height,false);
      camera.aspect = w/h;
      camera.fov = fov;
      camera.rotation.set(pitch,yaw,0,'YXZ');
      camera.updateProjectionMatrix();
      const paint=(old,x,span)=>{
        const view=model(old);
        camera.position.fromArray(view.position);
        renderer.setScissor(x,0,span,height);
        renderer.render(view.scene,camera);
      };
      if(mode==='split'){
        const divider=Math.round(width*fraction);
        renderer.setScissorTest(true);
        paint(!rtl,0,divider);
        paint(rtl,divider,width-divider);
        renderer.setScissorTest(false);
      } else paint(mode==='before',0,width);
    },
    dispose(){ clear(); renderer.dispose(); }
  };
}
