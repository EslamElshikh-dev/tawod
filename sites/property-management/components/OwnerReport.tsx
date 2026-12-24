"use client";

import {useId,useRef,useState,type KeyboardEvent} from "react";
import {copy,pageUrl,type Language} from "../lib/site";
import {Icon} from "./Icon";

const insights={
 ar:[
  {label:"التأجير",icon:"home",title:"وش وضع الوحدات؟",text:"تعاود ترتّب لك المؤجر والشاغر وحالة التسويق، عشان تعرف وش يحتاج متابعة.",fields:[["الوحدات","مؤجر وشاغر"],["المتابعة","تسويق ومعاينات"]]},
  {label:"التحصيل",icon:"report",title:"وش وصل، ووش باقي؟",text:"تتابع استحقاقات الإيجار والمحصّل والمتأخرات، مع توضيح البنود اللي تحتاج تواصل أو إجراء.",fields:[["حركة الإيجار","مستحق ومحصّل"],["المتابعة","متأخرات وتذكيرات"]]},
  {label:"المصروفات",icon:"tool",title:"كل مصروف له تفصيلة.",text:"تعاود توضّح الأعمال والمصروفات وما ينتظر اعتمادك، ضمن الصلاحيات المتفق عليها.",fields:[["العقار","أعمال ومصروفات"],["الاعتمادات","بنود تحتاج موافقتك"]]},
  {label:"المتابعة",icon:"calendar",title:"خطوتك الجاية واضحة.",text:"العقود القريبة من التجديد والطلبات المفتوحة، مع بيان ما يحتاج قرارك وما تتولاه تعاود.",fields:[["المواعيد","عقود وتجديدات"],["الخطوة القادمة","طلبات وقرارات"]]}
 ],
 en:[
  {label:"Leasing",icon:"home",title:"Where does each unit stand?",text:"Tawod organises occupied units, vacancies and marketing activity so you can see what needs follow-up.",fields:[["Units","Occupied and vacant"],["Follow-up","Marketing and viewings"]]},
  {label:"Rent",icon:"report",title:"What came in? What is due?",text:"Follow rent due, received and outstanding, with the items that need communication or another action.",fields:[["Rental activity","Due and collected"],["Follow-up","Arrears and reminders"]]},
  {label:"Expenses",icon:"tool",title:"See the detail behind a cost.",text:"Tawod brings together work, expenses and items awaiting your approval within the agreed authority.",fields:[["Property","Work and expenses"],["Approvals","Items for your decision"]]},
  {label:"Next steps",icon:"calendar",title:"See the next step clearly.",text:"Review approaching renewals and open requests, with the decisions you make and the follow-up Tawod handles.",fields:[["Dates","Agreements and renewals"],["Next steps","Requests and decisions"]]}
 ]
};

export function OwnerReport({lang}:{lang:Language}){
 const d=copy[lang],items=insights[lang],ar=lang==="ar";
 const [active,setActive]=useState(0),root=useRef<HTMLDivElement>(null);
 const id="owner-report-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 function keys(event:KeyboardEvent<HTMLButtonElement>,index:number){
  let next=index;
  if(event.key==="ArrowRight")next=(index+(ar?-1:1)+4)%4;
  else if(event.key==="ArrowLeft")next=(index+(ar?1:-1)+4)%4;
  else if(event.key==="ArrowDown"||event.key==="ArrowUp")next=(index+2)%4;
  else if(event.key==="Home")next=0;else if(event.key==="End")next=3;else return;
  event.preventDefault();setActive(next);root.current?.querySelector<HTMLButtonElement>(`#${id}-tab-${next}`)?.focus();
 }
 return <div className="report-card report-explorer" ref={root}>
  <div className="report-top"><span className="report-brand-mark"><img src="/assets/brand.png" alt="" width="112" height="50"/></span><div><strong>{d.reportTitle}</strong><small>{d.reportSubtitle}</small></div><Icon name="report"/></div>
  <div className="report-caption"><span className="status-dot"/>{d.reportLabel}</div>
  <div className="report-explorer-body">
   <div className="report-topic-tabs" role="tablist" aria-label={ar?"بنود نموذج تقرير المالك":"Example owner report topics"}>{items.map((item,index)=><button className={`report-topic ${active===index?"is-active":""}`} key={item.label} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={active===index} tabIndex={active===index?0:-1} onClick={()=>setActive(index)} onKeyDown={event=>keys(event,index)}><span className="report-topic-icon"><Icon name={item.icon}/></span><span><strong>{item.label}</strong><small>{d.reportRows[index][1]}</small></span><i aria-hidden="true"/></button>)}</div>
   <div className="report-insights" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>{items.map((item,index)=><div className={`report-insight ${index===active?"is-active":""}`} aria-hidden={index!==active} key={item.label}><h3>{item.title}</h3><p>{item.text}</p><dl>{item.fields.map(([label,text])=><div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl></div>)}</div>
  </div>
  <a className="report-footer report-scope-link" href={pageUrl(lang,"scope")}><span>{ar?"تعرّف على نطاق إدارة أملاكك":"Explore your property management scope"}</span><Icon name="arrow"/></a>
 </div>;
}
