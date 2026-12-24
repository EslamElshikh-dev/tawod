// Interior studies based on the project photographs. The room dimensions are illustrative.
import * as T from 'three';

function surface(w, h, draw) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  return canvas;
}

function mapped(canvas) {
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return new T.MeshBasicMaterial({map:texture});
}

function shade(c,x,y,x1,y1,from,to) {
  const g=c.createLinearGradient(x,y,x1,y1);
  g.addColorStop(0,from); g.addColorStop(1,to); return g;
}

function vignette(c,w,h,depth,color) {
  for(const [x,y,dx,dy] of [[0,0,depth,0],[0,0,0,depth],[w,h,-depth,0],[w,h,0,-depth]]){
    c.fillStyle=shade(c,x,y,x+dx,y+dy,color,'#39261300');
    c.fillRect(0,0,w,h);
  }
}

function landscape(random) {
  return surface(1280,640,(c,w,h)=>{
    c.fillStyle=shade(c,0,0,0,h,'#dce8f2','#fff9d0');c.fillRect(0,0,w,h);
    c.fillStyle='#fff6df'; c.fillRect(515,78,840,358);
    c.fillStyle='#e4d7c3'; c.fillRect(546,91,700,5);c.fillRect(565,97,8,288);
    for(const x of [700,1010,1070])c.fillRect(x,141,46,91);
    c.fillStyle=shade(c,0,420,0,640,'#b8c172','#607b3d'); c.fillRect(0,420,w,h);
    for(let i=0;i<12000;i++){
      c.fillStyle=random()>.56?'#efffc133':'#30411533';
      c.fillRect(random()*w,417+random()*235,1+random()*4,1);
    }
    function bush(x,y,r,flower){
      const ground=Math.max(435,y+r*.83);
      c.save();c.translate(x,ground);c.scale(1,.21);
      const cast=c.createRadialGradient(0,0,0,0,0,r*1.32);
      cast.addColorStop(0,'#28351beb');cast.addColorStop(1,'#34402000');
      c.fillStyle=cast;c.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);c.restore();
      c.fillStyle='#39491f';
      c.beginPath();c.ellipse(x,y+r*.26,r*.78,r*.69,0,0,7);c.fill();
      c.strokeStyle='#735235';c.lineWidth=r*.09;c.lineCap='round';
      c.beginPath();c.moveTo(x,ground);c.lineTo(x,y);c.stroke();
      for(let j=0;j<12;j++){
        const a=random()*Math.PI*2, sz=.23+random()*.34;
        const X=x+Math.cos(a)*r*.7,Y=y+Math.sin(a)*r*.57;
        c.fillStyle='#526832';c.beginPath();c.arc(X,Y,r*sz,0,Math.PI*2);c.fill();
        for(let k=0;k<480;k++){
          const q=random()*Math.PI*2,d=random()**.6*r*sz;
          const l=23+random()*19-15*Math.sin(q)*d/(r*sz);
          c.fillStyle=flower&&random()>.935?flower:'hsl('+(68+random()*35)+', '+(27+random()*27)+'%, '+l+'%)';
          c.beginPath();c.ellipse(X+Math.cos(q)*d,Y+Math.sin(q)*d,2+random()*6,1+random()*3,q,0,7);c.fill();
        }
      }
    }
    function palm(x,y,size) {
      c.save();c.translate(x,y);c.scale(size,size);
      c.fillStyle='#8a734e'; c.fillRect(-15,0,30,405);
      for(let i=0;i<21;i++){
        c.save();c.rotate(-2.2+i*.22);c.scale(.72+random()*.4,.55+random()*.54);
        c.strokeStyle=i%3===0?'#a0a657':'#657738';c.lineWidth=3;
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(0,-232,95,-298);c.stroke();
        for(let j=0;j<66;j++){
          const t=j/66, X=95*t*t,Y=-464*t+166*t*t, side=j%2?-1:1;
          c.fillStyle=i%2?'#7a8a43':'#8b9848';c.beginPath();c.moveTo(X,Y);
          c.lineTo(X+side*(40-16*t)+18*t,Y-48+random()*24);c.lineTo(X+2,Y+8);c.fill();
        }
        c.restore();
      }
      c.restore();
    }
    palm(340,184,1.02);palm(1190,172,.9);
    bush(300,399,125,'#edc951');bush(806,394,126);bush(990,309,186,'#eb6091');
    bush(1190,405,171);bush(122,360,231,'#ffda72');bush(10,435,179);
    c.fillStyle=shade(c,0,0,0,h,'#fffbdf5a','#fff8db0a');c.fillRect(0,0,w,h);
    c.fillStyle='#d8d5b7';c.fillRect(0,h-52,w,52);
    c.fillStyle='#bfbca7';for(let i=0;i<w;i+=140)c.fillRect(i,h-52,2,60);
  });
}

// Project the window aperture onto the polished stone from the camera's eye point.
function paving(old,outer,W,D,eye,openings,random) {
  return surface(1152,Math.round(1152*D/W),(c,w,h)=>{
    const m=w/W, tile=old?(outer?.32:.43):1.12, s=m*tile;
    c.fillStyle=old?'#b3a48e':'#cdcac6';c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=s)for(let y=0;y<h;y+=s){
      const edge=old&&!outer&&(x<s*1.7||x>w-2*s||y<s||y>h-s*2);
      c.fillStyle=old?(outer?'#c8b495':edge?'#cbab96':'#e1cdb5'):'#f2efeb';
      c.fillRect(x+1,y+1,s-1,s-1);
      c.save();c.beginPath();c.rect(x,y,s,s);c.clip();
      c.fillStyle='rgba(96,79,64,'+random()*.064+')';c.fillRect(x,y,s,s);
      if(old){
        for(let i=0;i<190;i++){
          c.fillStyle=random()>.56?'#fff9dd55':'#6f584752';
          c.fillRect(x+s*random(),y+s*random(),.8+random()*1.9,.6+random()*1.5);
        }
      }else{
        c.translate(x+s*.5,y+s*.5);c.rotate(random()*Math.PI);
        for(let j=0;j<6;j++){
          let k=(random()-.5)*s*1.25,v=(random()-.5)*.48;
          c.strokeStyle='#565860'; c.beginPath();c.moveTo(-s,k);
          for(let i=-s;i<s;i+=2.4){
            v=v*.93+(random()-.5)*.29;
            k+=v*2.4+(random()-.5)*3.4;c.lineTo(i,k);
          }
          for(const [width,alpha] of [[29,.032],[11,.044],[4,.051],[1,.15]]){c.globalAlpha=alpha;c.lineWidth=width;c.stroke()}
        }
      }
      c.restore();
    }
    if(!old&&!outer){
      c.lineWidth=.086*m; c.strokeStyle='#3d3b3a';c.strokeRect(.53*m,.53*m,w-1.06*m,h-1.06*m);
    }
    const sx=(eye[0]+W/2)*m,sy=(eye[2]+D/2)*m;
    for(const o of openings){
      const horizontal=o.face==='rear', near=horizontal?sy:w-sx, lateral=horizontal?sx:sy;
      const center=(o.x+(horizontal?W:D)/2)*m;
      c.save();
      if(!horizontal)c.transform(0,1,-1,0,w,0);
      const light=c.createRadialGradient(center,0,0,center,0,m*5);
      light.addColorStop(0,'#fffaea80'); light.addColorStop(1,'#fff6e000');
      c.fillStyle=light;c.fillRect(0,0,Math.max(w,h),Math.max(w,h));
      if(!old){
        const reflection=surface(700,400,(ctx,a,b)=>{
          ctx.fillStyle='#363431';ctx.fillRect(0,0,a,b);
          ctx.drawImage(o.view,5,6,a-10,b-12);
          ctx.fillStyle=outer?'#232225':'#d2c6ae';
          for(let k=1;k<o.cols;k++)ctx.fillRect(k*a/o.cols-2,0,5,b);
        });
        c.globalAlpha=outer?.30:.24;
        const lo=near*o.bottom/(eye[1]+o.bottom),hi=near*(o.bottom+o.height)/(eye[1]+o.bottom+o.height);
        for(let j=Math.ceil(lo);j<hi;j++){
          const q=(near-j)/near;
          const row=1-(j*eye[1]/(near-j)-o.bottom)/o.height;
          c.drawImage(reflection,0,Math.max(0,Math.min(397,row*400)),700,3,lateral+(center-lateral-o.width*m/2)*q,j,o.width*m*q,1);
        }
      }
      c.restore();
    }
    c.fillStyle=shade(c,0,h,0,0,old?'#4b35274a':'#453b373f','#b6aca00c');c.fillRect(0,0,w,h);
    vignette(c,w,h,165,'#43312132');vignette(c,w,h,21,'#291e1945');
  });
}

export function makeMajlis(id,old) {
  const outer=id==='outdoor-majlis';
  const scene=new T.Scene(), W=outer?6.5:5.25,D=outer?5.8:8.7,H=outer?3.25:3.4;
  const position=outer?[-1.48,1.52,1.85]:[-.19,1.53,3.3];
  let seed=outer?4182:3927;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const solid=color=>new T.MeshLambertMaterial({color});
  const flat=color=>new T.MeshBasicMaterial({color});
  const base=solid(old?'#eadac4':'#faf8f5'), chalk=solid('#fffbf4'), dark=solid('#232225');
  const bronze=solid(old?'#73381f':'#d2cdc4'), aluminium=solid('#d9d1bd'), seam=solid('#6c6256');
  const shape=new T.BoxGeometry(),quad=new T.PlaneGeometry();
  function put(geo,mat,x,y,z,group=scene){
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function box(mat,x,y,z,w,h,d,group=scene){
    const m=put(shape,mat,x,y,z,group);m.scale.set(w,h,d);return m;
  }
  function print(mat,x,y,z,w,h,group=scene) {
    const m=put(quad,mat,x,y,z,group);m.scale.set(w,h,1);return m;
  }
  const garden=landscape(random);
  const openings=[];
  function view(face,x,bottom,width,height,cols){
    const frame=new T.Group();scene.add(frame);
    if(face==='rear')frame.position.set(x,bottom+height/2,-D/2+.02);
    else {frame.position.set(W/2-.02,bottom+height/2,x);frame.rotation.y=-Math.PI/2}
    const tall=outer&&!old, metal=tall?dark:aluminium;
    const image=tall?garden:surface(660,320,(c,w,h)=>{
      c.fillStyle='#fff9df';c.fillRect(0,0,w,h);
      c.drawImage(garden,face==='rear'?175:660,outer?180:40,590,285,0,0,w,h);
      c.fillStyle='#fffff64f';c.fillRect(0,0,w,h);
      if(old&&!outer){
        c.strokeStyle='#524f41';c.lineWidth=2;
        for(let i=0;i<w;i+=66){
          c.strokeRect(i,0,65,h);
          for(const j of [6,145]){c.beginPath();c.ellipse(i+33,j,32,90,0,0,Math.PI*2);c.stroke()}
        }
      }
    });
    openings.push({x,bottom,width,height,cols,face,view:image});
    box(seam,0,0,.006,width+.13,height+.13,.018,frame);
    print(mapped(image),0,0,.022,width,height,frame);
    for(const offset of [-1,1]){
      box(metal,0,offset*height/2,.065,width+.08,.066,.116,frame);
      box(metal,offset*width/2,0,.065,.064,height,.116,frame);
    }
    for(let i=1;i<cols;i++){
      const u=width*(i/cols-.5);
      box(metal,u,0,.072,.041,height,.076,frame);
      if(tall&&i!==2){
        box(dark,u+.041,-.17,.135,.022,.25,.027,frame);
        for(const v of [-.3,-.045])box(dark,u+.02,v,.117,.06,.02,.056,frame);
      }
    }
    if(!tall)box(aluminium,0,-height/2-.036,.085,width+.16,.052,.19,frame);
  }
  const wallFinish=facing=>mapped(surface(768,384,(c,w,h)=>{
    c.fillStyle=shade(c,0,0,0,h,old?(outer?'#f3d9ad':'#f4ebdf'):'#f7f4ed',old?(outer?'#d5b995':'#d1c6b9'):'#d7d2c9');c.fillRect(0,0,w,h);
    if(!facing){c.fillStyle=shade(c,0,0,w,0,'#fff6df42','#4c3f322e');c.fillRect(0,0,w,h)}
    for(const x of [150,625]){
      const g=c.createRadialGradient(x,56,4,x,70,146);g.addColorStop(0,old?'#ffeda69a':'#fff4ce50');g.addColorStop(1,'#fff2c200');c.fillStyle=g;c.fillRect(0,0,w,h);
    }
    vignette(c,w,h,82,'#5c40201e');vignette(c,w,h,11,'#49321e33');
  }));
  const side=wallFinish(false),front=wallFinish(true);
  for(const sign of [-1,1]){
    print(side,sign*W/2,H/2,0,D,H).rotation.y=-sign*Math.PI/2;
    print(front,0,H/2,sign*D/2,W,H).rotation.y=sign<0?0:Math.PI;
    box(base,0,.047,sign*(D/2-.015),W,.094,.03);
    box(base,sign*(W/2-.015),.047,0,.03,.094,D);
  }
  if(outer)view('rear',old?.24:-.93,old?.72:.034,old?1.97:4.32,old?1.55:2.42,old?2:4);
  else {view('rear',.14,1.01,3.46,1.12,2);view('right',-.93,1.01,2.34,1.12,2)}
  print(mapped(paving(old,outer,W,D,position,openings,random)),0,0,0,W,D).rotation.x=-Math.PI/2;
  const entry=new T.Group();scene.add(entry);
  if(outer)entry.position.set(2.25,0,-D/2+.045);
  else {entry.position.set(W/2-.042,0,2.06);entry.rotation.y=-Math.PI/2}
  const jamb=old?solid('#4c2a1d'):dark;
  box(jamb,0,1.097,.032,1.12,2.2,.105,entry);
  const passage=mapped(surface(190,424,(c,w,h)=>{
    c.fillStyle=shade(c,0,0,w,0,'#302721','#71625a');c.fillRect(0,0,w,h);
    c.fillStyle=shade(c,0,373,0,h,'#806e5b','#c5b4a3');c.fillRect(0,373,w,51);
    c.fillStyle='#27211d';c.beginPath();c.moveTo(0,0);c.lineTo(50,31);c.lineTo(50,373);c.lineTo(0,420);c.fill();
    vignette(c,w,h,45,'#170d0a85');
  }));
  print(passage,0,1.067,.11,.95,2.13,entry);
  const leaf=box(old?solid('#48271c'):solid('#413d37'),.291,1.046,.53,.946,2.09,.052,entry);
  leaf.rotation.y=1.15;
  box(seam,.087,1.038,.842,.12,.03,.034,entry).rotation.y=1.15;
  box(seam,.105,1.035,.871,.075,.073,.039,entry).rotation.y=1.15;
  if(!outer&&old)for(let i=-1;i<=1;i++)for(let k=0;k<5;k++)box(bronze,.29+i*.125,.27+k*.383,.56-i*.277,.197,.19,.067,entry).rotation.y=1.15;
  if(outer&&!old){
    const ac=new T.Group();scene.add(ac);ac.position.set(W/2-.19,2.48,-1.21);ac.rotation.y=-Math.PI/2;
    box(chalk,0,0,0,1.34,.369,.29,ac);
    box(seam,0,-.118,.151,1.18,.045,.014,ac);
    box(base,0,-.149,.16,1.20,.018,.055,ac).rotation.x=-.43;
    box(dark,.47,.071,.151,.083,.017,.012,ac);
  }
  for(const z of outer?[-2.61,-2.48,-2.35]:[.56,.68]){
    box(old?aluminium:dark,W/2-.015,1.03,z,.03,.092,.096);
  }
  for(let i=0;i<(outer?6:2);i++)box(old?aluminium:dark,W/2-.015,.255,i*.123-.69,.026,.093,.105);
  const ceiling=mapped(surface(512,512,(c,w,h)=>{
    c.fillStyle=old&&outer?'#e7d2ae':'#eeebe6';c.fillRect(0,0,w,h);
    vignette(c,w,h,58,'#8069572e');vignette(c,w,h,16,'#4d3b2f30');
  }));
  print(ceiling,0,H,0,W,D).rotation.x=Math.PI/2;
  const drop=old?.065:.166;
  const rim=old&&!outer?bronze:base;
  function band(w,d,y,b,h,mat){
    for(const sign of [-1,1]){
      box(mat,0,y,sign*(d-b)/2,w,h,b);
      box(mat,sign*(w-b)/2,y,0,b,h,d-2*b);
    }
  }
  band(W,D,H-drop/2,.65,drop,base);
  band(W,D,H-drop-.031,.096,.066,rim);
  band(W-.09,D-.09,H-drop-.074,.081,.034,rim);
  band(W-1.22,D-1.22,H-.023,.045,.04,solid(old?'#cdb394':'#a39d95'));
  if(!outer){
    if(old){
      for(const z of [-2.5,2.5]){
        for(const s of [-1,1]){
          box(bronze,0,H-.042,z+s*.89,2.9,.088,.128);
          box(bronze,s*1.405,H-.042,z,.093,.088,1.78);
        }
      }
      put(new T.TorusGeometry(.659,.077,12,64),bronze,0,H-.052,0).rotation.x=Math.PI/2;
    }
    for(const s of [-1,1])for(const dz of [-.047,0,.047]){
      box(dark,s*(old?2.06:1.75)+dz,H-(old?drop:0)-.007,0,.023,.013,old?4.6:6.32);
    }
  } else if(old) {
    const relief=mapped(surface(512,512,(c,w,h)=>{
      c.translate(w/2,h/2);c.fillStyle='#e6cda6';c.fillRect(-256,-256,512,512);
      for(let j=0;j<3;j++)for(let i=0;i<32;i++){
        c.rotate(Math.PI/16);
        for(const offset of [1,-1]){c.strokeStyle=offset>0?'#bba27d':'#f2e1bf';c.lineWidth=5;c.beginPath();c.ellipse(38+68*j+offset,offset,36,j*5+6,.38,0,2*Math.PI);c.stroke()}
      }
    }));
    put(new T.CircleGeometry(.839,72),relief,0,H-.041,0).rotation.x=Math.PI/2;
    for(const r of [.1,.29,.76,.85])put(new T.TorusGeometry(r,.036,8,72),base,0,H-.038,0).rotation.x=Math.PI/2;
  }
  const bulb=flat('#fff3cd');
  for(const sign of [-1,1])for(const d of [-1,1]){
    const x=sign*(W/2-.375), z=d*(D/2-.99), y=H-drop;
    if(!old)box(seam,x,y-.003,z,.114,.012,.365);
    for (const a of old?[0]:[-.107,0,.107]){
      put(new T.CylinderGeometry(.045,.045,.019,16),old?bronze:dark,x,y-.012,z+a);
      put(new T.CylinderGeometry(.034,.034,.012,16),bulb,x,y-.019,z+a);
    }
  }
  const sky=new T.HemisphereLight(0xfffdf5,old?0xdac6aa:0xece7de,2.17);
  const sun=new T.DirectionalLight(0xfff7e4,.62);sun.position.set(-3,1,-5);scene.add(sky,sun);
  const indirect=new T.PointLight(0xfff8eb,9,8);indirect.position.set(-.76,1.7,-D/2+.94);scene.add(indirect);
  return {scene, position, yaw:outer?-.297:-.061, pitch:outer?-.053:-.017, fov:68};
}
