// Illustrative interiors reconstructed from the site views. Materials are generated locally.
import * as T from 'three';

function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return new T.MeshBasicMaterial({map:texture});
}
function border(c,w,h,fade,strength){
  for(let i=0;i<4;i++){
    c.save();c.translate(i===1||i===2?w:0,i>1?h:0);c.rotate(i*Math.PI/2);
    const g=c.createLinearGradient(0,0,0,fade);
    g.addColorStop(0,'rgba(55,38,26,'+strength+')');
    g.addColorStop(.22,'rgba(60,40,30,'+strength*.37+')');
    g.addColorStop(1,'rgba(55,38,26,0)');
    c.fillStyle=g;c.fillRect(0,0,i%2?h:w,fade);c.restore();
  }
}
function polygon(c,color,points){
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
function flooring(bed,old,r){
  return paint(1024,1024,(c,n)=>{
    if(bed&&!old){
      // Opposing runs of 5:1 boards, repeated on the two diagonals.
      c.save();c.translate(512,512);c.rotate(-Math.PI/4);
      c.fillStyle='#9c7657';c.fillRect(-800,-800,1600,1600);
      for(let i=-8;i<=8;i++)for(let j=-27;j<=27;j++)for(let side=0;side<2;side++){
        c.save();c.translate(22*(i*5-j+6*side),22*(i*5+j));c.rotate(side*Math.PI/2);
        const v=Math.floor(r()*24);
        c.fillStyle='rgb('+(192+v)+','+(157+v)+','+(124+v)+')';c.fillRect(.3,.3,109.5,21.5);
        for(let k=0;k<11;k++){
          const stem=3+r()*16;
          c.strokeStyle=k%3?'#fff3dc28':'#68381823';c.lineWidth=.3+r();
          c.beginPath();c.moveTo(1,stem);
          c.bezierCurveTo(30,stem-3*r(),55,stem+2*r(),109,stem+r());c.stroke();
        }
        c.restore();
      }
      c.restore();
      const g=c.createLinearGradient(50,100,600,1024);
      g.addColorStop(0,'#ffebe11a');g.addColorStop(1,'#34110148');
      c.fillStyle=g;c.fillRect(0,0,n,n);
      // Daylight split by the window mullion.
      for(const y of [250,525])polygon(c,'#fffbdbb8',[[160,y],[470,y+62],[467,y+322],[158,y+260]]);
      for(let i=0;i<2;i++){
        c.beginPath();c.fillStyle=i?'#57423041':'#392a1e18';
        c.arc(737,44,i?217:255,0,Math.PI);c.lineTo(n,i?261:299);c.lineTo(n,0);c.fill();
      }
    }else{
      const count=old?17:8, size=n/count;
      c.fillStyle=old?'#977965':'#bdbcb7';c.fillRect(0,0,n,n);
      for(let i=0;i<count;i++)for(let j=0;j<count;j++){
        c.save();c.translate(i*size,j*size);
        c.fillStyle=old?(bed?'#cb9f85':'#d8bda0'):'#e7e6e3';c.globalAlpha=.72+r()*.28;
        c.fillRect(.5,.5,size-1,size-1);c.globalAlpha=1;
        c.beginPath();c.rect(0,0,size,size);c.clip();
        if(bed&&old&&r()<.36){
          c.fillStyle='#61463a3a';
          for(let k=4;k<size*.5;k+=6){c.fillRect(0,k,size*.5,1);c.fillRect(k,0,1,size*.5)}
        }
        c.translate(size/2,size/2);c.rotate(r()*Math.PI);
        for(let k=0;k<7;k++){
          c.beginPath();let y=(r()-.5)*size*1.3;c.moveTo(-size,y);
          const slope=r()*.42-.21;
          for(let x=-size;x<size;x+=3)c.lineTo(x,y+=slope*3+(r()-.5)*4);
          for(const width of [15,5,1.25]){
            c.strokeStyle=old?'#7432130b':width>2?'#5954590c':'#42394124';c.lineWidth=width;c.stroke();
          }
        }
        c.restore();
      }
      if(!old){
        c.strokeStyle='#353337';c.lineWidth=12;c.strokeRect(75,62,884,823);
        // The narrow door and high window are reflected in the polished tile.
        const g=c.createLinearGradient(0,0,0,685);g.addColorStop(0,'#fffef4c4');g.addColorStop(1,'#edf6ff00');
        polygon(c,g,[[273,0],[397,0],[413,655],[245,655]]);
        polygon(c,g,[[0,253],[0,485],[230,824],[326,419]]);
      }
      const shadow=c.createLinearGradient(0,0,275,989);
      shadow.addColorStop(0,'#4026100b');shadow.addColorStop(1,old?'#46220752':'#1c212f3b');
      c.fillStyle=shadow;c.fillRect(0,0,n,n);
    }
    border(c,n,n,95,.4);
  });
}

function outside(r,bed,old) {
  return paint(768,512,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#c8e5f6');sky.addColorStop(.52,'#ffffec');sky.addColorStop(1,'#ddcfaf');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let i=0;i<9;i++){
      const x=r()*w,y=145+r()*160;
      c.fillStyle=i%2?'#f9e5ca':'#e8d8c1';c.fillRect(x,y,225,280);
      c.fillStyle='#fffcef';c.fillRect(x-3,y,231,7);
      for(let j=0;j<3;j++){c.fillStyle='#adab99';c.fillRect(x+26+j*61,y+39,32,66)}
    }
    for(const [x,y] of [[52,102],[462,177],[272,226]]){
      c.save();c.translate(x,y);
      c.fillStyle='#938761';c.fillRect(-9,0,19,540);
      for(let i=0;i<27;i++){
        c.save();c.rotate((r()-.5)*3.85+Math.PI);c.scale(.54+r()*.55,.54+r()*.55);
        c.strokeStyle=['#556955','#81926a','#98a675','#698056'][i%4]; c.lineWidth=3;
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(31,190,-86,274);c.stroke();
        for(let j=1;j<=39;j++){
          const t=j/40,px=62*t*(1-t)-86*t*t,py=380*t*(1-t)+274*t*t;
          c.beginPath();c.moveTo(px,py);c.lineTo(px+28*(1-t),py+51);c.moveTo(px,py);c.lineTo(px-47*(1-t),py+37);c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
    if(bed){
      c.fillStyle='#fffae9';c.fillRect(0,365,w,15);
      for(let x=6;x<w;x+=56){
        c.fillStyle='#fff9e9';c.fillRect(x,380,29,17);c.fillRect(x+6,398,16,100);
        c.beginPath();c.ellipse(x+14,458,16,28,0,0,Math.PI*2);c.fill();
      }
    }else{
      for(let i=0;i<950;i++){
        c.fillStyle=['#517547','#86ae69','#aac578','#40634b'][i%4];c.beginPath();c.arc(r()*w,369+r()*155,r()*11,0,Math.PI*2);c.fill();
      }
    }
    c.fillStyle=old?'#b5d8ce62':'#fffef44d';c.fillRect(0,0,w,h);
    border(c,w,h,19,.26);
  });
}

export function makeSuite(id,old){
  let seed=3482;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const bed=id==='main-bedroom',W=bed?7.6:6.6,D=7,H=3.32;
  const scene=new T.Scene();scene.background=new T.Color('#efeae0');
  const material=color=>new T.MeshLambertMaterial({color});
  const ivory=material(old?'#eedac0':'#f7f5ef'),plaster=material('#f4f1ea');
  const dark=material('#292526'),bronze=material('#9d6846'),deep=material('#4a2d21');
  const trim=old?bronze:ivory,lining=material('#a6a29b'),stone=material('#ded4c2');
  const glow=new T.MeshBasicMaterial({color:old?'#ffe0a3':'#fff9de'});
  const wallTexture=paint(1024,512,(c,w,h)=>{
    const g=c.createLinearGradient(w*.18,0,w*.78,h);
    if(old&&!bed){g.addColorStop(0,'#dfbe8d');g.addColorStop(1,'#b18a5f')}
    else {g.addColorStop(0,bed?'#f8ecda':'#f3f1ec');g.addColorStop(1,bed?'#cdbba6':'#c2bfbb')}
    c.fillStyle=g;c.fillRect(0,0,w,h);
    if(old&&!bed){
      for(let k=0;k<12000;k++){
        c.fillStyle=k%2?'#7658300a':'#fff3df12';c.fillRect(random()*w,random()*h,6,6);
      }
      for(const x of [.23,.75]){
        c.save();c.translate(w*x,0);c.scale(.5,1);
        const wash=c.createRadialGradient(0,99,0,0,99,218);
        wash.addColorStop(0,'#ffedbc7c');wash.addColorStop(1,'#ffe6b500');
        c.fillStyle=wash;c.fillRect(-220,0,440,340);c.restore();
      }
    }
    border(c,w,h,102,.36);border(c,w,h,14,.32);
  });
  const add=(geom,m,x,y,z,rotation=0)=>{
    const obj=new T.Mesh(geom,m);obj.position.set(x,y,z);obj.rotation.y=rotation;scene.add(obj);return obj;
  };
  const cube=new T.BoxGeometry(1,1,1);
  function box(m,x,y,z,sx,sy,sz,rot=0){
    const item=add(cube,m,x,y,z,rot);item.scale.set(sx,sy,sz);return item;
  }
  const plane=(m,x,y,z,w,h,rot=0)=>add(new T.PlaneGeometry(w,h),m,x,y,z,rot);
  const disk=(m,x,y,z,r)=>add(new T.CircleGeometry(r,40),m,x,y,z).rotateX(Math.PI/2);
  const rod=(m,x,y,z,r1,r2,h)=>add(new T.CylinderGeometry(r1,r2,h,36),m,x,y,z);
  const ring=(m,x,y,z,rad,thick)=>add(new T.TorusGeometry(rad,thick,6,64),m,x,y,z).rotateX(Math.PI/2);
  function wall(x,z,w,rot=0){
    const at=(m,y,d,a,b)=>box(m,x+Math.sin(rot)*d,y,z+Math.cos(rot)*d,w,a,b,rot);
    plane(wallTexture,x,H/2,z,w,H,rot);
    at(trim,.059,.012,.118,.026);
    at(doorTrim,H-.056,.028,.112,.06);
    at(ivory,H-.018,.065,.036,.075);
    at(ivory,H-.097,.042,.018,.034);
  }
  const doorTrim=old&&!bed?bronze:ivory;
  const sky=outside(random,bed,old);
  const panel=(x,z,w,h,y,side,black=false,count=2)=>{
    const m=black?dark:material('#cbc0ae');
    const pos=(u,d)=>side?[x+d,z-u]:[x+u,z+d];
    const block=(mat,u,v,d,sx,sy,sz)=>{
      const [a,b]=pos(u,d);box(mat,a,y+v,b,sx,sy,sz,side?Math.PI/2:0);
    };
    block(lining,0,0,.024,w+.18,h+.19,.04);
    block(m,0,0,.057,w+.13,h+.14,.065);
    const [a,b]=pos(0,.093);plane(sky,a,y,b,w,h,side?Math.PI/2:0);
    for(let i=1;i<count;i++)block(m,w*(i/count-.5),0,.108,.036,h,.038);
    if(black)for(let row=-2;row<=2;row++)block(m,0,row*h/6,.11,w,.021,.038);
    block(m,0,-h/2-.045,.089,w+.14,.068,.15);
    block(m,0,h/2+.026,.069,w+.14,.05,.12);
  };
  const ac=(x,y,z)=>{
    box(plaster,x,y,z,1.36,.34,.238);
    box(dark,x,y-.106,z+.118,1.15,.036,.02);
    box(stone,x,y-.142,z+.126,1.17,.024,.077);
    box(lining,x-.48,y+.024,z+.12,.15,.083,.009);
  };
  const vents=(x,z,width,along=false)=>{
    for(let i=-1;i<=1;i++) box(dark,x+(along?i*.046:0),H-.013,z+(along?0:i*.046),along?.019:width,.018,along?width:.019);
  };
  const lamp=(x,z,y=H-.025)=>{
    disk(lining,x,y,z,.081);disk(glow,x,y-.003,z,.059);
  };
  const outlet=(x,y,z,n=2)=>{
    for(let j=0;j<n;j++)box(old?plaster:dark,x+j*.104,y,z,.089,.086,.019);
  };
  const floor=flooring(bed,old,random);
  plane(floor,0,0,0,W,D).rotateX(-Math.PI/2);
  const ceil=paint(512,512,(c,n)=>{
    const g=c.createLinearGradient(0,0,n,n);
    g.addColorStop(0,old?'#f5e4cc':'#fffdf9');g.addColorStop(1,old?'#c2a588':'#cecac5');
    c.fillStyle=g;c.fillRect(0,0,n,n);border(c,n,n,86,.38);
  });
  plane(ceil,0,H,0,W,D).rotateX(Math.PI/2);
  wall(0,D/2,W,Math.PI);wall(W/2,0,D,-Math.PI/2);
  if(bed){
    wall(-W/2,0,D,Math.PI/2);
    wall(-1.78,-3.5,4.04);
    panel(-W/2,-.52,3.64,1.56,1.72,true);
    // Solid curved reveal at the bedroom entrance and a recessed open doorway.
    const radius=1.34,cx=1.58,cz=-2.99;
    const curve=(m,y,h,rad)=>{
      const geo=new T.CylinderGeometry(rad,rad,h,50,1,true,-Math.PI/2,Math.PI/2);
      add(geo,m,cx,y,cz);
    };
    curve(ivory,H/2,H,radius);curve(stone,.056,.112,radius+.015);
    if(old)curve(plaster,H-.07,.094,radius+.048);
    box(ivory,.265,H/2,-3.245,.05,H,.51);
    box(ivory,1.718,H/2,-1.695,.314,H,.09);
    box(ivory,3.395,H/2,-1.695,.81,H,.09);
    box(ivory,2.43,2.862,-1.695,1.125,.917,.09);
    wall(2.02,-3.5,3.57);
    box(stone,.87,1.6,-2.85,.25,3.22,1.1);
    box(material('#857666'),2.43,1.2,-3.46,1.22,2.4,.04);
    for(const x of [1.87,2.97])box(old?deep:plaster,x,1.22,-1.64,.07,2.44,.12);
    box(old?deep:plaster,2.42,2.42,-1.64,1.17,.077,.12);
    const swing=1.24,dx=-Math.cos(swing),dz=Math.sin(swing);
    box(old?deep:plaster,2.965+.55*dx,1.19,-1.605+.55*dz,1.10,2.38,.06,swing);
    box(dark,2.97+.96*dx+.08,1.09,-1.605+.96*dz+.014,.22,.039,.045,swing);
    outlet(1.642,1.04,-1.623);outlet(-2.74,.37,-3.473);outlet(-.86,.37,-3.473,3);
    if(old){
      // Shelving and pendant visible in the original room.
      box(ivory,-1.65,2.15,-3.20,3.8,.116,.55);
      for(const x of [-2.23,-1.1])box(ivory,x,1.08,-3.285,.086,2.12,.42);
      for(const h of [.52,1.17,1.61])box(stone,-1.66,h,-3.29,1.09,.048,.41);
      box(deep,-1.67,.558,-2.69,1.05,1.116,.5);
      for(let i=1;i<5;i++)box(dark,-1.67,.22*i,-2.43,1.03,.017,.014);
      disk(stone,-.84,H-.014,-.55,1.01);ring(plaster,-.84,H-.023,-.55,1.01,.052);
      rod(deep,-.84,3.06,-.55,.015,.015,.49);rod(deep,-.84,2.86,-.55,.08,.25,.12);
      rod(glow,-.84,2.64,-.55,.25,.108,.328);
      for(let i=0;i<3;i++)ring(deep,-.84,2.48+.15*i,-.55,.107+.066*i,.017);
      rod(deep,-.84,2.416,-.55,.095,.012,.139);
      vents(-3.09,-.3,4.2,true);
    }else{
      vents(-1.72,-2.54,3.48);vents(-1.27,1.24,3.36);
    }
    for(const z of [-2,.65,2.5])for(const x of [-2.55,-.56]){
      for(let j=0;j<(old?1:3);j++)lamp(x+.107*j,z);
    }
  }else{
    wall(0,-3.5,W);
    if(old){
      wall(-W/2,0,D,Math.PI/2);
      panel(-1.13,-3.5,1.13,1.47,1.71,false);
      for(const x of [-2.27,2.27]){
        rod(stone,x,1.264,1.49,.141,.155,2.51);
        for(let i=0;i<4;i++)rod(ivory,x,2.35+i*.047,1.49,.15+i*.012,.156,.05);
        box(ivory,x,.087,1.49,.365,.173,.40);
      }
      // Segmental arch over the raised entry.
      function arch(m,z,edge){
        const shape=new T.Shape();
        shape.moveTo(-3.3,.001);shape.lineTo(-edge,.001);shape.lineTo(-edge,2.435);
        shape.quadraticCurveTo(0,3.69,edge,2.435);shape.lineTo(edge,.001);
        shape.lineTo(3.3,.001);shape.lineTo(3.3,H);shape.lineTo(-3.3,H);shape.closePath();
        add(new T.ExtrudeGeometry(shape,{depth:.243,bevelEnabled:false}),m,0,0,z);
      }
      arch(ivory,1.32,2.51);arch(bronze,1.301,2.449);
      box(stone,0,.057,1.65,4.96,.114,.34);
      box(stone,0,.057,-.926,6.56,.114,4.93);
      plane(floor,0,.116,-.91,6.56,5.18).rotateX(-Math.PI/2);
      const panelArt=paint(512,512,(c,w,h)=>{
        c.fillStyle='#834325';c.fillRect(0,0,w,h);
        c.fillStyle='#d6a96f';
        for(let i=0;i<12;i++)for(let j=0;j<12;j++)if((i+j)%2)c.fillRect(16+i*40,16+j*40,33,33);
        for(let j=0;j<24;j++){
          c.save();c.translate(256,256);c.rotate(j*Math.PI/12);
          c.fillStyle='#c6a066';c.beginPath();c.ellipse(0,44,15,55,0,0,Math.PI*2);c.fill();c.restore();
        }
      });
      box(bronze,0,H-.048,-1.14,3.67,.097,3.14);
      plane(panelArt,0,H-.103,-1.14,3.49,2.96).rotateX(Math.PI/2);
      for(const x of [-2.18,2.18])vents(x,-1,3.56,true);
    }else{
      // A broad opening connects the renovated sitting area to the hall.
      wall(-W/2,2.54,1.92,Math.PI/2);
      wall(-W/2,-3.21,.58,Math.PI/2);
      wall(-4.72,-3.5,2.84);wall(-4.72,1.62,2.84,Math.PI);
      wall(-6.14,-.94,5.12,Math.PI/2);
      plane(floor,-4.72,0,-.94,2.84,5.12).rotateX(-Math.PI/2);
      plane(ceil,-4.72,H,-.94,2.84,5.12).rotateX(Math.PI/2);
      panel(-4.61,-3.5,1.92,1.68,1.54,false,false,3);
      panel(-1.13,-3.5,.989,2.37,1.255,false,true,3);
      ac(-.34,2.85,-3.29);
      box(ivory,-3.06,H/2,-3.09,.49,H,.81);
      box(ivory,-3.08,3.09,-.53,.46,.46,5.9);
      for(const x of [-2.94,2.94])box(plaster,x,3.227,0,.72,.186,7);
      for(const z of [-3.15,3.15])box(plaster,0,3.227,z,5.18,.186,.70);
      box(dark,-.8,1.08,-3.311,.184,.051,.062);
      outlet(-2.21,1.05,-3.47);
    }
    outlet(2.25,.40,-3.475,4);
    for(const z of [-2.92,.5,2.57])for(const x of [-2.72,2.72]){
      for(let j=0;j<(old?1:3);j++)lamp(x,z+.105*j,old?H-.019:3.126);
    }
  }
  const skyLight=new T.HemisphereLight(0xfffdf6,old?0xeacba8:0xeee9e1,2.1);
  const sun=new T.DirectionalLight(0xfff4e2,1.44);
  sun.position.set(-5,6,-5);
  const bounce=new T.PointLight(0xfff6e3,old?12:18,11);
  bounce.position.set(bed?-2.88:-1.31,2.33,-1.57);
  scene.add(skyLight,sun,bounce);
  if(bed)return {scene,position:[.32,1.58,3.08],yaw:.127,pitch:-.035,fov:68};
  return {scene,position:[-.3,1.58,3.16],yaw:.076,pitch:old?.136:.026,fov:old?78:72};
}
