"use client";

import Image from "next/image";
import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent} from "react";
import {detailCopy} from "../lib/details";
import {pageUrl,type Language} from "../lib/site";
import {Icon} from "./Icon";

const points=[
 {x:18,y:18,toX:43,toY:35},
 {x:82,y:18,toX:60,toY:31},
 {x:87,y:48,toX:66,toY:48},
 {x:80,y:76,toX:59,toY:65},
 {x:20,y:76,toX:37,toY:63},
 {x:13,y:48,toX:33,toY:48},
];

export function PropertyScene({lang}:{lang:Language}) {
 const ar=lang==="ar",services=detailCopy[lang].coverage.items;
 const [active,setActive]=useState(0);
 const [reduced,setReduced]=useState(false);
 const [inView,setInView]=useState(true);
 const [pageVisible,setPageVisible]=useState(true);
 const [keyboardFocus,setKeyboardFocus]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const frame=useRef<number|null>(null);
 const running=!reduced&&inView&&pageVisible;
 const cycle=running&&!keyboardFocus;
 const selected=services[active];

 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>setReduced(preference.matches);
  const visibility=()=>setPageVisible(document.visibilityState==="visible");
  sync();visibility();preference.addEventListener("change",sync);document.addEventListener("visibilitychange",visibility);
  const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting&&entry.intersectionRatio>=.15),{threshold:.15});
  if(root.current)observer.observe(root.current);
  return ()=>{preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",visibility);observer.disconnect();if(frame.current!==null)cancelAnimationFrame(frame.current);};
 },[]);
 useEffect(()=>{
  if(!cycle)return;
  const timer=window.setTimeout(()=>setActive(index=>(index+1)%services.length),3000);
  return ()=>window.clearTimeout(timer);
 },[active,cycle,services.length]);
 useEffect(()=>{if(!running){stage.current?.style.setProperty("--tilt-x","0deg");stage.current?.style.setProperty("--tilt-y","0deg");}},[running]);

 function select(index:number,focus=false){
  setActive(index);
  if(focus)root.current?.querySelector<HTMLButtonElement>(`#property-point-${services[index].id}`)?.focus();
 }
 function keys(event:KeyboardEvent<HTMLButtonElement>,index:number){
  let next=index;
  if(event.key==="ArrowRight")next=(index+(ar?-1:1)+services.length)%services.length;
  else if(event.key==="ArrowLeft")next=(index+(ar?1:-1)+services.length)%services.length;
  else if(event.key==="ArrowDown")next=(index+1)%services.length;
  else if(event.key==="ArrowUp")next=(index-1+services.length)%services.length;
  else if(event.key==="Home")next=0;
  else if(event.key==="End")next=services.length-1;
  else return;
  event.preventDefault();setKeyboardFocus(true);select(next,true);
 }
 function tilt(event:PointerEvent<HTMLDivElement>){
  if(event.pointerType!=="mouse"||!running||!stage.current)return;
  const bounds=event.currentTarget.getBoundingClientRect();
  const x=Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1));
  const y=Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1));
  if(frame.current!==null)cancelAnimationFrame(frame.current);
  frame.current=requestAnimationFrame(()=>{
   stage.current?.style.setProperty("--tilt-x",`${(-y*3).toFixed(2)}deg`);
   stage.current?.style.setProperty("--tilt-y",`${(x*4).toFixed(2)}deg`);
   frame.current=null;
  });
 }
 function resetTilt(){
  if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}
  stage.current?.style.setProperty("--tilt-x","0deg");stage.current?.style.setProperty("--tilt-y","0deg");
 }

 return <div className="property-experience" ref={root} data-motion={running?"on":"off"} data-cycle={cycle?"on":"off"} data-reduced={reduced?"true":"false"}
  onPointerLeave={resetTilt} onPointerDownCapture={()=>setKeyboardFocus(false)}
  onKeyDownCapture={()=>setKeyboardFocus(true)}
  onFocusCapture={event=>{if(event.target.matches(":focus-visible"))setKeyboardFocus(true);}}
  onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setKeyboardFocus(false);}}>
  <div className="scene-viewport" ref={stage} onPointerMove={tilt} onPointerLeave={resetTilt}>
   <div className="scene-landscape" aria-hidden="true"><div className="scene-sun"/><div className="scene-cloud scene-cloud-one"/><div className="scene-cloud scene-cloud-two"/><div className="scene-cloud scene-cloud-three"/>
    <svg className="scene-neighbourhood" viewBox="0 0 760 220" preserveAspectRatio="none"><path d="M0 220V151h30v-21h50v49h27v-69h27v-15h38v109h22v-42h44v-23h32v81h34V122h25v-20h41v118h43v-66h28v-32h46v83h30V141h31V83h37v137h37v-43h25v-24h45v67h25v-91h31v-16h34v107h30V154h35v66Z" fill="#8faeaf"/></svg>
    <svg className="scene-ground" viewBox="0 0 760 280" preserveAspectRatio="none"><path d="M0 30Q220-8 392 21T760 0V280H0Z" fill="#e5e8db"/><path d="M0 84 360 6l64 14L0 132Z" fill="#f6f1e6"/><path d="m760 79-344-62-45 13L760 128Z" fill="#f6f1e6"/><path d="m0 160 338 120H0Z" fill="#d7dfca"/><path d="m760 154-330 126h330Z" fill="#d1ddc4"/><path d="m0 219 155 61m605-63-148 63" stroke="#f8f5eb" strokeWidth="28"/><path d="M0 132 423 20M760 128 373 30" stroke="#c8cdbd" strokeWidth="2" opacity=".65"/></svg>
    <svg className="scene-palms" viewBox="0 0 760 620" preserveAspectRatio="none"><g opacity=".52"><path d="m49 423 4-87m661 114-3-89" stroke="#a99b74" strokeWidth="5" strokeLinecap="round"/><g className="scene-palm-fronds" fill="#8aab8a"><path d="M53 341Q15 308 0 343q29-15 53-2Zm0 0q-12-51-42-27 23 0 42 27Zm0 0q21-49 45-26-28 2-45 26Zm0 0q44-23 58 12-31-20-58-12Zm658 24q-39-34-54-1 30-13 54 1Zm0 0q-15-51-44-28 25 1 44 28Zm0 0q21-51 45-29-28 3-45 29Zm0 0q44-24 58 11-31-18-58-11Z"/></g></g></svg>
   </div>
   <div className="scene-world" aria-hidden="true"><div className="scene-floor"/><div className="scene-orbit scene-orbit-outer"><i/></div><div className="scene-orbit scene-orbit-inner"/>
    <div className="scene-building-group"><Image className="scene-building" src="/assets/property-building.svg" width={760} height={700} alt="" priority draggable={false}/>
     <svg className="scene-flag" viewBox="0 0 760 700" fill="none" focusable="false"><defs><linearGradient id="flag-pole" x1="198" y1="0" x2="203" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#8b9696"/><stop offset=".5" stopColor="#f8faf6"/><stop offset="1" stopColor="#7e8b8a"/></linearGradient><linearGradient id="flag-fold"><stop stopColor="#001e1445"/><stop offset=".22" stopColor="#ffffff18"/><stop offset=".48" stopColor="#001e1425"/><stop offset=".72" stopColor="#ffffff20"/><stop offset="1" stopColor="#001e1435"/></linearGradient></defs>
      <defs><clipPath id="property-window-mask"><path d="m270 186 98 45v269l-98-44V186Zm131 53 154-59v268l-154 60V239ZM154 350l94 46v121l-94-44V350Zm118 50 79-31v116l-79 31V400Z"/></clipPath><linearGradient id="property-window-shine"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff5df" stopOpacity=".26"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient></defs>
      <g clipPath="url(#property-window-mask)"><path className="scene-glass-sheen" d="M-300-80h130L150 740H20L-300-80Z" fill="url(#property-window-shine)"/><path d="m317 278 18 8v31l-18-8v-31Zm155 49 18-7v30l-18 7v-30Z" fill="#f6cd88" opacity=".13"/></g>
      <g className="scene-brand-plaque" transform="matrix(1 -.39 0 1 291 430)"><rect x="-3" y="-3" width="32" height="33" rx="2" fill="#f8f1e5" stroke="#c8b18e" strokeWidth="1.2"/><svg width="26" height="27" viewBox="560 40 310 340"><image href="/assets/brand.png" width="917" height="408"/></svg></g>
      <ellipse cx="201" cy="323" rx="9" ry="3" fill="#606f5b" opacity=".3"/><path d="M201 322V223" stroke="url(#flag-pole)" strokeWidth="4" strokeLinecap="round"/><circle cx="201" cy="221" r="3.8" fill="#d2b16f"/>
      <g className="scene-flag-cloth"><image href="/assets/saudi-flag.svg" x="203" y="228" width="90" height="60"/><rect x="203" y="228" width="90" height="60" fill="url(#flag-fold)"/></g>
     </svg>
    </div>
   </div>
   <svg className="scene-connections" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">{points.map((point,index)=><g key={services[index].id} className={index===active?"is-active":""}><path d={`M${point.x} ${point.y} Q${point.x} ${point.toY} ${point.toX} ${point.toY}`}/><circle cx={point.toX} cy={point.toY} r=".65"/><circle className="scene-service-signal" r=".6" style={{offsetPath:`path('M${point.x} ${point.y} Q${point.x} ${point.toY} ${point.toX} ${point.toY}')`} as CSSProperties}/></g>)}</svg>
   <div className="scene-services" role="tablist" aria-label={ar?"نقاط إدارة الأملاك؛ اختر نقطة لمعرفة تفاصيلها":"Property management service points; choose a point for its details"}>{services.map((service,index)=><button key={service.id} id={`property-point-${service.id}`} className={`scene-node ${index===active?"is-active":""}`} style={{"--point-x":`${points[index].x}%`, "--point-y":`${points[index].y}%`} as CSSProperties} type="button" role="tab" aria-label={service.title} aria-selected={index===active} aria-controls="property-service-panel" tabIndex={index===active?0:-1} onClick={()=>select(index)} onKeyDown={event=>keys(event,index)}><span className="scene-node-icon"><Icon name={service.icon}/></span><span className="scene-node-label">{service.shortTitle}</span></button>)}</div>
  </div>
  <div className="scene-detail" role="tabpanel" id="property-service-panel" aria-labelledby={`property-point-${selected.id}`} tabIndex={0}>
   <div className="scene-panel-stack">{services.map((service,index)=><div className={`scene-detail-content ${index===active?"is-active":""}`} key={service.id} aria-hidden={index!==active}><span className="scene-detail-icon"><Icon name={service.icon}/></span><div><span className="scene-detail-kicker">{ar?"تعاود لإدارة الأملاك":"TAWOD PROPERTY MANAGEMENT"}</span><h2>{service.title}</h2><p>{service.summary}</p><a href={pageUrl(lang,"scope")+"#service-"+service.id} tabIndex={index===active?0:-1}>{ar?"تعرّف على التفاصيل":"Explore this part of the service"}<Icon name="arrow"/></a></div></div>)}</div>
   <div className="scene-detail-bottom"><span>{ar?"أملاكك، بعناية تعاود":"Your property. Tawod’s care."}</span><span className="scene-pagination" aria-hidden="true">{services.map((service,index)=><i key={service.id} className={index===active?"is-active":""}/>)}</span><span className="scene-count" dir="ltr" aria-hidden="true">0{active+1}<small> / 06</small></span></div>
  </div>
 </div>;
}
