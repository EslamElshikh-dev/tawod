import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import * as solid from '@fortawesome/free-solid-svg-icons';
import * as regular from '@fortawesome/free-regular-svg-icons';
import * as brands from '@fortawesome/free-brands-svg-icons';
import { compileContractingCss, cssVocabulary } from './contracting-css.mjs';

if (!process.argv.includes('--styles-only')) execFileSync(process.execPath,['scripts/build-contracting-images.mjs'],{stdio:'inherit'});
// The reader imports the generated photo manifest, so load it only after
// image preparation has completed on a clean checkout.
const { optimizeArticleMarkup } = await import('../lib/article-presentation.mjs');

const modern=fs.readFileSync('assets/css/tawod-contracting-design.css','utf8')+'\n'+fs.readFileSync('assets/css/tawod-contracting-polish.css','utf8')+'\n'+fs.readFileSync('assets/css/tawod-finishing-stage.css','utf8');
const villaCaseCss=fs.readFileSync('assets/css/tawod-villa-case.css','utf8')+'\n'+fs.readFileSync('assets/css/tawod-villa-3d.css','utf8');
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname).filter(p=>!p.startsWith('/maintenance/'));
// English pages have their own small LTR sheet and navigation, avoiding the
// Arabic layout bundle and its font download for English-only visitors.
const files=urls.filter(p=>!p.startsWith('/en/')).map(p=>p==='/'?'index.html':p.endsWith('/')?`${p.slice(1)}index.html`:p.slice(1));
for(const f of ['thank-you.html','thankyou.html'])if(fs.existsSync(f)&&!files.includes(f))files.push(f);
const interaction=fs.readdirSync('assets/js').filter(n=>n.endsWith('.js')&&!n.startsWith('tawod-contracting-')).map(n=>fs.readFileSync(`assets/js/${n}`,'utf8')).join('\n')+fs.readFileSync('lib/legacy-pages.ts','utf8');
const allHtml=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const extra=' tawod-contracting contracting-brand-copy contracting-logo-art contracting-footer-group tawod-input-active contracting-hero-grid contracting-icon contracting-city tawod-entered projects-page contracting-office-details tawod-native-photo tawod-english project-facts-grid';
const critical=compileContractingCss(modern.slice(0,modern.indexOf('/* Content */')),cssVocabulary(allHtml+extra,interaction),'critical.css').toString()+'\n.nav-services-dropdown,\n.nav-services-toggle { display: none; }\n';
if(Buffer.byteLength(critical)>16*1024)throw new Error('Critical CSS exceeds the existing 16 KiB budget');
fs.writeFileSync('assets/css/tawod-home-critical.css',critical);
execFileSync(process.execPath,['scripts/build-home-performance.mjs'],{stdio:'inherit'});

function readCss(relative,seen) {
  if(seen.has(relative))return '';seen.add(relative);
  return fs.readFileSync(relative,'utf8').replace(/@import\s+(?:url\()?['"]([^'"]+)['"]\)?[^;]*;/g,(_,href)=>/^https?:/.test(href)?'':readCss(path.posix.normalize(path.posix.join(path.posix.dirname(relative),href.split('?')[0])),seen));
}
const pageStyles={'index.html':'/assets/css/tawod-home-performance.css'},profiles=new Map(),pageProfiles=new Map();
const readerCss=fs.readFileSync('assets/css/tawod-reader.css','utf8');
const readerInteraction=fs.readFileSync('assets/js/tawod-reader.js','utf8');
for(const file of files.filter(f=>f!=='index.html')) {
  const html=fs.readFileSync(file,'utf8');
  const isArticle=/<article\b[^>]*class=["'][^"']*\barticle-content\b/.test(html);
  const cssFiles=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).filter(t=>/rel=["']stylesheet["']/.test(t)).map(t=>t.match(/href=["']([^"']+)["']/)?.[1]).filter(h=>h&&!/^https?:/.test(h)).map(h=>path.posix.normalize(path.posix.join(h.startsWith('/')?'':path.posix.dirname(file),h.replace(/^\//,'').split('?')[0]))).filter(f=>!isArticle||!/(?:tawod-article(?:-premium|-headings)?|tawod-decision-guides)\.css$/.test(f));
  if(file==='projects.html')cssFiles.push('assets/css/tawod-projects-showcase.css');
  const key=cssFiles.join('|')+(isArticle?'|reader-v1':'');if(!profiles.has(key))profiles.set(key,{cssFiles,html:'',isArticle});profiles.get(key).html+='\n'+(isArticle?optimizeArticleMarkup(file,html):html);pageProfiles.set(file,key);
}
for(const [key,profile] of profiles) {
  const vocabulary=cssVocabulary(profile.html+extra,profile.isArticle?readerInteraction:interaction),seen=new Set();
  const legacySheets = profile.cssFiles.filter(file => !file.startsWith('assets/projects/'));
  const projectSheets = profile.cssFiles.filter(file => file.startsWith('assets/projects/'));
  const projectStyles = projectSheets.map(file => readCss(file, seen)).join('\n');
  const layout=compileContractingCss(legacySheets.map(f=>readCss(f,seen)).join('\n'),vocabulary,'legacy-layout.css',true).toString();
  const villaStyles=profile.html.includes('class="tawod-villa-case"')?'\n'+villaCaseCss:'';
  const bytes=compileContractingCss(layout+'\n'+modern+villaStyles+(profile.isArticle?'\n'+readerCss:'')+'\n'+projectStyles,vocabulary,'contracting.css');
  // Immutable URLs describe their bytes, not just their input profile.
  const name=`tawod-contracting-${createHash('sha256').update(bytes).digest('hex').slice(0,10)}.css`;
  fs.writeFileSync(`assets/css/${name}`,bytes);
  for(const [file,pageKey] of pageProfiles)if(pageKey===key)pageStyles[file]=`/assets/css/${name}`;
}
const currentStyles=new Set(Object.values(pageStyles).map(p=>path.posix.basename(p)));
let removedStyles=0;
for(const name of fs.readdirSync('assets/css')) if(/^tawod-contracting-[a-f0-9]{10}\.css$/.test(name)&&!currentStyles.has(name)) {
  fs.unlinkSync(`assets/css/${name}`);removedStyles++;
}
const imageSizes={},images=new Set([...allHtml.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m=>m[1].replace(/^\//,'').replace(/^(?:\.\.\/)+/,'').split('?')[0]).filter(p=>!/^https?:|^data:/.test(p)));
for(const file of images) {
  if(!fs.existsSync(file))throw new Error(`Missing image ${file}`);
  try{const {width,height}=await sharp(file).metadata();if(width&&height)imageSizes[file]=[width,height];}catch(e){if(!file.endsWith('.svg'))throw e;}
}
const iconMarkup={};
const iconContext=allHtml+'\n'+interaction;
for(const [style,icons] of [['solid',solid],['regular',regular],['brands',brands]])for(const icon of Object.values(icons)) {
  if(!icon?.icon||!icon.iconName)continue;
  const [width,height,aliases,,paths]=icon.icon;
  for(const name of [icon.iconName,...aliases.filter(a=>typeof a==='string')]) {
    if(!iconContext.includes(`fa-${name}`))continue;
    iconMarkup[`${style}-${name}`]=`<svg class="contracting-icon" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${(Array.isArray(paths)?paths:[paths]).map(d=>`<path d="${d}"/>`).join('')}</svg>`;
  }
}
fs.writeFileSync('lib/contracting-design-assets.mjs',`// Generated by build-contracting-design.mjs. Font Awesome Free: assets/icons/FONT-AWESOME-LICENSE.txt.\nexport const pageStyles=${JSON.stringify(pageStyles)};\nexport const imageSizes=${JSON.stringify(imageSizes)};\nexport const iconMarkup=${JSON.stringify(iconMarkup)};\n`);
const dynamic={'fa-clock':iconMarkup['regular-clock'],'fa-circle-check':iconMarkup['solid-circle-check'],'fa-arrow-left-long':iconMarkup['solid-arrow-left-long']};
fs.writeFileSync('assets/js/tawod-contracting-ui.js',`/* Generated local icons for shared article interactions. */\n(()=>{const icons=${JSON.stringify(dynamic)};function decorate(){for(const [name,svg]of Object.entries(icons))document.querySelectorAll('i.'+name+':empty').forEach(i=>{i.innerHTML=svg;i.setAttribute('aria-hidden','true')});document.querySelectorAll('.article-byline img').forEach(i=>{i.src='/images/logo/tawod-logo-180.webp';i.width=180;i.height=80;i.decoding='async'})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate()})();\n`);
fs.appendFileSync('assets/js/tawod-contracting-ui.js','\n'+fs.readFileSync('assets/js/tawod-contracting-layout.js','utf8')+'\n'+fs.readFileSync('assets/js/tawod-contracting-motion.js','utf8'));
fs.appendFileSync('lib/contracting-design-assets.mjs',`export const uiRevision='${createHash('sha256').update(fs.readFileSync('assets/js/tawod-contracting-ui.js')).digest('hex').slice(0,12)}';\n`);
fs.appendFileSync('lib/contracting-design-assets.mjs',`export const readerRevision='${createHash('sha256').update(readerInteraction).digest('hex').slice(0,12)}';\n`);
console.log(`Prepared contracting design: ${files.length} pages, ${profiles.size} CSS profiles, ${Object.keys(imageSizes).length} image dimensions, ${Buffer.byteLength(critical)} critical bytes; removed ${removedStyles} obsolete generated styles.`);
