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
 const [playing,setPlaying]=useState(true);
 const [automatic,setAutomatic]=useState(true);
 const [reduced,setReduced]=useState(false);
 const [inView,setInView]=useState(true);
 const [pageVisible,setPageVisible]=useState(true);
 const [hovered,setHovered]=useState(false);
 const [focused,setFocused]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const frame=useRef<number|null>(null);
 const running=playing&&!reduced&&inView&&pageVisible;
 const cycle=running&&automatic&&!hovered&&!focused;
 const selected=services[active];

 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{setReduced(preference.matches);if(preference.matches)setPlaying(false);};
  const visibility=()=>setPageVisible(document.visibilityState==="visible");
  sync();visibility();preference.addEventListener("change",sync);document.addEventListener("visibilitychange",visibility);
  const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting&&entry.intersectionRatio>=.15),{threshold:.15});
  if(root.current)observer.observe(root.current);
  return ()=>{preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",visibility);observer.disconnect();if(frame.current!==null)cancelAnimationFrame(frame.current);};
 },[]);
 useEffect(()=>{
  if(!cycle)return;
  const timer=window.setInterval(()=>setActive(index=>(index+1)%services.length),6500);
  return ()=>window.clearInterval(timer);
 },[cycle,services.length]);
 useEffect(()=>{if(!running){stage.current?.style.setProperty("--tilt-x","0deg");stage.current?.style.setProperty("--tilt-y","0deg");}},[running]);

 function select(index:number,focus=false){
  setActive(index);setAutomatic(false);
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
  event.preventDefault();select(next,true);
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

 return <div className="property-experience" ref={root} data-motion={running?"on":"off"} data-reduced={reduced?"true":"false"}
  onPointerEnter={event=>{if(event.pointerType==="mouse")setHovered(true);}}
  onPointerLeave={()=>{setHovered(false);resetTilt();}}
  onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
  <div className="scene-topline"><span><Icon name="layers"/>{ar?"مشهد توضيحي لإدارة أملاكك":"A property management illustration"}</span>
   <button className="scene-motion-control" type="button" disabled={reduced} aria-pressed={!playing} aria-label={reduced?(ar?"الحركة المخففة مفعلة":"Reduced motion is enabled"):(playing?(ar?"إيقاف حركة المبنى والانتقال التلقائي":"Pause building motion and automatic selection"):(ar?"تشغيل حركة المبنى والانتقال التلقائي":"Play building motion and automatic selection"))} onClick={()=>{setPlaying(!playing);if(!playing)setAutomatic(true);}}>
    <Icon name={playing&&!reduced?"pause":"play"}/><span>{reduced?(ar?"حركة هادئة":"Reduced motion"):(playing?(ar?"إيقاف الحركة":"Pause motion"):(ar?"تشغيل الحركة":"Play motion"))}</span>
   </button>
  </div>
  <div className="scene-viewport" ref={stage} onPointerMove={tilt} onPointerLeave={resetTilt}>
   <div className="scene-ambient" aria-hidden="true"/>
   <div className="scene-world" aria-hidden="true"><div className="scene-floor"/><div className="scene-orbit scene-orbit-outer"><i/></div><div className="scene-orbit scene-orbit-inner"/>
    <Image className="scene-building" src="/assets/property-building.svg" width={760} height={700} alt="" priority draggable={false}/>
   </div>
   <svg className="scene-connections" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">{points.map((point,index)=><g key={services[index].id} className={index===active?"is-active":""}><path d={`M${point.x} ${point.y} Q${point.x} ${point.toY} ${point.toX} ${point.toY}`}/><circle cx={point.toX} cy={point.toY} r=".65"/></g>)}</svg>
   <div className="scene-services" role="tablist" aria-label={ar?"نقاط إدارة الأملاك؛ اختر نقطة لمعرفة تفاصيلها":"Property management service points; choose a point for its details"}>{services.map((service,index)=><button key={service.id} id={`property-point-${service.id}`} className={`scene-node ${index===active?"is-active":""}`} style={{"--point-x":`${points[index].x}%`, "--point-y":`${points[index].y}%`} as CSSProperties} type="button" role="tab" aria-label={service.title} aria-selected={index===active} aria-controls="property-service-panel" tabIndex={index===active?0:-1} onClick={()=>select(index)} onKeyDown={event=>keys(event,index)}><span className="scene-node-icon"><Icon name={service.icon}/></span><span className="scene-node-label">{service.shortTitle}</span></button>)}</div>
  </div>
  <div className="scene-detail" role="tabpanel" id="property-service-panel" aria-labelledby={`property-point-${selected.id}`} tabIndex={0}>
   <div className="scene-panel-stack">{services.map((service,index)=><div className={`scene-detail-content ${index===active?"is-active":""}`} key={service.id} aria-hidden={index!==active}><span className="scene-detail-icon"><Icon name={service.icon}/></span><div><span className="scene-detail-kicker">{ar?"جزء من إدارة أملاكك":"PART OF YOUR PROPERTY MANAGEMENT"}</span><h2>{service.title}</h2><p>{service.summary}</p><a href={pageUrl(lang,"scope")+"#service-"+service.id} tabIndex={index===active?0:-1}>{ar?"تعرّف على التفاصيل":"Explore this part of the service"}<Icon name="arrow"/></a></div></div>)}</div>
   <div className="scene-detail-bottom"><span>{ar?"اختر نقطة على المبنى":"Choose a point around the building"}</span><span className="scene-pagination" aria-hidden="true">{services.map((service,index)=><i key={service.id} className={index===active?"is-active":""}/>)}</span><span className="scene-count" dir="ltr" aria-hidden="true">0{active+1}<small> / 06</small></span></div>
  </div>
 </div>;
}
