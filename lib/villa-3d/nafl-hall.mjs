// Al Nafl hall. Proportions inferred from the two site views, not a measured plan.
import * as T from 'three';

function paint(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function floorFinish(old) {
  return paint(1536, (c, n) => {
    let seed = 72;
    const random = () => ((seed = 16807 * seed % 2147483647) / 2147483647);
    c.fillStyle = old ? '#c5bba9' : '#c3c2be';
    c.fillRect(0,0,n,n);
    const tile = old ? 64 : 128;
    for (let i=0; i<n; i+=tile) for(let j=0; j<n; j+=tile) {
      c.fillStyle = old ? '#ede4d2' : '#f4f4f1';
      c.globalAlpha = .73 + .27 * random();
      c.fillRect(i,j,tile-1,tile-1);
      if (old) continue;
      c.save();
      c.beginPath(); c.rect(i,j,tile,tile); c.clip();
      c.translate(i+tile/2,j+tile/2); c.rotate(random()*Math.PI);
      for(let k=0;k<6;k++) {
        c.beginPath();
        let y=random()*tile-tile/2;
        c.moveTo(-tile,y);
        for(let x=-tile;x<tile;x+=4) c.lineTo(x,y+=random()*5-2.3);
        c.strokeStyle='#707272';
        for(const w of [14,6,2,.8]) {
          c.globalAlpha=.028+(w<1 ? .085 : .012);
          c.lineWidth=w; c.stroke();
        }
      }
      c.restore();
    }
    c.globalAlpha=1;
    if(!old) {
      c.strokeStyle='#454447'; c.lineWidth=11;
      c.strokeRect(98,110,n-196,n-220);
      c.strokeRect(760,110,405,342);
    }
    // Darken the perimeter and the footprint below the mezzanine.
    for(let i=0;i<4;i++) {
      const shade=c.createLinearGradient(0,0,0,110);
      shade.addColorStop(0,'#30261e65'); shade.addColorStop(1,'#30261e00');
      c.fillStyle=shade; c.fillRect(0,0,n,110);
      c.translate(n,0); c.rotate(Math.PI/2);
    }
    const glow=c.createRadialGradient(240,860,50,240,860,690);
    glow.addColorStop(0,'#49444035');glow.addColorStop(1,'#49444000');
    c.fillStyle=glow;c.fillRect(0,0,n,n);
  });
}

// A repeating iron-scroll pattern, drawn once, follows the curved gallery and stair pitch.
function ironwork() {
  return paint(384,c=>{
    c.strokeStyle='#241e1b'; c.lineWidth=7;
    c.strokeRect(0,13,384,358);
    c.lineWidth=18;c.beginPath();c.moveTo(0,9);c.lineTo(384,9);c.stroke();
    c.lineWidth=5;
    for(const sign of [1,-1]){
      c.save();c.translate(192,192);c.scale(sign,1);
      c.beginPath();c.moveTo(0,175);c.bezierCurveTo(0,35,180,80,160,-52);
      c.bezierCurveTo(135,-178,4,-85,68,-43);c.bezierCurveTo(96,-22,113,-62,89,-62);
      c.moveTo(0,-175);c.bezierCurveTo(15,-59,0,0,114,80);
      c.bezierCurveTo(211,164,60,189,77,121);c.bezierCurveTo(84,97,110,115,93,123);
      c.moveTo(0,7);c.bezierCurveTo(0,50,92,33,48,-3);c.stroke();c.restore();
    }
  });
}

function build(old) {
  const scene=new T.Scene();
  scene.background=new T.Color('#efece6');
  const surface=(color,params={})=>new T.MeshPhongMaterial({color,shininess:5,...params});
  const white=surface('#fcfaf5'), wall=surface(old?'#e4d1ae':'#f5f2ec');
  const band=surface(old?'#ac8361':'#e5e1db'), charcoal=surface('#2e2926');
  const stone=surface(old?'#d4c6ae':'#e6e4e0'), shadow=surface('#8b8278');
  const light=new T.MeshBasicMaterial({color:old?'#fff3bd':'#fff9e3'});
  const glass=new T.MeshBasicMaterial({color:'#fffbee'});
  const rails=new T.MeshBasicMaterial({map:ironwork(),side:T.DoubleSide,alphaTest:.33});
  const cube=new T.BoxGeometry(1,1,1);
  const add=(geo,mat,x=0,y=0,z=0)=>{
    const item=new T.Mesh(geo,mat);
    item.position.set(x,y,z);scene.add(item);return item;
  };
  function box(m,x,y,z,w,h,d) {
    const a=add(cube,m,x,y,z);
    a.scale.set(w,h,d);
    return a;
  }
  function balustrade(x,y,z,X,Y,Z) {
    const dx=X-x,dy=Y-y,dz=Z-z;
    const count=Math.max(1,Math.round(Math.hypot(dx,dz)/.94));
    for(let i=0;i<count;i++) {
      const pts=[];
      for(const t of [i/count,(i+1)/count]) pts.push(x+t*dx,y+t*dy,z+t*dz,x+t*dx,y+t*dy+.96,z+t*dz);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,0,1,1],2));
      g.setIndex([0,2,3,0,3,1]);add(g,rails);
    }
  }
  // X runs towards the garden windows, +Z faces the near end of the hall.
  const floor=surface('#ffffff',{map:floorFinish(old),specular:old?0x090807:0x5e6161,shininess:60});
  box(floor,0,-.05,0,10,.1,13);
  box(wall,0,3.65,-6.58,10,7.3,.16);
  box(wall,0,3.65,6.58,10,7.3,.16);
  box(white,0,7.37,0,10,.14,13);
  box(wall,5.08,3.65,0,.16,7.3,13);
  box(wall,-5.08,5.25,0,.16,4.1,13);
  for(const z of [-5.4,5.4]) box(band,0,7.24,z,10,.105,.12);
  for(const x of [-4.1,4.1]) box(band,x,7.24,0,.12,.105,10.8);
  // Raised room with a wide arched opening and white columns.
  box(wall,-5,1.62,-3.8,.18,3.24,5.4);
  box(wall,-5,1.62,5.2,.18,3.24,2.6);
  box(wall,-7.35,1.75,1.4,.18,3.5,8);
  box(wall,-6.2,1.75,-1.13,2.35,3.5,.14);
  box(wall,-6.2,1.75,3.94,2.35,3.5,.14);
  box(white,-6.1,3.23,1.4,2.42,.14,5.3);
  box(stone,-5.87,.16,1.4,2.98,.32,5.25);
  box(stone,-4.22,.08,1.4,.36,.16,5.25);
  for(const z of [-.75,3.55]) {
    add(new T.CylinderGeometry(.112,.135,2.3,24),white,-4.9,1.46,z);
    box(band,-4.9,2.58,z,.31,.13,.31);
  }
  const arch=new T.Shape();
  arch.moveTo(-2.55,2.4);arch.lineTo(-2.55,3.3);arch.lineTo(2.55,3.3);
  arch.lineTo(2.55,2.4);arch.quadraticCurveTo(2.2,2.72,2.1,2.5);
  arch.quadraticCurveTo(0,3.73,-2.1,2.5);arch.quadraticCurveTo(-2.2,2.72,-2.55,2.4);
  add(new T.ExtrudeGeometry(arch,{depth:.2,bevelEnabled:false}),wall,-5.09,0,1.4).rotation.y=Math.PI/2;
  function windowPanel(x,y,z,w,h,side,mat=glass) {
    const sign=x>0?-1:1;
    function pane(m,v,up,width,height,depth){
      if(side)box(m,x+sign*depth,y+up,z+v,.04,height,width);
      else box(m,x+v,y+up,z+depth,width,height,.04);
    }
    pane(charcoal,0,0,w+.12,h+.12,0);
    pane(mat,0,0,w,h,.04);pane(charcoal,0,0,.056,h,.08);
    if(!side) {
      for(let i=-3;i<=3;i++)pane(charcoal,i*w/8,0,.035,h,.09);
      for(let j=-5;j<=5;j++)pane(charcoal,0,j*h/12,w,.034,.085);
    }
  }
  windowPanel(-7.21,1.84,.25,1.32,.89,true);
  windowPanel(-7.21,1.59,2.73,1.16,2.41,true);
  windowPanel(.64,1.27,-6.43,1.53,2.46,false);
  windowPanel(4.94,1.36,1.02,3.95,2.08,true,old?surface('#637b73'):glass);
  if(old){
    const landscape=paint(384,c=>{
      const sky=c.createLinearGradient(0,0,0,384);
      sky.addColorStop(0,'#8ccee4');sky.addColorStop(.53,'#fdf6b0');sky.addColorStop(.56,'#89ac4a');sky.addColorStop(.86,'#b9dd94');sky.addColorStop(1,'#86c0cb');
      c.fillStyle=sky;c.fillRect(0,0,384,384);
      for(const x of [68,254]){
        c.strokeStyle='#746839';c.lineWidth=5;c.beginPath();c.moveTo(x,290);c.lineTo(x+10,174);c.stroke();
        c.strokeStyle='#719738';c.lineWidth=10;
        for(let a=-3;a<=3;a++){c.beginPath();c.moveTo(x+10,174);c.quadraticCurveTo(x+16*a,107,x+21*a,146+5*a*a);c.stroke()}
      }
    });
    windowPanel(4.94,5.77,1.02,4,1.95,true,new T.MeshBasicMaterial({map:landscape}));
  }else windowPanel(4.94,6,1.02,4,1.3,true);
  // Curved mezzanine edge and continuous wrought-iron scrollwork.
  const curve=new T.Shape(),radius=2.53,cx=-3.35,cz=1.22;
  curve.moveTo(-5,-cz+radius);curve.lineTo(cx,-cz+radius);
  for(let i=0;i<=48;i++){
    const a=-Math.PI/2+i*Math.PI/48;
    curve.lineTo(cx+radius*Math.cos(a),-cz-radius*Math.sin(a));
  }
  curve.lineTo(-5,-cz-radius);curve.closePath();
  add(new T.ExtrudeGeometry(curve,{depth:.56,bevelEnabled:false}),wall,0,3.25,0).rotation.x=-Math.PI/2;
  for(let i=0;i<9;i++) {
    const a=-Math.PI/2+i*Math.PI/9,b=a+Math.PI/9;
    balustrade(cx+2.5*Math.cos(a),3.81,cz+2.5*Math.sin(a),cx+2.5*Math.cos(b),3.81,cz+2.5*Math.sin(b));
  }
  box(wall,-4.18,3.53,-3.9,1.66,.56,5.2);
  box(wall,-4.18,3.53,5.12,1.66,.56,2.76);
  balustrade(-3.35,3.81,3.72,-3.35,3.81,6.5);
  balustrade(-3.35,3.81,-1.28,-3.35,3.81,-4.93);
  box(wall,-2.44,1.64,-3.83,2.3,3.28,2.64);
  box(shadow,-2.44,1.0,-2.5,1.01,2.01,.04);
  add(new T.CircleGeometry(.505,32,0,Math.PI),shadow,-2.44,2,-2.47);
  box(wall,-1.74,3.53,-3.8,3.25,.56,2.68);
  balustrade(-3.35,3.81,-2.46,-.12,3.81,-2.46);
  balustrade(-.12,3.81,-2.46,-.12,3.81,-4.93);
  box(wall,0,3.53,-5.74,10,.56,1.62);
  balustrade(-.12,3.81,-4.93,3.44,3.81,-4.93);
  // Two flights meet at the landing. Keep the underside of the return flight open.
  for(let i=0;i<10;i++){
    const y=.19*(i+1),z=-1.27-i*.26;
    box(stone,2.58,y-.115,z,1.46,.23,.282);
    if(!old)for(const x of [2.02,3.14])box(charcoal,x,y-.088,z+.009,.069,.189,.273);
  }
  for(const x of [1.87,3.29])balustrade(x,.19,-1.14,x,1.92,-3.74);
  box(stone,3.43,1.79,-4.34,3.14,.23,1.2);
  balustrade(1.87,1.92,-3.74,1.87,1.92,-4.9);
  for(let i=0;i<10;i++)box(stone,4.22,1.98+.19*i,-4.79+.26*i,1.5,.23,.28);
  balustrade(3.48,2.09,-4.93,3.48,3.81,-2.32);
  box(wall,4.25,3.56,2.09,1.5,.5,8.78);
  balustrade(3.5,3.81,-2.3,3.5,3.81,6.48);
  if(!old){
    for(const [x,y,z,w] of [[1.15,3.56,-4.8,1.23],[-1.94,2.68,-2.42,1.16]]){
      box(white,x,y,z,w,.345,.283);box(charcoal,x,y-.103,z+.15,w-.16,.043,.012);
    }
  }else{
    box(white,3.25,.94,-5.89,.62,1.88,.48);
    box(shadow,3.25,1.58,-5.64,.53,.32,.03);
  }
  for(const z of [-1.41,3.44]){
    box(charcoal,4.79,2.62,z,.4,.055,.072);
    box(charcoal,4.63,2.39,z,.24,.39,.19);
    box(light,4.619,2.39,z,.25,.27,.15);
  }
  for(const z of [-3.7,3.7]) for(const x of [-1.6,1.6]) {
    box(shadow,x,7.29,z,.48,.032,.13);
    for(const a of [-.15,0,.15])box(light,x+a,7.265,z,.091,.03,.096);
  }
  const sky=new T.HemisphereLight(0xfffdf8,old?0xc7a981:0xd9d3cb,1.85);
  const sun=new T.DirectionalLight(0xfff6e8,1.23);
  sun.position.set(6,8,3);
  scene.add(sky,sun);
  for(const [x,y,z,power] of [[3.85,3.1,1,27],[.6,1.85,-5.9,9],[-5.72,2.16,1.2,13]]){
    const l=new T.PointLight(0xfff8ec,power,10);
    l.position.set(x,y,z);scene.add(l);
  }
  return scene;
}

export function mount(root) {
  if (!root || root.dataset.mounted) return;
  const en = (root.lang || document.documentElement.lang).startsWith('en');
  const t=(ar,english)=>en?english:ar;
  const camera=new T.PerspectiveCamera(62,1,.035,45);
  const stage=document.createElement('div');
  stage.className='nafl-tour';
  stage.dir=en?'ltr':'rtl';
  const before=t('قبل الترميم','Before'),after=t('بعد الترميم','After');
  const stair=t('الدرج','Stairs'),arch=t('القوس','Arch');
  const hint=t('اسحب للنظر حولك','Drag to look around');
  const fallback=t('العرض بالصور متاح على هذا الجهاز','Photo view on this device');
  stage.innerHTML=`<style>
.nafl-tour{position:absolute;inset:0;background:#1d1e26;isolation:isolate;overflow:hidden}
.nafl-tour .nf-media{width:100%;height:100%;display:block;object-fit:contain;touch-action:none;cursor:grab}
.nafl-tour .nf-media:active{cursor:grabbing}
.nafl-tour .nf-strip{position:absolute;z-index:2;left:50%;transform:translateX(-50%);display:flex;white-space:nowrap;align-items:center;gap:2px;background:#1d1e26ed;color:#fafaf7;padding:4px;border-radius:13px;box-shadow:0 2px 16px #0002}
.nafl-tour .nf-strip button{font-family:inherit;font-size:13px;line-height:1.3;background:transparent;border:0;border-radius:9px;padding:6px 10px;min-width:40px;min-height:40px;color:inherit;cursor:pointer;margin:0}
.nafl-tour .nf-strip button[aria-pressed=true]{background:#fafaf7;color:#27594e;font-weight:700}
.nafl-tour .nf-strip button:focus-visible,.nafl-tour .nf-media:focus-visible{outline:3px solid #bca673;outline-offset:-3px}
.nafl-tour .nf-strip button[hidden]{display:none}
.nafl-tour .nf-strip button.nf-zoom{font-size:19px;padding:4px 7px}
.nafl-tour .nf-status{position:absolute;left:50%;transform:translateX(-50%);bottom:68px;background:#1d1e26db;padding:3px 12px;border-radius:9px;color:#fafaf7;max-width:91%;font-size:12px;white-space:nowrap;pointer-events:none}
</style>
<div class="nf-strip" style="top:12px"><button type="button">${before}</button><button type="button">${after}</button></div>
<div class="nf-strip" style="bottom:12px"><button type="button">${stair}</button><button type="button">${arch}</button><button type="button" class="nf-zoom" aria-label="${t('تقريب','Zoom in')}">+</button><button type="button" class="nf-zoom" aria-label="${t('إبعاد','Zoom out')}">−</button><button type="button" class="nf-zoom" aria-label="${t('إعادة ضبط المشهد','Reset view')}">↺</button></div>
<div class="nf-status" role="status">${hint}</div>`;
  const controls=Array.from(stage.querySelectorAll('button'));
  const status=stage.querySelector('.nf-status');
  const image=document.createElement('img');
  image.className='nf-media';
  let renderer,canvas,previous=false,side=false,offset=0,tilt=.13,zoom=0,drag=null,raf=0;
  const scenes=[];
  const clamp=T.MathUtils.clamp;
  function dispose(){
    detached.disconnect();observer.disconnect();cancelAnimationFrame(raf);
    for(const scene of scenes)scene?.traverse(m=>{
      m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();
    });
    scenes.length=0;
    renderer?.dispose();renderer=null;
  }
  function usePhotos(){
    dispose();
    canvas?.remove();
    controls.slice(4).forEach(b=>{b.hidden=true});
    stage.prepend(image);
    image.style.cssText='object-fit:contain;touch-action:auto;cursor:auto';
    status.textContent=fallback;status.hidden=false;draw();
  }
  function draw(){
    raf=0;
    controls.slice(0,4).forEach((b,i)=>b.setAttribute('aria-pressed',String([previous,!previous,!side,side][i])));
    if(!renderer){
      image.src='/images/projects/al-nafl-villa/interior-hall-'+(side?'arch-':'')+(previous?'before':'after')+'.webp';
      image.alt=(side?arch:stair)+' · '+(previous?before:after);
      return;
    }
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    try{
      camera.aspect=w/h;
      camera.fov=clamp(65+Math.max(0,1.4-camera.aspect)*28-zoom,40,98);
      camera.updateProjectionMatrix();
      if(side)camera.position.set(3.26,1.52,-.19);
      else camera.position.set(2.78,1.62,5.91);
      camera.rotation.set(tilt,(side?1.73:.31)+offset,0,'YXZ');
      const pixelRatio=renderer.getPixelRatio();
      if(canvas.width!==Math.floor(w*pixelRatio)||canvas.height!==Math.floor(h*pixelRatio))renderer.setSize(w,h,false);
      const key=previous?1:0;
      if(!scenes[key])scenes[key]=build(previous);
      renderer.render(scenes[key],camera);
    }catch{usePhotos()}
  }
  function change(dx,dy,dz=0) {
    status.hidden=true;
    offset=clamp(offset+dx,-1.19,1.19);tilt=clamp(tilt+dy,-.6,.92);zoom=clamp(zoom+dz,-9,23);
    if(!raf)raf=requestAnimationFrame(draw);
  }
  function reset(){offset=0;tilt=.13;zoom=0;draw()}
  controls[0].onclick=()=>{previous=true;draw()};
  controls[1].onclick=()=>{previous=false;draw()};
  controls[2].onclick=()=>{side=false;reset()};
  controls[3].onclick=()=>{side=true;reset()};
  controls[4].onclick=()=>change(0,0,7);
  controls[5].onclick=()=>change(0,0,-7);
  controls[6].onclick=reset;
  const observer=typeof ResizeObserver==='function'
    ? new ResizeObserver(()=>{if(!raf)raf=requestAnimationFrame(draw)})
    : {observe(){},disconnect(){}};
  const detached=new MutationObserver(()=>{if(!stage.isConnected){detached.disconnect();dispose()}});
  root.replaceChildren(stage);root.dataset.mounted='true';
  try{
    renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1));
    canvas=renderer.domElement;canvas.className='nf-media';canvas.tabIndex=0;
    canvas.setAttribute('aria-label',t('تصوّر تقريبي للصالة. حرّك المشهد بمفاتيح الأسهم.','Illustrative hall model. Use arrow keys to look around.'));
    stage.prepend(canvas);
    canvas.addEventListener('webglcontextlost',usePhotos,{once:true});
    canvas.onpointerdown=e=>{
      if(!e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onlostpointercapture=()=>{drag=null};
    canvas.onpointermove=e=>{
      if(!drag||!e.isPrimary)return;
      change((e.clientX-drag.x)*.0035,(e.clientY-drag.y)*.0035);
      drag={x:e.clientX,y:e.clientY};
    };
    canvas.onkeydown=e=>{
      const delta={ArrowLeft:[.1,0],ArrowRight:[-.1,0],ArrowDown:[0,-.1],ArrowUp:[0,.1],'+':[0,0,5],'-':[0,0,-5]}[e.key];
      if(delta){e.preventDefault();change(...delta)}
    };
    observer.observe(stage);
    detached.observe(document.body,{subtree:true,childList:true});
    draw();
  }catch{usePhotos()}
}
