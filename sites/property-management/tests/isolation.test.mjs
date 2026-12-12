import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {join} from "node:path";
const routes=["","scope","approach","request","privacy"];
const indexable=process.env.SITE_INDEXABLE==="true";
test("all ten pages have isolated content, metadata, language and real contacts",()=>{
 for(const lang of ["ar","en"]){
  for(const route of routes){
   const path=join("out",lang==="en"?"en":"",route,"index.html");
   const html=readFileSync(path,"utf8");
   assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,path);
   assert.ok(html.includes(`lang="${lang==="ar"?"ar-SA":"en-SA"}"`),path);
   assert.ok(html.includes(`dir="${lang==="ar"?"rtl":"ltr"}"`),path);
   assert.ok(html.includes(`name="robots" content="${indexable?"index, follow":"noindex, nofollow"}"`),path);
   assert.ok(html.includes("https://fm.tawodco.com"),path);
   assert.ok(html.includes('href="tel:+966533152133"'),path);
   assert.ok(html.includes("https://wa.me/966533152133"),path);
   assert.ok(!/href=["'](?:https:\/\/tawodco\.com|\/maintenance(?:\/|["']))/.test(html),path);
   assert.ok(!html.includes("تعاود للصيانة والتشغيل"),path);
   assert.ok(!html.includes("مقاولات"),path);
   for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>JSON.parse(m[1]));
  }
 }
});
test("the sitemap has only this service and its two languages",()=>{
 const xml=readFileSync("out/sitemap.xml","utf8");
 assert.equal((xml.match(/<url>/g)||[]).length,10);
 assert.ok(!xml.includes("https://tawodco.com/"));
 assert.ok(!xml.includes("/maintenance/"));
 assert.ok(readFileSync("out/robots.txt","utf8").includes(indexable?"Allow: /":"Disallow: /"));
 assert.ok(existsSync("out/assets/share.png"));
});
test("the parent site excludes the independent application from export and type checking",()=>{
 const parentManifest=readFileSync("../../scripts/generate-legacy-html-manifest.mjs","utf8");
 const parentConfig=JSON.parse(readFileSync("../../tsconfig.json","utf8"));
 assert.ok(parentManifest.includes('"sites",'));
 assert.ok(parentConfig.exclude.includes("sites"));
});


test("the owner journey includes leasing, rent, tenants and owner reporting in both languages",()=>{
 for(const language of ["ar","en"]){
  for(const route of ["","scope","approach"]){
   const html=readFileSync(join("out",language==="en"?"en":"",route,"index.html"),"utf8");
   for(const term of language==="ar"?["التأجير","التحصيل","المستأجرين","المالك"]:["leasing","rent","tenant","owner"])assert.ok(html.toLowerCase().includes(term),route+":"+term);
   assert.ok(!html.includes("Oversight of operating and technical requirements"));
  }
  const form=readFileSync(join("out",language==="en"?"en":"","request","index.html"),"utf8");
  assert.ok(form.includes(language==="ar"?"إجمالي عدد الوحدات":"Total units"));
  assert.ok(form.includes(language==="ar"?"حالة التأجير الحالية":"Current letting status"));
 }
});
