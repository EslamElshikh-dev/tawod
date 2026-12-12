"use client";
import { useState } from "react";
import { Icon } from "./Icon";
import { copy, pageUrl, phone, whatsapp, type Language, type PageName } from "../lib/site";

export function action(name: string, detail: Record<string,string>={}) {
 window.dispatchEvent(new CustomEvent("tawod-property-action",{detail:{name,site:"property-management",...detail}}));
}
export function Header({lang,page}:{lang:Language;page:PageName}) {
 const d=copy[lang];const [open,setOpen]=useState(false);
 return <header className="site-header"><div className="container header-inner">
  <a className="brand" href={pageUrl(lang)} aria-label={lang==="ar"?"تعاود لإدارة وتشغيل وصيانة الممتلكات — الرئيسية":"Tawod property management — home"}>
   <span className="brand-mark"><img src="/assets/brand.png" alt="" width="112" height="50"/></span>
   <span className="brand-copy"><strong>{d.brand}</strong><span>{d.descriptor}</span></span>
  </a>
  <nav id="site-navigation" className={`main-nav ${open?"is-open":""}`} aria-label={lang==="ar"?"التنقل الرئيسي":"Main navigation"}>
   <a href={pageUrl(lang,"scope")} aria-current={page==="scope"?"page":undefined} onClick={()=>setOpen(false)}>{d.nav[0]}</a>
   <a href={pageUrl(lang,"approach")} aria-current={page==="approach"?"page":undefined} onClick={()=>setOpen(false)}>{d.nav[1]}</a>
   <a className="mobile-request" href={pageUrl(lang,"request")} onClick={()=>setOpen(false)}>{d.request}<Icon name="arrow"/></a>
  </nav>
  <div className="header-actions">
   <a className="language-toggle" href={pageUrl(lang==="ar"?"en":"ar",page)} hrefLang={lang==="ar"?"en-SA":"ar-SA"} aria-label={lang==="ar"?"English version":"النسخة العربية"}><Icon name="globe"/><span>{d.language}</span></a>
   <a className="button button-small header-cta" href={pageUrl(lang,"request")}>{d.request}<Icon name="arrow"/></a>
   <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(!open)} aria-label={lang==="ar"?(open?"إغلاق القائمة":"فتح القائمة"):(open?"Close menu":"Open menu")}><Icon name={open?"close":"menu"}/></button>
  </div>
 </div></header>;
}
export function ContactFloats({lang}:{lang:Language}) {
 return <aside className="contact-floats" aria-label={lang==="ar"?"تواصل مع تعاود":"Contact Tawod"}>
  <a className="float-whatsapp" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(lang==="ar"?"مرحبًا، أود مناقشة إدارة وتشغيل وصيانة عقاري في الرياض.":"Hello, I would like to discuss property management, operations and maintenance in Riyadh.")}`} target="_blank" rel="noopener noreferrer" aria-label={lang==="ar"?"تواصل عبر واتساب":"Contact us on WhatsApp"} onClick={()=>action("whatsapp_click",{placement:"floating"})}><Icon name="whatsapp"/><span>{lang==="ar"?"واتساب":"WhatsApp"}</span></a>
  <a className="float-phone" href={`tel:${phone}`} aria-label={lang==="ar"?"اتصل بتعاود":"Call Tawod"} onClick={()=>action("phone_click",{placement:"floating"})}><Icon name="phone"/><span>{copy[lang].call}</span></a>
 </aside>;
}
export function PropertySelector({lang}:{lang:Language}) {
 const d=copy[lang];const [active,setActive]=useState(0);const s=d.sectors[active];
 return <div className="property-selector">
  <div role="tablist" aria-orientation="vertical" className="property-tabs" aria-label={lang==="ar"?"نوع العقار":"Property type"}>{d.sectors.map((sector,index)=><button key={sector.id} type="button" role="tab" id={"sector-"+sector.id} aria-controls="property-panel" aria-selected={index===active} tabIndex={index===active?0:-1} className={index===active?"active":""} onClick={()=>setActive(index)} onKeyDown={e=>{let next=active;if(e.key==="ArrowDown")next=(active+1)%3;else if(e.key==="ArrowUp")next=(active+2)%3;else if(e.key==="Home")next=0;else if(e.key==="End")next=2;else return;e.preventDefault();setActive(next);e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();}}><Icon name={sector.icon}/><span>{sector.title}</span><Icon name="arrow"/></button>)}</div>
  <div id="property-panel" className="property-panel" role="tabpanel" tabIndex={0} aria-labelledby={"sector-"+s.id} key={s.id}><span className="panel-number" aria-hidden="true">0{active+1}</span><Icon name={s.icon} className="sector-main-icon"/><h3>{s.title}</h3><p>{s.text}</p><ul className="tag-list">{s.tags.map(tag=><li key={tag}>{tag}</li>)}</ul><a className="text-link" href={pageUrl(lang,"request")+"?property="+s.id}>{d.sectorsCta}<Icon name="arrow"/></a></div>
 </div>;
}

