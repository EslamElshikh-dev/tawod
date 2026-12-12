export const initialDraft = {
  property: "", district: "", role: "", size: "", scopes: [],
  timing: "", coverage: "", name: "", phone: "", notes: "", consent: false,
};
export const labels = {
 ar: {
  property: { residential:"عمارة أو مجمع سكني",commercial:"مبنى تجاري أو إداري",portfolio:"محفظة عقارية أو فروع متعددة",other:"نوع آخر من الممتلكات" },
  role: { owner:"مالك العقار",manager:"مدير أو ممثل مفوض",company:"مسؤول منشآت في شركة" },
  scopes: { management:"إدارة ومتابعة العقار",operations:"تنظيم تشغيل العقار",maintenance:"برنامج صيانة للعقار" },
  timing: { soon:"أقرب موعد مناسب",month:"خلال شهر",planning:"أدرس الخيارات حاليًا" },
  coverage: { business:"ساعات العمل",extended:"ساعات ممتدة",review:"تحدد بعد دراسة العقار" },
 },
 en: {
  property: { residential:"Residential building or compound",commercial:"Commercial or office building",portfolio:"Property portfolio or multiple sites",other:"Another property type" },
  role: { owner:"Property owner",manager:"Authorised property manager",company:"Company facilities representative" },
  scopes: { management:"Property oversight and management",operations:"Property operations",maintenance:"Property maintenance programme" },
  timing: { soon:"Next suitable date",month:"Within a month",planning:"Reviewing options" },
  coverage: { business:"Business hours",extended:"Extended hours",review:"To be reviewed" },
 },
};
const clean = (value) => String(value || "").trim().replace(/[\r\n]+/g, " ");
export function validPhone(value) {
 const digits=String(value||"").replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[^\d]/g,"");
 return digits.length>=9&&digits.length<=15;
}
export function validateStep(step,draft,language="ar") {
 const ar=language==="ar";
 if(step===0&&(!Object.hasOwn(labels.ar.property,draft.property)||!clean(draft.district)||!Object.hasOwn(labels.ar.role,draft.role))) return ar?"حدد نوع العقار والحي وصفتك للمتابعة.":"Choose a property type, district and your role.";
 if(step===1&&(!draft.scopes.length||draft.scopes.some(s=>!Object.hasOwn(labels.ar.scopes,s))||!Object.hasOwn(labels.ar.timing,draft.timing)||!Object.hasOwn(labels.ar.coverage,draft.coverage))) return ar?"حدد الاحتياج وموعد البداية وساعات التغطية.":"Choose the requirements, starting date and coverage.";
 if(step===2&&(!clean(draft.name)||!validPhone(draft.phone)||!draft.consent)) return ar?"أدخل اسمك ورقم تواصل صحيحًا، ووافق على مشاركة الطلب عبر واتساب.":"Enter your name, a valid contact number, and agree to share through WhatsApp.";
 return "";
}
export function formatRequest(draft,language="ar") {
 const ar=language==="ar";const d=labels[language];
 const lines=ar?[
 "طلب دراسة عقار — تعاود لإدارة وتشغيل وصيانة الممتلكات",
 "نوع العقار: "+(d.property[draft.property]||clean(draft.property)),
 "الموقع: الرياض — "+clean(draft.district),
 "صفة المتواصل: "+(d.role[draft.role]||""),
 draft.size?"الوحدات / المباني / المساحة: "+clean(draft.size):"",
 "الاحتياج: "+draft.scopes.map(s=>d.scopes[s]).join("، "),
 "البداية: "+d.timing[draft.timing],
 "التغطية المطلوبة للدراسة: "+d.coverage[draft.coverage],
 "الاسم: "+clean(draft.name),"رقم التواصل: "+clean(draft.phone),
 draft.notes?"ملاحظات: "+clean(draft.notes):"",
 "المصدر: موقع تعاود لإدارة الممتلكات"
 ]:[
 "Property scope enquiry — Tawod Property Management, Operations & Maintenance",
 "Property: "+(d.property[draft.property]||clean(draft.property)),
 "Location: Riyadh — "+clean(draft.district),"Your role: "+(d.role[draft.role]||""),
 draft.size?"Units / buildings / area: "+clean(draft.size):"",
 "Requirements: "+draft.scopes.map(s=>d.scopes[s]).join(", "),
 "Starting date: "+d.timing[draft.timing],"Coverage to review: "+d.coverage[draft.coverage],
 "Name: "+clean(draft.name),"Contact number: "+clean(draft.phone),
 draft.notes?"Notes: "+clean(draft.notes):"",
 "Source: Tawod property management website"
 ];
 return lines.filter(Boolean).join("\n");
}

