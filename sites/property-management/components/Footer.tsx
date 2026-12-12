import {copy,pageUrl,type Language,type PageName} from "../lib/site";
import {detailCopy} from "../lib/details";
import {FooterContacts} from "./Client";
import {Icon} from "./Icon";

export function Footer({lang,page}:{lang:Language;page:PageName}) {
 const d=copy[lang],f=detailCopy[lang].footer;
 const links:[PageName,string][]=[["home",f.home],["scope",f.scopeLink],["approach",f.approach],["request",f.request]];
 return <footer className="site-footer">
  <div className="footer-accent" aria-hidden="true"/>
  <div className="container footer-layout">
   <div className="footer-identity">
    <a className="footer-logo" href={pageUrl(lang)} aria-label={lang==="ar"?"تعاود لإدارة وتشغيل وصيانة الممتلكات — الرئيسية":"Tawod property management — home"}>
     <span className="brand-mark"><img src="/assets/brand.png" alt="" width="112" height="50"/></span>
     <span className="footer-wordmark"><strong>{d.brand}</strong><span>{d.descriptor}</span></span>
    </a>
    <p>{d.footer}</p>
    <span className="footer-region"><Icon name="pin"/>{f.location}</span>
   </div>
   <nav className="footer-links" aria-labelledby="footer-explore-heading">
    <h2 id="footer-explore-heading">{f.browse}</h2>
    {links.map(([target,label])=><a href={pageUrl(lang,target)} key={target}>{label}<Icon name="arrow"/></a>)}
   </nav>
   <nav className="footer-links" aria-labelledby="footer-scope-heading">
    <h2 id="footer-scope-heading">{f.scope}</h2>
    {d.pillars.map(p=><a key={p.id} href={pageUrl(lang,"scope")+"#"+p.id}>{p.title}<Icon name="arrow"/></a>)}
   </nav>
   <div className="footer-contact-card">
    <h2>{f.contact}</h2>
    <FooterContacts lang={lang}/>
    <p>{f.note}</p>
    <a className="footer-request" href={pageUrl(lang,"request")}>{f.request}<Icon name="arrow"/></a>
   </div>
  </div>
  <div className="container footer-meta">
   <span className="footer-copyright">© 2026 {d.rights}</span>
   <div className="footer-legal"><a href={pageUrl(lang,"privacy")}>{f.privacy}</a><a href={pageUrl(lang==="ar"?"en":"ar",page)} hrefLang={lang==="ar"?"en-SA":"ar-SA"}><Icon name="globe"/>{f.language}</a></div>
   <span className="footer-motto">{f.signoff}</span>
  </div>
 </footer>;
}
