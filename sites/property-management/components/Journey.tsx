import {pageUrl,routeLabels,type Language,type PageName} from "../lib/site";
import {Icon} from "./Icon";

export function Breadcrumb({lang,page}:{lang:Language;page:PageName}){
 return <nav className="breadcrumb trail" aria-label={lang==="ar"?"مسار الصفحة":"Breadcrumb"}><ol><li><a href={pageUrl(lang)}>{routeLabels[lang].home}</a></li><li aria-hidden="true"><Icon name="arrow"/></li><li aria-current="page">{routeLabels[lang][page]}</li></ol></nav>;
}

export function JourneyNav({lang,page}:{lang:Language;page:PageName}){
 if(page==="home"||page==="privacy")return null;
 const labels=lang==="ar"?["الخدمة","طريقة العمل","طلب عرض"]:["Service","Approach","Enquiry"];
 const pages:PageName[]=["scope","approach","request"];
 return <div className="journey-band"><nav className="container journey-nav" aria-label={lang==="ar"?"رحلتك مع تعاود":"Your journey with Tawod"}>{pages.map((target,index)=><a className={page===target?"is-current":""} href={pageUrl(lang,target)} key={target} aria-current={page===target?"page":undefined}><span className="journey-number" aria-hidden="true">0{index+1}</span><span>{labels[index]}</span><Icon name="arrow"/></a>)}</nav></div>;
}

export function HomeShortcuts({lang}:{lang:Language}){
 const items=lang==="ar"?[
  ["management-overview","الخدمة","layers"],["property-types","نوع أملاكك","building"],["owner-report","تقرير المالك","report"],["management-journey","كيف نبدأ","calendar"],["questions","أسئلة تهمك","plus"]
 ]:[
  ["management-overview","The service","layers"],["property-types","Your property","building"],["owner-report","Owner report","report"],["management-journey","Getting started","calendar"],["questions","Questions","plus"]
 ];
 return <div className="container shortcuts-wrap"><nav className="section-shortcuts" aria-label={lang==="ar"?"استكشف أقسام إدارة الأملاك":"Explore property management sections"}>{items.map(([id,label,icon])=><a href={"#"+id} key={id}><Icon name={icon}/><span>{label}</span></a>)}</nav></div>;
}
