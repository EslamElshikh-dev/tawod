"use client";
import { useState } from "react";
import { Icon } from "./Icon";
import { copy, pageUrl, phone, whatsappUrl, type Language, type PageName } from "../lib/site";
import {detailCopy} from "../lib/details";
import {PropertyTypeArt} from "./PropertyTypeArt";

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
 </div><span className="reading-progress" aria-hidden="true"/></header>;
}
export function ContactFloats({lang}:{lang:Language}) {
 return <aside className="contact-floats" aria-label={lang==="ar"?"تواصل مع تعاود":"Contact Tawod"}>
  <a className="float-whatsapp" href={whatsappUrl(lang)} target="_blank" rel="noopener noreferrer" aria-label={lang==="ar"?"تواصل عبر واتساب":"Contact us on WhatsApp"} onClick={()=>action("whatsapp_click",{placement:"floating"})}><Icon name="whatsapp"/><span className="float-tooltip" aria-hidden="true"><strong>{detailCopy[lang].footer.whatsapp}</strong><small>{detailCopy[lang].footer.whatsappNote}</small></span></a>
  <a className="float-phone" href={`tel:${phone}`} aria-label={lang==="ar"?"اتصل بتعاود":"Call Tawod"} onClick={()=>action("phone_click",{placement:"floating"})}><Icon name="phone"/><span className="float-tooltip" aria-hidden="true"><strong>{copy[lang].call}</strong><small dir="ltr">053 315 2133</small></span></a>
 </aside>;
}
export function FooterContacts({lang}:{lang:Language}) {
 const f=detailCopy[lang].footer;
 return <div className="footer-channels">
  <a className="footer-channel" href={`tel:${phone}`} onClick={()=>action("phone_click",{placement:"footer"})}><span className="footer-channel-icon"><Icon name="phone"/></span><span><small>{f.phone}</small><strong dir="ltr">053 315 2133</strong></span></a>
  <a className="footer-channel footer-channel-whatsapp" href={whatsappUrl(lang)} target="_blank" rel="noopener noreferrer" onClick={()=>action("whatsapp_click",{placement:"footer"})}><span className="footer-channel-icon"><Icon name="whatsapp"/></span><span><strong>{f.whatsapp}</strong><small>{f.whatsappNote}</small></span></a>
 </div>;
}
export function PropertySelector({lang}:{lang:Language}) {
 const d=copy[lang];const [active,setActive]=useState(0);const s=d.sectors[active];
 const short=lang==="ar"?["السكني","التجاري","المحافظ"]:["Homes","Commercial","Portfolio"];
 const captions=lang==="ar"?["عمائر ووحدات تحت متابعة واحدة","مساحات عمل وخدمات مترابطة","صورة مجمّعة لعدة عقارات"]:["Units and buildings, managed together","Workspaces and shared services","A joined-up view of several properties"];
 return <div className="property-selector">
  <div role="tablist" className="property-tabs" aria-label={lang==="ar"?"نوع العقار":"Property type"}>{d.sectors.map((sector,index)=><button key={sector.id} type="button" role="tab" id={"sector-"+sector.id} aria-label={sector.title} aria-controls="property-panel" aria-selected={index===active} tabIndex={index===active?0:-1} className={index===active?"active":""} onClick={()=>setActive(index)} onKeyDown={e=>{let next=active;if(e.key==="ArrowDown")next=(active+1)%3;else if(e.key==="ArrowUp")next=(active+2)%3;else if(e.key==="ArrowRight")next=(active+(lang==="ar"?2:1))%3;else if(e.key==="ArrowLeft")next=(active+(lang==="ar"?1:2))%3;else if(e.key==="Home")next=0;else if(e.key==="End")next=2;else return;e.preventDefault();setActive(next);e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();}}><Icon name={sector.icon}/><span className="property-tab-copy"><strong className="property-tab-full">{sector.title}</strong><strong className="property-tab-short" aria-hidden="true">{short[index]}</strong><small>{captions[index]}</small></span><Icon name="arrow"/></button>)}</div>
  <div id="property-panel" className="property-panel property-showcase" role="tabpanel" tabIndex={0} aria-labelledby={"sector-"+s.id}><span className="panel-number" aria-hidden="true">0{active+1}</span><div className="property-showcase-stack">{d.sectors.map((sector,index)=><div className={`property-showcase-view ${active===index?"is-active":""}`} key={sector.id} aria-hidden={active!==index}><div className="property-art-stage"><PropertyTypeArt type={index===0?"residential":index===1?"commercial":"portfolio"}/></div><div className="property-showcase-copy"><span className="property-showcase-kicker">{lang==="ar"?"إدارة تناسب أملاكك":"MANAGEMENT FOR YOUR PROPERTY"}</span><h3>{sector.title}</h3><p>{sector.text}</p><ul className="tag-list">{sector.tags.map(tag=><li key={tag}>{tag}</li>)}</ul><a className="text-link" tabIndex={active===index?0:-1} href={pageUrl(lang,"request")+"?property="+sector.id}>{d.sectorsCta}<Icon name="arrow"/></a></div></div>)}</div></div>
 </div>;
}

