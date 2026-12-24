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
    // Contact shadows baked into the tile map, in room coordinates.
    for(const [x,z,w,d] of [[-2.44,-3.8,2.5,2.8],[2.54,-3.1,1.6,3.95],[4.12,-4.8,1.65,3.3],[-4.85,1.4,1.62,5.38]]) {
      c.save();
      c.scale(n/10,n/13); c.translate(5+x,6.5+z);
      for(let a=0;a<28;a++) {
        const spread=.001*a*a;
        c.fillStyle='rgba(42,33,29,.03)';
        c.fillRect(-w/2-spread,-d/2-spread,w+2*spread,d+2*spread);
      }
      c.restore();
    }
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

function plaster() {
  return paint(512,(c,n)=>{
    const wash=c.createLinearGradient(0,0,0,n);
    wash.addColorStop(0,'#dfdcdc');
    wash.addColorStop(.37,'#ffffff');
    wash.addColorStop(.87,'#efeeec');
    wash.addColorStop(1,'#cbc4bc');
    c.fillStyle=wash; c.fillRect(0,0,n,n);
    for(let side=0;side<4;side++) {
      const shade=c.createLinearGradient(0,0,0,65);
      shade.addColorStop(0,'#352f2d4b');shade.addColorStop(.2,'#40352e18');
      shade.addColorStop(1,'#40352e00');
      c.fillStyle=shade;c.fillRect(0,0,n,65);c.translate(n,0); c.rotate(Math.PI/2);
    }
  });
}

function garden() {
  return paint(512,(c,n)=>{
    const haze=c.createLinearGradient(0,0,0,n);
    haze.addColorStop(0,'#d3e6ef');haze.addColorStop(.52,'#fffced');haze.addColorStop(.9,'#b3c089');
    c.fillStyle=haze;c.fillRect(0,0,n,n);
    let seed=12;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<4600;i++) {
      const x=random()*n,y=(.43+Math.sin(x*.012)*.1+random()*.63)*n;
      const r=2+random()*14;
      c.fillStyle=['#5f7d48','#9bb26d','#e1e197','#cbd18b','#475538'][i%5];
      c.globalAlpha=.08+.28*y/n;
      c.beginPath();c.ellipse(x,y,r,r/2,random()*Math.PI,0,2*Math.PI);c.fill();
    }
    c.globalAlpha=.44;c.fillStyle='#fffaee';c.fillRect(0,0,n,n);
  });
}

export function makeHall(old) {
  const scene=new T.Scene();
  scene.background=new T.Color('#efece6');
  const surface=(color,params={})=>new T.MeshPhongMaterial({color,shininess:5,...params});
  const white=surface('#fcfaf5'), wall=surface(old?'#e4d1ae':'#f5f2ec');
  const band=surface(old?'#ac8361':'#e5e1db'), charcoal=surface('#2e2926');
  const stone=surface(old?'#d4c6ae':'#e6e4e0'), shadow=surface('#8b8278');
  const light=new T.MeshBasicMaterial({color:old?'#fff3bd':'#fff9e3'});
  const glass=new T.MeshBasicMaterial({map:garden()});
  const finish=plaster();
  const plasterWall=surface(wall.color,{map:finish}),soffit=surface(white.color,{map:finish});
  const rails=new T.MeshBasicMaterial({map:ironwork(),side:T.DoubleSide,alphaTest:.33});
  const cube=new T.BoxGeometry(1,1,1);
  const add=(geo,mat,x=0,y=0,z=0)=>{
    const item=new T.Mesh(geo,mat);
    item.position.set(x,y,z);scene.add(item);return item;
  };
  function box(m,x,y,z,w,h,d) {
    if(m===wall && h>2.5 && Math.max(w,d)>1.5) m=plasterWall;
    if(m===white && Math.min(w,d)>2) m=soffit;
    const a=add(cube,m,x,y,z);
    a.scale.set(w,h,d);
    return a;
  }
  function balustrade(x,y,z,X,Y,Z) {
    const dx=X-x,dy=Y-y,dz=Z-z;
    const count=Math.max(1,Math.round(Math.hypot(dx,dz)/.94));
    const rail=add(new T.CylinderGeometry(.033,.033,Math.hypot(dx,dy,dz)+.025,10),charcoal,
      (x+X)/2,(y+Y)/2+.957,(z+Z)/2);
    rail.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize());
    box(charcoal,x,y+.47,z,.042,.99,.042);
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
  const floor=surface('#ffffff',{map:floorFinish(old),specular:0x0a0a0a,shininess:25,transparent:!old,opacity:old?1:.83});
  const tiles=add(new T.PlaneGeometry(10,13),floor);
  tiles.rotation.x=-Math.PI/2;
  box(wall,0,3.65,-6.58,10,7.3,.16);
  box(wall,0,5.19,6.58,10,4.22,.16);
  for(const x of [-3.6,3.6])box(wall,x,1.55,6.58,2.8,3.1,.16);
  box(white,0,7.37,0,10,.14,13);
  box(wall,5.08,3.65,0,.16,7.3,13);
  box(wall,-5.08,5.25,0,.16,4.1,13);
  for(const z of [-5.4,5.4]) box(band,0,7.24,z,10,.105,.12);
  for(const x of [-4.1,4.1]) box(band,x,7.24,0,.12,.105,10.8);
  for(const sign of [1,-1]){
    box(band,sign*4.96,7.25,0,.09,.1,13);
    box(band,0,7.25,sign*6.45,10,.1,.1);
    if(sign<0)box(stone,0,.065,-6.47,10,.13,.09);
    else for(const x of [-3.6,3.6])box(stone,x,.065,6.47,2.8,.13,.09);
    box(stone,-4.87,.065,sign*5.22,.09,.13,2.56);
  }
  box(stone,4.97,.065,0,.075,.13,13);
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
  // The return wall joins the hall to the next sitting area.
  for(const x of [-2.2,2.2])box(white,x,1.56,6.14,.28,3.12,.73);
  box(wall,0,3.44,6.24,4.7,.67,.53);
  box(stone,0,.04,7.5,4.4,.08,3.38);
  box(soffit,0,3.13,7.5,4.4,.14,3.35);
  for(const x of [-1.72,1.72]){
    box(old?band:charcoal,x,.083,7.55,.068,.009,2.3);
    box(band,x,3.01,7.55,.09,.1,2.3);
  }
  for(const z of [6.4,8.7]){
    box(old?band:charcoal,0,.083,z,3.5,.009,.068);
    box(band,0,3.01,z,3.5,.1,.09);
    box(shadow,0,3.041,z-.28,.46,.045,.13);
    for(const x of [-.14,0,.14])box(light,x,3.016,z-.28,.09,.02,.09);
  }
  for(const x of [-2.17,2.17])box(wall,x,1.56,7.8,.16,3.12,2.72);
  box(soffit,0,1.55,9.15,4.42,3.14,.12);
  box(charcoal,-.67,1.31,9.03,1.24,2.43,.085);
  box(glass,-.67,1.31,8.98,1.12,2.3,.05);
  for(const j of [-1,0,1])box(charcoal,-.67+.28*j,1.31,8.94,.026,2.33,.035);
  for(let j=-2;j<=2;j++)box(charcoal,-.67,1.31+j*.39,8.94,1.2,.03,.035);
  for(const x of [-3.6,3.6]){
    for(const d of [-1,1])box(band,x+d,1.56,6.46,.043,2.53,.056);
    for(const y of [.31,2.82])box(band,x,y,6.46,2,.043,.056);
  }
  box(wall,0,3.54,5.92,7,.54,1.16);
  balustrade(-3.35,3.81,5.34,3.5,3.81,5.34);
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
  balustrade(-3.35,3.81,3.72,-3.35,3.81,5.34);
  balustrade(-3.35,3.81,-1.28,-3.35,3.81,-2.46);
  box(wall,-2.44,1.64,-3.83,2.3,3.28,2.64);
  const corridor=new T.MeshBasicMaterial({map:paint(192,(c,n)=>{
    const shade=c.createLinearGradient(0,0,n,0);
    shade.addColorStop(0,'#635548');shade.addColorStop(.18,'#97877a');
    shade.addColorStop(.22,'#5d5044');shade.addColorStop(.85,'#433a31');
    shade.addColorStop(1,'#6d5d50');c.fillStyle=shade;c.fillRect(0,0,n,n);
    c.fillStyle='#c2b4a4';c.beginPath();c.moveTo(0,n);c.lineTo(n*.22,n*.81);
    c.lineTo(n*.85,n*.81);c.lineTo(n,n);c.fill();
  })});
  box(corridor,-2.44,1.0,-2.5,1.01,2.01,.04);
  const curveTop=new T.CircleGeometry(.505,32,0,Math.PI);
  const coords=curveTop.attributes.uv;
  for(let i=0;i<coords.count;i++)coords.setY(i,1);
  add(curveTop,corridor,-2.44,2,-2.48);
  box(wall,-1.74,3.53,-3.8,3.25,.56,2.68);
  balustrade(-3.35,3.81,-2.46,-.12,3.81,-2.46);
  balustrade(-.12,3.81,-2.46,-.12,3.81,-4.93);
  box(wall,0,3.53,-5.74,10,.56,1.62);
  balustrade(-.12,3.81,-4.93,3.44,3.81,-4.93);
  // Two flights meet at the landing. Keep the underside of the return flight open.
  for(let i=0;i<10;i++){
    const y=.19*(i+1),z=-1.27-i*.26;
    box(stone,2.58,y-.115,z,1.46,.23,.282);
    box(white,2.58,y-.014,z+.139,1.46,.028,.025);
    if(!old)for(const x of [2.02,3.14])box(charcoal,x,y-.088,z+.019,.069,.189,.273);
  }
  for(const x of [1.87,3.29])balustrade(x,.19,-1.14,x,1.92,-3.74);
  box(stone,3.43,1.79,-4.34,3.14,.23,1.2);
  balustrade(1.87,1.92,-3.74,1.87,1.92,-4.9);
  for(let i=0;i<10;i++)box(stone,4.22,1.98+.19*i,-4.79+.26*i,1.5,.23,.28);
  balustrade(3.48,2.09,-4.93,3.48,3.81,-2.32);
  box(wall,4.25,3.56,2.09,1.5,.5,8.78);
  balustrade(3.5,3.81,-2.3,3.5,3.81,5.34);
  const angle=Math.atan2(.19,.26);
  box(stone,2.58,.78,-2.44,1.45,.21,3.18).rotation.x=angle;
  box(stone,4.22,2.68,-3.62,1.49,.21,3.19).rotation.x=-angle;
  for(const x of [1.87,3.29])box(charcoal,x,.547,-1.14,.074,1.13,.074);
  box(stone,3.39,.84,-4.44,.24,1.68,.61);
  if(!old){
    for(const [x,y,z,w] of [[1.15,3.56,-4.8,1.23],[-1.94,2.74,-2.42,1.16],[.63,2.69,8.93,1.16]]){
      box(white,x,y,z,w,.345,.283);box(charcoal,x,y-.103,z+(z>0?-.15:.15),w-.16,.043,.012);
    }
  }else{
    box(white,3.25,.94,-5.89,.62,1.88,.48);
    box(shadow,3.25,1.58,-5.64,.53,.32,.03);
  }
  for(const z of [-1.41,3.44]){
    box(charcoal,4.79,2.62,z,.4,.055,.072);
    box(charcoal,4.62,2.39,z,.033,.38,.033);
    box(charcoal,4.62,2.49,z,.215,.04,.215);
    box(charcoal,4.62,2.19,z,.19,.04,.19);
    for(const a of [-.083,.083])for(const b of [-.083,.083])box(charcoal,4.62+a,2.34,z+b,.018,.29,.018);
    box(light,4.62,2.34,z,.145,.265,.145);
    add(new T.ConeGeometry(.16,.14,4),charcoal,4.62,2.57,z).rotation.y=Math.PI/4;
  }
  for(const z of [-3.7,3.7]) for(const x of [-1.6,1.6]) {
    box(shadow,x,7.29,z,.48,.032,.13);
    for(const a of [-.15,0,.15])box(light,x+a,7.265,z,.091,.03,.096);
  }
  const sky=new T.HemisphereLight(old?0xfff9ee:0xffffff,old?0xe4cdb0:0xe3e1e0,2.08);
  const sun=new T.DirectionalLight(old?0xfff2d7:0xf2f8ff,.87);
  sun.position.set(6,8,3);
  scene.add(sky,sun);
  for(const [x,y,z,power] of [[3.48,2.43,1,5.1],[.6,1.85,-5.4,2],[-5.72,1.91,1.2,2.1]]){
    const l=new T.PointLight(old?0xffeed1:0xf5f9ff,power,10,1.5);
    l.position.set(x,y,z);scene.add(l);
  }
  // The translucent stone layer blends with mirrored geometry in the same pass.
  // No extra render target or render loop is needed while rotating the camera.
  if(!old) {
    const reflection=new T.Group();
    for(const mesh of scene.children) {
      if(!mesh.isMesh || mesh===tiles || mesh.position.y>3.85) continue;
      if(mesh.geometry===cube && Math.max(...mesh.scale.toArray())<.5) continue;
      reflection.add(mesh.clone());
    }
    reflection.scale.y=-1;scene.add(reflection);
  }
  return {scene, position:[.68,1.57,4.55], yaw:.058, pitch:.14, archYaw:1.055, archPitch:.215, fov:70};
}
