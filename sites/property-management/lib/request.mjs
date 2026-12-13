export const initialDraft = {
 property:"",district:"",role:"",units:"",leaseStatus:"",occupied:"",vacant:"",
 scopes:[],contracts:"",timing:"",name:"",phone:"",notes:"",consent:false,
};
export const labels={
 ar:{
  property:{residential:"عمارة أو وحدات سكنية",commercial:"وحدات أو مبنى تجاري",portfolio:"محفظة تضم عدة عقارات",other:"نوع آخر من العقارات"},
  role:{owner:"مالك العقار",manager:"ممثل مفوض عن المالك",company:"ممثل شركة مالكة أو محفظة عقارية"},
  leaseStatus:{leased:"جميع الوحدات مؤجرة",vacant:"جميع الوحدات شاغرة",mixed:"وحدات مؤجرة وأخرى شاغرة",review:"تحدد بعد مراجعة العقار"},
  scopes:{full:"إدارة الأملاك المتكاملة",leasing:"تسويق وتأجير الوحدات",contracts:"متابعة العقود والتجديد",collection:"متابعة الإيجارات والتحصيل",tenants:"خدمة المستأجرين والاستلام والتسليم",maintenance:"تنسيق التشغيل والصيانة ضمن إدارة الأملاك"},
  contracts:{active:"عقود قائمة لمعظم الوحدات",partial:"عقود قائمة لبعض الوحدات",none:"لا توجد عقود قائمة",review:"تحتاج مراجعة"},
  timing:{soon:"أقرب موعد مناسب",month:"خلال شهر",planning:"أدرس الخيارات حاليًا"},
 },
 en:{
  property:{residential:"Residential building or units",commercial:"Commercial units or building",portfolio:"Portfolio of several properties",other:"Another property type"},
  role:{owner:"Property owner",manager:"Authorised owner representative",company:"Owning company or portfolio representative"},
  leaseStatus:{leased:"All units are let",vacant:"All units are vacant",mixed:"A mix of let and vacant units",review:"To be reviewed"},
  scopes:{full:"Integrated property management",leasing:"Marketing and leasing units",contracts:"Agreements and renewal follow-up",collection:"Rent and collection follow-up",tenants:"Tenant care and handovers",maintenance:"Operations and maintenance within property management"},
  contracts:{active:"Existing agreements for most units",partial:"Existing agreements for some units",none:"No existing agreements",review:"Needs review"},
  timing:{soon:"Next suitable date",month:"Within a month",planning:"Reviewing options"},
 },
};
const clean=value=>String(value??"").trim().replace(/[\r\n]+/g," ");
const digits=value=>String(value??"").replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
export function countValue(value){
 const raw=digits(value).trim();
 if(!raw)return null;
 if(!/^\d+$/.test(raw))return NaN;
 const number=Number(raw);
 return Number.isSafeInteger(number)?number:NaN;
}
export function validPhone(value){
 const raw=digits(value).trim();
 if(!/^[+\d\s()-]+$/.test(raw))return false;
 const number=raw.replace(/[^\d]/g,"");
 return number.length>=9&&number.length<=15;
}
export function validateStep(step,draft,language="ar"){
 const ar=language==="ar";
 if(step===0){
  const units=countValue(draft.units),occupied=countValue(draft.occupied),vacant=countValue(draft.vacant);
  if(!Object.hasOwn(labels.ar.property,draft.property)||!clean(draft.district)||!Object.hasOwn(labels.ar.role,draft.role)||!Number.isFinite(units)||units<1||!Object.hasOwn(labels.ar.leaseStatus,draft.leaseStatus))return ar?"حدد نوع العقار والحي وصفتك وعدد الوحدات وحالة التأجير.":"Choose the property type, district, role, unit count and letting status.";
  const invalid=[occupied,vacant].some(n=>n!==null&&(!Number.isFinite(n)||n<0||n>units))
   ||(occupied!==null&&vacant!==null&&occupied+vacant!==units)
   ||(draft.leaseStatus==="mixed"&&(units<2||(occupied!==null&&(occupied===0||occupied===units))||(vacant!==null&&(vacant===0||vacant===units))))
   ||(draft.leaseStatus==="leased"&&((occupied!==null&&occupied!==units)||(vacant!==null&&vacant!==0)))
   ||(draft.leaseStatus==="vacant"&&((vacant!==null&&vacant!==units)||(occupied!==null&&occupied!==0)));
  if(invalid)return ar?"راجع عدد المؤجر والشاغر؛ يجب أن يتوافق مع إجمالي الوحدات وحالة التأجير.":"Check occupied and vacant counts against the total units and letting status.";
 }
 if(step===1&&(!Array.isArray(draft.scopes)||!draft.scopes.length||draft.scopes.some(s=>!Object.hasOwn(labels.ar.scopes,s))||(draft.scopes.includes("full")&&draft.scopes.length>1)||!Object.hasOwn(labels.ar.contracts,draft.contracts)||!Object.hasOwn(labels.ar.timing,draft.timing)))return ar?"حدد أولوية الإدارة وحالة العقود وموعد البداية المتوقع.":"Choose management priorities, agreement status and expected starting date.";
 if(step===2&&(!clean(draft.name)||!validPhone(draft.phone)||!draft.consent))return ar?"أدخل اسمك ورقم تواصل صحيحًا، ووافق على مشاركة الطلب عبر واتساب.":"Enter your name, a valid contact number, and agree to share through WhatsApp.";
 return "";
}
export function formatRequest(draft,language="ar"){
 const ar=language==="ar",d=labels[ar?"ar":"en"];
 const occupied=draft.leaseStatus==="leased"?draft.units:draft.leaseStatus==="vacant"?"0":draft.occupied;
 const vacant=draft.leaseStatus==="vacant"?draft.units:draft.leaseStatus==="leased"?"0":draft.vacant;
 const value=(key,item)=>d[key][item]||clean(item);
 const needs=(draft.scopes||[]).map(s=>value("scopes",s)).join(ar?"، ":", ");
 const lines=ar?[
  "طلب عرض إدارة أملاك — تعاود لإدارة وتشغيل وصيانة الممتلكات",
  "نوع العقار: "+value("property",draft.property),"الموقع: الرياض — "+clean(draft.district),
  "صفة المتواصل: "+value("role",draft.role),"إجمالي الوحدات: "+clean(draft.units),
  "حالة التأجير: "+value("leaseStatus",draft.leaseStatus),
  clean(occupied)!==""?"الوحدات المؤجرة: "+clean(occupied):"",clean(vacant)!==""?"الوحدات الشاغرة: "+clean(vacant):"",
  "حالة العقود القائمة: "+value("contracts",draft.contracts),"أولويات الإدارة: "+needs,
  "البداية المتوقعة: "+value("timing",draft.timing),"الاسم: "+clean(draft.name),"رقم التواصل: "+clean(draft.phone),
  draft.notes?"ملاحظات: "+clean(draft.notes):"","المصدر: موقع تعاود لإدارة الأملاك في الرياض",
 ]:[
  "Property management proposal — Tawod Property Management, Operations & Maintenance",
  "Property: "+value("property",draft.property),"Location: Riyadh — "+clean(draft.district),
  "Your role: "+value("role",draft.role),"Total units: "+clean(draft.units),"Letting status: "+value("leaseStatus",draft.leaseStatus),
  clean(occupied)!==""?"Occupied units: "+clean(occupied):"",clean(vacant)!==""?"Vacant units: "+clean(vacant):"",
  "Existing agreements: "+value("contracts",draft.contracts),"Management priorities: "+needs,
  "Expected start: "+value("timing",draft.timing),"Name: "+clean(draft.name),"Contact number: "+clean(draft.phone),
  draft.notes?"Notes: "+clean(draft.notes):"","Source: Tawod property management website in Riyadh",
 ];
 return lines.filter(Boolean).join("\n");
}
