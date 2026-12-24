import {pageUrl,type Language} from "../lib/site";
import {detailCopy} from "../lib/details";
import {Icon} from "./Icon";

export function Coverage({lang,compact=false}:{lang:Language;compact?:boolean}) {
 const d=detailCopy[lang].coverage;
 return <section className={`section coverage-section ${compact?"is-compact":""}`} id="property-details"><div className="container">
  <div className="detail-heading"><div><span className="eyebrow"><i/>{d.label}</span><h2>{d.title}</h2></div><p>{d.intro}</p></div>
  <div className="coverage-grid">{d.items.map((item,i)=><article className="coverage-card" key={item.title} id={"service-"+item.id}>
   <div className="coverage-card-top"><span className="icon-surface"><Icon name={item.icon}/></span><span aria-hidden="true">0{i+1}</span></div>
   <h3>{item.title}</h3><p>{compact?item.summary:item.text}</p><span className="coverage-tag"><i aria-hidden="true"/>{item.tag}</span>
   {compact&&<a className="coverage-link" href={pageUrl(lang,"scope")+"#service-"+item.id} aria-label={lang==="ar"?`تعرّف على ${item.title} مع تعاود`:`How Tawod handles ${item.title.toLowerCase()}`}>{lang==="ar"?"كيف نتابعها؟":"How we handle it"}<Icon name="arrow"/></a>}
  </article>)}</div>
  <p className="scope-note"><Icon name="shield"/>{d.note}</p>
 </div></section>;
}

export function Followup({lang}:{lang:Language}) {
 const d=detailCopy[lang].followup;
 return <section className="section followup-section" id="follow-up"><div className="container">
  <div className="detail-heading"><div><span className="eyebrow"><i/>{d.label}</span><h2>{d.title}</h2></div><p>{d.intro}</p></div>
  <div className="followup-layout">
   <ol className="followup-steps">{d.steps.map(([title,text],i)=><li key={title}><span className="followup-number">0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
   <aside className="owner-review"><span className="owner-review-icon"><Icon name="report"/></span><span className="eyebrow">{d.reviewLabel}</span><h3>{d.reviewTitle}</h3><ul>{d.questions.map(([title,text])=><li key={title}><Icon name="check"/><div><strong>{title}</strong><p>{text}</p></div></li>)}</ul></aside>
  </div>
  <p className="scope-note"><Icon name="shield"/>{d.note}</p>
 </div></section>;
}
