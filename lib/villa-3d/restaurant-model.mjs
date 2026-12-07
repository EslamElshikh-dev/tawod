import * as THREE from 'three';
import { apertureWall, box, cylinder, group, material, mesh, palette, windowUnit } from './primitives.mjs';
import { warmLight } from './illumination.mjs';
import { finalizeSiteModel } from './site-models.mjs';

// Proportions and visible details are interpreted from the original site photos.
const width = 3.8, depth = 6.4, height = 4.6;
const side = width / 2, end = depth / 2;

// Outlines traced from the illuminated fascia in facade-night.webp. The front
// carries the first line only; the taller red blade carries the complete mark.
const signOutlines = [
  [84,14,88,15,93,22,94,59,105,61,112,51,119,52,115,62,126,63,134,55,138,56,136,64,151,66,152,65,145,56,158,53,165,69,159,86,98,82,81,77,79,70,79,36,74,18],
  [116,30,119,30,126,36,134,31,142,38,150,33,158,41,150,46,142,40,134,45,126,38,118,43,109,35],
  [24,62,27,62,36,68,46,63,55,70,65,65,74,72,65,79,55,72,45,77,36,70,25,76,15,68],
  [20,97,24,97,25,122,56,124,69,119,74,121,74,125,70,129,61,132,16,130,14,101],
  [136,105,138,128,143,129,149,127,151,129,158,127,161,130,167,128,164,136,159,138,131,136,130,109],
  [154,109,159,112,156,115,151,112],
  [150,115,155,117,159,115,163,120,159,124,155,121,151,122,147,119],
  [116,118,122,119,125,124,125,132,122,139,113,143,97,142,120,131,111,127,112,122],
  [98,126,99,127,98,133,90,141,80,142,69,140,69,138,84,134],
];

function fasciaSign(parent, x, y, z, span, twoLines, m) {
  const scale = span / 153;
  for (const points of signOutlines.slice(0, twoLines ? undefined : 3)) {
    const shape = new THREE.Shape();
    for (let i = 0; i < points.length; i += 2) {
      const px = (points[i] - 90) * scale;
      const py = (80 - points[i + 1] + .055 * (points[i] - 90)) * scale;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    const face = new THREE.ShapeGeometry(shape);
    const backing = new THREE.ExtrudeGeometry(shape, { depth: .045, bevelEnabled: false });
    mesh(parent, backing, m.frame, [x, y, z], 'signage');
    mesh(parent, face, m.letters, [x, y, z + .046], 'signage');
  }
}

// Contours from the two side-elevation photographs, including counters in the lettering.
const serviceLettering = [
  [[185,2,187,1,190,3,199,14,195,14,192,12,183,8]],
  [[171,5,173,5,176,7,176,16,180,14,184,16,188,14,196,17,197,20,195,25,179,27,170,25,169,32,167,34,154,35,149,33,151,30,141,28,139,26,137,17,139,8,141,7,143,9,143,17,150,13,155,15,160,15,164,13,169,14], [188,19,174,20,175,23,181,24,185,22,190,23,192,22,192,20], [144,21,142,22,143,24,148,25,150,23,148,20], [164,20,163,23,165,24,166,21]],
  [[125,8,131,8,134,11,133,14,134,17,134,24,131,29,127,29,122,28,115,30,91,31,89,36,87,37,78,28,78,18,79,12,80,11,84,13,85,19,94,20,97,10,102,13,107,11,110,13,110,15,111,16,121,16,122,15,123,9], [92,24,90,26,92,27,94,25], [104,24,98,25,100,27,103,28,113,27,117,24,114,23]],
  [[72,10,75,11,77,13,75,15,77,18,76,29,73,31,68,32,66,35,62,36,58,39,55,38,50,33,46,34,41,32,27,34,14,34,14,38,12,39,10,38,7,33,7,26,9,20,10,20,11,26,16,25,18,24,20,20,19,18,20,16,26,16,31,20,33,16,43,15,45,16,45,19,46,20,59,23,62,13,64,13,66,14,65,21,67,20,70,15,70,11], [15,27,14,30,15,32,19,30,23,32,28,31,32,29,26,28,19,29]],
];
const sideLettering = [
  [[144,20,144,19,145,20,145,23,148,28,145,30,148,33,148,37,132,37,129,39,124,40,111,39,103,36,96,36,92,35,88,32,85,35,82,34,79,35,72,33,67,34,52,34,46,38,39,37,34,39,31,38,31,37,32,35,31,34,25,31,23,29,25,25,24,23,28,21,31,22,33,26,39,30,47,29,57,30,58,28,59,23,61,22,63,25,68,27,71,30,80,30,81,29,81,24,83,23,85,25,85,29,88,32,91,31,92,24,93,24,95,25,96,30,98,31,103,32,109,30,114,32,119,32,122,33,126,29,131,27,132,24,133,23,140,24,144,22]],
];

function wallGraphic(parent, contours, at, imageWidth, imageHeight, scale, mat) {
  const shapes = contours.map(rings => {
    const shape = new THREE.Shape();
    for (const [index, points] of rings.entries()) {
      const path = index ? new THREE.Path() : shape;
      for (let i = 0; i < points.length; i += 2) {
        const x = (points[i] - imageWidth / 2) * scale;
        const y = (imageHeight / 2 - points[i + 1]) * scale;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();
      if (index) shape.holes.push(path);
    }
    return shape;
  });
  mesh(parent,new THREE.ShapeGeometry(shapes),mat,at,'wall-signs');
}

function hoop(parent, radius, tube, at, mat, tag, arc = Math.PI * 2) {
  return mesh(parent, new THREE.TorusGeometry(radius, tube, 5, 36, arc), mat, at, tag);
}

function platform(part, m) {
  box(part, [6.65,.19,8.9], [0,-.12,0], m.base, 'site');
  box(part, [6.58,.07,8.83], [0,.005,0], m.paving, 'site');
  box(part, [.79,.06,8.6], [-2.84,.07,0], m.sand, 'site');
  for (let z = -4; z <= 4; z += .5) {
    box(part, [5.66,.008,.012], [.36,.042,z], m.grout, 'paving');
  }
  for (let x = -2.46; x < 3.3; x += .55) {
    box(part, [.012,.008,8.8], [x,.043,0], m.grout, 'paving');
  }
}

function originalKiosk(part, m) {
  // The old black kiosk has a chamfered footprint and a broad projecting canopy.
  const plan = [[-1.58,3.05],[.97,3.05],[1.82,2.3],[1.82,-2.76],[1.35,-3.07],[-1.65,-3.07],[-1.82,-2.72],[-1.82,2.55]];
  for (let i = 0; i < plan.length; i++) {
    const [ax,az] = plan[i], [bx,bz] = plan[(i + 1) % plan.length];
    const segment = group(part, 'black-cladding');
    const length = Math.hypot(bx-ax,bz-az);
    segment.position.set((ax+bx)/2,.08,(az+bz)/2);
    segment.rotation.y = -Math.atan2(bz-az,bx-ax);
    const hasWindow = length > 2.3;
    box(segment,[length,3.25,.12],[0,1.625,0],m.cladding,'cladding');
    if (hasWindow) {
      const w = length * .78;
      box(segment,[w,1.08,.16],[0,1.35,0],m.oldGlass,'original-windows');
      for (const k of [-1,0,1]) box(segment,[.035,1.12,.18],[k*w*.49,1.35,0],m.silver,'original-windows');
      for (const y of [.8,1.34,1.9]) box(segment,[w,.035,.18],[0,y,0],m.silver,'original-windows');
    }
    for (let offset = .78; offset < length; offset += .82) {
      box(segment,[.012,3.2,.132],[offset-length/2,1.625,0],m.panelJoint,'cladding');
    }
  }
  const canopy = new THREE.Shape();
  plan.forEach(([x,z], i) => canopy[i ? 'lineTo' : 'moveTo'](x*1.27,-z*1.17));
  canopy.closePath();
  const roof = mesh(part,new THREE.ExtrudeGeometry(canopy,{depth:.16,bevelEnabled:true,bevelThickness:.045,bevelSize:.05,bevelSegments:1}),m.canopy,[0,3.38,0],'canopy');
  roof.rotation.x = -Math.PI/2;
  for (const z of [-2.7,-1.4,0,1.4,2.7]) {
    for (const x of [-2,2]) cylinder(part,.055,.035,[x,3.32,z],m.warm,'downlights');
  }
}

function serviceWall(parent, m, finished) {
  const p = group(parent, 'serving-elevation');
  p.position.set(side-.1,.1,0);
  p.rotation.y = Math.PI/2;
  const opening = [.73,1.48,3.92,1.5];
  apertureWall(p,depth,height,.16,[opening],[0,0,-.06],0,finished ? m.stucco : m.render,'service-wall');
  if (!finished) return;
  const shutter = group(p,'roller-shutter'); shutter.position.x=.73;
  windowUnit(shutter,0,1.48,3.92,1.5,.08,{dark:m.frame, glass:m.oldGlass});
  // Roller shutter and projecting hood on the photographed side elevation.
  box(shutter,[3.92,1.44,.065],[0,1.48,.18],m.shutter,'shutter');
  for (let y=.82; y<2.2; y+=.10) box(shutter,[3.91,.018,.025],[0,y,.224],m.frame,'shutter');
  box(shutter,[4.24,.13,.46],[0,2.36,.25],m.frame,'shutter');
  for (const x of [-2.1,2.1]) box(shutter,[.1,.42,.49],[x,2.31,.24],m.frame,'shutter');
  wallGraphic(p,serviceLettering,[.75,3.40,.112],205,41,.0186,m.neonBlue);
  for (let i=0;i<4;i++) {
    for (const direction of [-1,1]) {
      const stripe = box(p,[.05,.23,.034],[-2.58+i*.23,3.43+direction*.081,.116],i===2?m.neonGold:m.neonBlue,'wall-signs');
      stripe.rotation.z=direction*.68;
    }
  }
  box(p,[.038,height,.045],[-1.32,height/2,.11],m.frame,'corner-trim');
}

function serviceLadder(parent, m) {
  const p = group(parent, 'rear-service');
  p.position.set(0,.08,-end);
  p.rotation.y = Math.PI;
  box(p,[1.02,2.12,.08],[-.1,1.06,.10],m.silver,'service-door');
  box(p,[.93,1.1,.09],[-.1,1.54,.13],m.shutter,'service-door');
  box(p,[.035,.25,.07],[-.43,.79,.2],m.frame,'service-door');
  for (const x of [.98,1.42]) box(p,[.048,4.52,.07],[x,2.27,.14],m.frame,'ladder');
  for (let y=.33; y<=4.5; y+=.33) box(p,[.45,.035,.04],[1.2,y,.16],m.frame,'ladder');
  for (const y of [2.28,2.79,3.30,3.81,4.33]) {
    const guard = hoop(p,.37,.022,[1.2,y,.17],m.frame,'ladder',Math.PI);
    guard.rotation.x = Math.PI/2;
  }
  for (const a of [0,.65,1.55,2.5,Math.PI]) {
    box(p,[.026,2.05,.026],[1.2+.37*Math.cos(a),3.30,.17+.37*Math.sin(a)],m.frame,'ladder');
  }
  box(p,[1.15,.95,.6],[-1.23,.47,.43],m.frame,'vent-screen');
  for (let y=.1; y<.95; y+=.105) box(p,[1.09,.05,.07],[-1.23,y,.76],m.shutter,'vent-screen');
  for (const [x,col] of [[-.95,m.neonGold],[.35,m.neonRed]]) {
    hoop(p,.31,.024,[x,3.34,.12],col,'wall-signs');
    hoop(p,.23,.015,[x,3.34,.125],col,'wall-signs',Math.PI*1.7);
  }
}

function remodeledShell(part, m, finished) {
  const front = group(part, 'front-elevation');
  front.position.set(0,.1,end);
  const opening = [.23,1.52,2.62,1.30], mat = finished ? m.stucco : m.render;
  apertureWall(front,width,height,.14,[opening],[0,0,-.12],0,mat,'facade');
  serviceWall(part,m,finished);
  box(part,[.15,height,depth],[-side+.075,height/2+.1,0],mat,'facade');
  if (finished) box(part,[width,height,.14],[0,height/2+.1,-end+.07],mat,'facade');
  else apertureWall(part,width,height,.14,[[0,1.12,.96,2.18]],[0,.10,-end+.12],Math.PI,mat,'facade');
  box(part,[width-.24,.12,depth-.24],[0,3.52,0],m.concrete,'roof');
  if (!finished) {
    // An unpainted extension sits above the old roughcast, leaving open apertures.
    for (const z of [-end,end]) box(part,[width,.97,.15],[0,4.24,z-.045*Math.sign(z)],m.concrete,'raised-parapet');
    for (const x of [-side,side]) box(part,[.15,.97,depth],[x-.045*Math.sign(x),4.24,0],m.concrete,'raised-parapet');
    return;
  }

  windowUnit(front,.23,1.52,2.62,1.30,.04,{dark:m.frame, glass:m.window});
  box(front,[2.62,.046,.16],[.23,1.66,.105],m.frame,'facade');
  box(front,[width+.02,.054,.045],[0,height+.005,.05],m.warm,'perimeter-light');
  box(front,[width+.02,.045,.045],[0,.045,.05],m.warm,'perimeter-light');
  for (const x of [-side,side]) {
    box(part,[.052,.057,depth],[x,height+.11,0],m.warm,'perimeter-light');
    box(part,[.05,.05,depth],[x,.144,0],m.warm,'perimeter-light');
    for (const z of [-end,end]) box(part,[.05,height,.052],[x,height/2+.1,z],m.frame,'corner-trim');
  }
  box(part,[width,.055,.045],[0,height+.105,-end-.04],m.warm,'perimeter-light');
  // The red vertical blade projects to the left of the pale front panel.
  box(part,[2.42,6.36,.22],[-1.31,3.22,end-.18],m.red,'red-blade');
  box(part,[.53,height,.26],[-2.16,height/2+.1,end-.04],m.red,'red-blade');
  fasciaSign(front,.23,3.18,.032,2.58,false,m);
  fasciaSign(part,-1.31,5.57,end-.059,1.92,true,m);
  const left = group(part,'left-elevation'); left.rotation.y=-Math.PI/2; left.position.x=-side-.014;
  const plaque = new THREE.Shape(); const pw=1.44, ph=.37;
  plaque.moveTo(-pw+ph,-ph); plaque.lineTo(pw-ph,-ph);
  plaque.absarc(pw-ph,0,ph,-Math.PI/2,Math.PI/2,false); plaque.lineTo(-pw+ph,ph);
  plaque.absarc(-pw+ph,0,ph,Math.PI/2,Math.PI*1.5,false); plaque.closePath();
  const center = [1.32,3.63,.013];
  mesh(left,new THREE.ShapeGeometry(plaque),m.neonGold,center,'wall-signs');
  const inset = mesh(left,new THREE.ShapeGeometry(plaque),m.signBacking,[center[0],center[1],.018],'wall-signs');
  inset.scale.set(.98,.9,1);
  wallGraphic(left,sideLettering,[1.10,3.69,.024],150,55,.020,m.neonRed);
  for(let i=0;i<6;i++) {
    const star = new THREE.Shape();
    for(let k=0;k<10;k++) {
      const angle=Math.PI/2+k*Math.PI/5, radius=k%2?.028:.066;
      const sx=radius*Math.cos(angle), sy=radius*Math.sin(angle);
      if(k===0) star.moveTo(sx,sy); else star.lineTo(sx,sy);
    }
    star.closePath();
    mesh(left,new THREE.ShapeGeometry(star),m.neonGold,[.92+i*.16,3.41,.025],'wall-signs');
  }
  serviceLadder(part,m);
  const order = group(part,'order-display');
  order.position.set(1.5,.08,end+.67);
  box(order,[.46,.055,.43],[0,.03,0],m.frame,'order-display');
  box(order,[.13,.59,.13],[0,.34,0],m.frame,'order-display');
  box(order,[.57,.98,.12],[0,1.03,0],m.frame,'order-display');
  box(order,[.5,.90,.015],[0,1.03,.07],m.window,'order-display');
  warmLight(part,[-2.16,.28,end+.35],{intensity:12,distance:4});
  warmLight(part,[.55,.22,end+.4],{intensity:8,distance:4});
  warmLight(part,[side+.28,4.35,0],{intensity:10,distance:5});
}

function scaffolding(part, m) {
  const x = -side-.55;
  for (const xx of [x-.34,x+.34]) for (const zz of [-1.43,1.43]) {
    cylinder(part,.026,4.4,[xx,2.24,zz],m.scaffold,'scaffold',8);
  }
  for (const y of [.3,2.1,3.96]) for (const xx of [x-.34,x+.34]) {
    box(part,[.05,.055,2.88],[xx,y,0],m.scaffold,'scaffold');
  }
  for (const y of [1.2,3.05]) for (const angle of [-1,1]) {
    const diagonal = box(part,[.033,.035,3.41],[x-.34,y,0],m.scaffold,'scaffold');
    diagonal.rotation.x = angle*.57;
  }
  box(part,[.76,.085,2.96],[x,3.97,0],m.wood,'scaffold');
  for (const [dx,dz] of [[0,0],[.46,0],[.23,.27]]) box(part,[.43,.13,.26],[-2.3+dx,.13,-2.2+dz],m.sand,'materials');
}

function kitchenCutaway(part, m) {
  box(part,[width,.16,depth],[0,.08,0],m.grout,'tiled-floor');
  const tile = .52;
  for (let ix=0; ix<7; ix++) for (let iz=0; iz<12; iz++) {
    box(part,[tile-.014,.035,tile-.014],[(ix-3)*tile,.173,(iz-5.5)*tile],m.kitchenTile,'tiled-floor');
  }
  box(part,[width,2.85,.12],[0,1.6,-end+.08],m.tileWall,'tiled-walls');
  box(part,[.12,2.85,depth],[side-.06,1.6,0],m.tileWall,'tiled-walls');
  for (let y=.51;y<3;y+=.34) {
    box(part,[width-.08,.013,.012],[0,y,-end+.15],m.grout,'tiled-walls');
    box(part,[.012,.013,depth-.10],[side-.13,y,0],m.grout,'tiled-walls');
  }
  // Wall shelves, refrigeration, stainless preparation area and the paired fryer baskets.
  for (const y of [1.55,1.98,2.41]) {
    box(part,[.45,.045,2.9],[side-.33,y,.95],m.silver,'shelves');
    for (const z of [-.17,1.99]) box(part,[.06,.22,.065],[side-.2,y-.11,z],m.steel,'shelves');
  }
  box(part,[.72,1.78,1.48],[side-.51,1.1,-2.18],m.silver,'refrigeration');
  for (const z of [-2.52,-1.84]) {
    box(part,[.04,1.54,.65],[side-.89,1.03,z],m.steel,'refrigeration');
    box(part,[.065,.24,.04],[side-.935,1.05,z+.15],m.frame,'refrigeration');
  }
  const line = group(part,'cooking-line');
  line.position.set(-.39,.2,-end+.7);
  box(line,[1.13,.81,.87],[-.67,.41,0],m.steel,'preparation');
  box(line,[1.22,.07,.95],[-.67,.85,0],m.silver,'preparation');
  box(line,[.79,.74,.84],[.34,.37,0],m.steel,'fryer');
  box(line,[.73,.04,.66],[.34,.76,0],m.frame,'fryer');
  box(line,[.7,.17,.06],[.34,.63,.44],m.frame,'fryer');
  for (const x of [.14,.52]) {
    box(line,[.29,.03,.4],[x,.83,0],m.silver,'fryer-baskets');
    for (const dx of [-.115,0,.115]) box(line,[.014,.12,.42],[x+dx,.89,0],m.silver,'fryer-baskets');
    for (const z of [-.2,-.10,0,.1,.2]) box(line,[.29,.13,.014],[x,.89,z],m.silver,'fryer-baskets');
    box(line,[.047,.055,.21],[x,1.0,.26],m.handle,'fryer-baskets');
  }
  box(line,[2.25,.24,1.13],[-.2,2.36,-.045],m.silver,'extract-hood');
  const baffle = box(line,[2.06,.87,.05],[-.2,1.95,-.31],m.steel,'extract-hood');
  baffle.rotation.x = -.56;
  for (let x=-1.13;x<.8;x+=.105) {
    const slat=box(line,[.029,.83,.04],[x,1.95,-.269],m.silver,'extract-hood'); slat.rotation.x=-.56;
  }
  box(line,[.71,.4,.58],[-.2,2.67,-.13],m.steel,'extract-hood');
  const alarm=group(part,'fire-equipment'); alarm.position.set(side-.155,.2,2.75); alarm.rotation.y=-Math.PI/2;
  box(alarm,[.43,.38,.09],[0,1.53,.05],m.steel,'fire-equipment');
  box(alarm,[.37,.16,.02],[0,1.58,.103],m.frame,'fire-equipment');
  for (const x of [-.17,.18]) {
    cylinder(alarm,.1,.57,[x,.42,.14],m.red,'fire-equipment');
    box(alarm,[.11,.03,.06],[x,.75,.14],m.frame,'fire-equipment');
  }
}

export function buildRestaurantModel() {
  const root = new THREE.Group();
  root.name = 'Sha Shawarma restaurant, Al Narjis';
  const m = Object.assign(palette(),{
    stucco:material('#ddd2b8'),render:material('#b9a98d'),concrete:material('#9a9586'),
    red:material('#a81228'),frame:material('#292a28'),grout:material('#ada99b'),sand:material('#c4ab87'),
    cladding:material('#242a2d',{metalness:.28,roughness:.27}),panelJoint:material('#465053'),
    canopy:material('#b7b4a7'),signBacking:material('#604c46'),oldGlass:material('#65747a'),window:material('#687d80',{metalness:.35,roughness:.25}),
    shutter:material('#494940'),scaffold:material('#687b80'),kitchenTile:material('#c5c6c0'),tileWall:material('#eaeae1'),
    steel:material('#a2aaa8',{metalness:.38,roughness:.43}),silver:material('#c5cdcb',{metalness:.36,roughness:.39}),
    handle:material('#387444'),letters:material('#fffcf1',{emissive:'#e3f1ff'}),
    neonBlue:material('#556fc8',{emissive:'#435cf1'}),neonRed:material('#be594a',{emissive:'#fa493f'}),
    neonGold:material('#c8a845',{emissive:'#ffc137'}),
  });
  const parts = Object.fromEntries(['site','original','construction','finished','kitchen'].map(name => [name,group(root,name)]));
  platform(parts.site,m);
  originalKiosk(parts.original,m);
  remodeledShell(parts.construction,m,false);
  scaffolding(parts.construction,m);
  remodeledShell(parts.finished,m,true);
  kitchenCutaway(parts.kitchen,m);

  const preset = (position,target,mode='exterior') => ({position,target,mode});
  const general = preset([8.2,5.78,13.1],[-.15,2.85,.2]);
  const modes = {exterior:['site','finished'],before:['site','original'],construction:['site','construction'],kitchen:['kitchen']};
  return finalizeSiteModel(root,parts,m,modes,{
    general,exterior:general,front:preset([0,4.1,14],[0,2.85,.2]),
    rear:preset([8,5.9,-10.7],[0,2.65,0]),top:preset([1,14,4],[0,.5,0]),
    before:preset([-7.6,4.8,9.3],[0,1.65,.1],'before'),
    construction:preset([-7.55,5.25,10.35],[0,2.04,.1],'construction'),
    kitchen:preset([-7.02,6.26,9.1],[.02,1.13,-.24],'kitchen'),
    service:preset([6.3,3.45,5.8],[1.08,2.02,1.0]),
    ladder:preset([4.1,4.05,-7.7],[.06,2.13,-end]),
    hood:preset([-2.65,2.7,1.18],[-.47,1.53,-2.45],'kitchen'),
  },{minDistance:2.45,maxDistance:34,shadowSpan:8});
}
