import test from "node:test";
import assert from "node:assert/strict";
import {initialDraft,validPhone,validateStep,formatRequest} from "../lib/request.mjs";
const completed={...initialDraft,property:"commercial",district:"النرجس",role:"owner",size:"٣ مبانٍ",scopes:["management","operations","maintenance"],timing:"month",coverage:"review",name:"مالك العقار",phone:"٠٥٣٣١٥٢١٣٣",consent:true,notes:"تقييم الأنظمة"};
test("the enquiry cannot advance without valid property and scope selections",()=>{
 assert.notEqual(validateStep(0,initialDraft),"");
 assert.notEqual(validateStep(0,{...completed,property:"not-a-property"}),"");
 assert.equal(validateStep(0,completed),"");
 assert.notEqual(validateStep(1,{...completed,scopes:[]}),"");
 assert.notEqual(validateStep(1,{...completed,scopes:["unknown"]}),"");
 assert.equal(validateStep(1,completed),"");
});
test("contact review requires consent and accepts Arabic mobile digits",()=>{
 assert.equal(validPhone("٠٥٣٣١٥٢١٣٣"),true);
 assert.equal(validPhone("+966 53 315 2133"),true);
 assert.equal(validPhone("123"),false);
 assert.notEqual(validateStep(2,{...completed,consent:false}),"");
 assert.equal(validateStep(2,completed),"");
});
test("Arabic and English summaries identify this property service",()=>{
 for(const lang of ["ar","en"]){
  const text=formatRequest(completed,lang);
  assert.ok(text.includes(completed.district));
  assert.ok(text.includes(completed.phone));
  assert.ok(!text.includes("undefined"));
  assert.ok(!text.includes("contracting"));
 }
 assert.ok(formatRequest(completed,"ar").includes("إدارة وتشغيل وصيانة الممتلكات"));
 assert.ok(formatRequest(completed,"en").includes("Property Management"));
});

