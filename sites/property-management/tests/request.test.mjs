import test from "node:test";
import assert from "node:assert/strict";
import {initialDraft,countValue,validPhone,validateStep,formatRequest} from "../lib/request.mjs";
const completed={...initialDraft,property:"commercial",district:"النرجس",role:"owner",units:"١٢",leaseStatus:"mixed",occupied:"٩",vacant:"٣",scopes:["leasing","collection","tenants"],contracts:"partial",timing:"month",name:"مالك العقار",phone:"٠٥٣٣١٥٢١٣٣",consent:true,notes:"تأجير الشاغر ومتابعة الإيجارات"};
test("property qualification requires units and a recognised letting status",()=>{
 assert.notEqual(validateStep(0,initialDraft),"");
 for(const invalid of [{property:"unknown"},{units:"0"},{units:"1.5"},{units:"عشر"},{leaseStatus:"unknown"}])assert.notEqual(validateStep(0,{...completed,...invalid}),"");
 assert.equal(validateStep(0,completed),"");
 assert.equal(countValue("۱۲"),12);
 assert.equal(countValue(""),null);
});
test("occupied and vacant counts must agree with the total and letting status",()=>{
 for(const invalid of [{occupied:"10",vacant:"3"},{occupied:"-1"},{vacant:"13"},{occupied:"12",vacant:"0"},{leaseStatus:"leased"},{leaseStatus:"vacant"},{units:"1",occupied:"",vacant:""}])assert.notEqual(validateStep(0,{...completed,...invalid}),"");
 assert.equal(validateStep(0,{...completed,occupied:"",vacant:""}),"");
 assert.equal(validateStep(0,{...completed,leaseStatus:"leased",occupied:"",vacant:""}),"");
 assert.equal(validateStep(0,{...completed,leaseStatus:"vacant",occupied:"0",vacant:"12"}),"");
});
test("management priorities and current agreements must be explicit",()=>{
 for(const invalid of [{scopes:[]},{scopes:["unknown"]},{scopes:["full","collection"]},{contracts:""},{contracts:"unknown"},{timing:"unknown"}])assert.notEqual(validateStep(1,{...completed,...invalid}),"");
 assert.equal(validateStep(1,completed),"");
 assert.equal(validateStep(1,{...completed,scopes:["full"]}),"");
});
test("contact review requires consent and accepts Arabic and international mobile digits",()=>{
 assert.equal(validPhone("٠٥٣٣١٥٢١٣٣"),true);
 assert.equal(validPhone("+966 53 315 2133"),true);
 assert.equal(validPhone("123"),false);
 assert.equal(validPhone("abc0533152133"),false);
 assert.notEqual(validateStep(2,{...completed,consent:false}),"");
 assert.equal(validateStep(2,completed),"");
});
test("both language summaries carry letting, agreement and management requirements",()=>{
 for(const lang of ["ar","en"]){
  const text=formatRequest(completed,lang);
  assert.ok(text.includes(completed.district));assert.ok(text.includes(completed.phone));
  assert.ok(text.includes(completed.units));assert.ok(text.includes(completed.occupied));assert.ok(text.includes(completed.vacant));
  assert.ok(!text.includes("undefined"));assert.ok(!text.includes("contracting"));assert.ok(!text.includes("Coverage to review"));
 }
 assert.ok(formatRequest(completed,"ar").includes("إدارة وتشغيل وصيانة الممتلكات"));
 assert.ok(formatRequest(completed,"ar").includes("متابعة الإيجارات والتحصيل"));
 assert.ok(formatRequest(completed,"en").includes("Property Management"));
 assert.ok(formatRequest(completed,"en").includes("Rent and collection follow-up"));
});
test("known all-let or all-vacant status produces correct unit counts without inventing unknown counts",()=>{
 const letSummary=formatRequest({...completed,units:"12",leaseStatus:"leased",occupied:"",vacant:""},"en");
 assert.ok(letSummary.includes("Occupied units: 12"));assert.ok(letSummary.includes("Vacant units: 0"));
 const vacantSummary=formatRequest({...completed,units:"12",leaseStatus:"vacant",occupied:"",vacant:""},"en");
 assert.ok(vacantSummary.includes("Occupied units: 0"));assert.ok(vacantSummary.includes("Vacant units: 12"));
 const unknown=formatRequest({...completed,leaseStatus:"review",occupied:"",vacant:""},"en");
 assert.ok(!unknown.includes("Occupied units:"));assert.ok(!unknown.includes("Vacant units:"));
});
