// Offline asset task, run after editing the Al Nafl room models. Uses the same
// optional Playwright installation as scripts/qa-next-export-browser.mjs.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const { chromium } = createRequire(import.meta.url)(process.env.TAWOD_PLAYWRIGHT_MODULE || 'playwright');
const bundle = await build({stdin:{contents:`
 import {WebGLRenderer, PerspectiveCamera} from 'three';
 import {space, release} from './lib/villa-3d/nafl-engine.mjs';
 const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 const side=896;
 renderer.setSize(side,side);
 const camera=new PerspectiveCamera(90,1,.035,65);
 window.renderRoom=(id,old)=>{
   const {scene,position,...orientation}=space(id,old);
   camera.position.fromArray(position);
   const canvas=document.createElement('canvas');
   canvas.width=3*side;canvas.height=2*side;
   const ctx=canvas.getContext('2d'),q=Math.PI/2;
   [[0,0],[0,-q],[0,2*q],[0,q],[q,0],[-q,0]].forEach(([pitch,yaw],i)=>{
     camera.rotation.set(pitch,yaw,0,'YXZ');
     renderer.render(scene,camera);
     ctx.drawImage(renderer.domElement,side*(i%3),side*Math.floor(i/3));
   });
   release(scene);
   return {orientation,webp:canvas.toDataURL('image/webp',.91).split(',')[1]};
 };`,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,minify:true});
const dir='assets/projects/nafl-360';
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const p=await browser.newPage();
 await p.addScriptTag({content:bundle.outputFiles[0].text});
 const catalog={};
 for(const id of ['outdoor-majlis','indoor-majlis','interior-hall','womens-majlis','main-bedroom']){
   for(const before of [false,true]){
     const {orientation,webp}=await p.evaluate(([id,before])=>window.renderRoom(id,before),[id,before]);
     const bytes=Buffer.from(webp,'base64');
     const mode=before?'before':'after';
     const hash=createHash('sha256').update(bytes).digest('hex').slice(0,10);
     const file=id+'-'+mode+'.webp';
     if(bytes.length>1200000||bytes.toString('ascii',8,12)!=='WEBP')throw new Error(file);
     writeFileSync(dir+'/'+file,bytes);
     catalog[id]??={...orientation};
     catalog[id][mode]=file+'?v='+hash;
     console.log(file,bytes.length,orientation);
   }
 }
 writeFileSync(dir+'/rooms.json',JSON.stringify(catalog,null,2)+'\n');
} finally {await browser.close();}
