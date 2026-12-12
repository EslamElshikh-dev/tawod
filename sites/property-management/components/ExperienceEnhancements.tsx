"use client";

import {useEffect} from "react";

// Content is visible in the server HTML. Only items below the viewport are revealed later.
export function ExperienceEnhancements() {
 useEffect(()=>{
  const page=document.documentElement;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const selector=".section-intro,.section-heading,.detail-heading,.pillar-card,.coverage-card,.process-grid>li,.followup-steps>li,.report-card,.property-selector,.cta-card,.owner-review";
  const items=Array.from(document.querySelectorAll<HTMLElement>(`#main :is(${selector})`))
   .filter(item=>!item.parentElement?.closest(selector));
  let frame:number|null=null;
  const progress=()=>{
   frame=null;
   const distance=page.scrollHeight-window.innerHeight;
   const value=distance>0?Math.max(0,Math.min(1,window.scrollY/distance)):0;
   page.style.setProperty("--reading-progress",value.toFixed(4));
  };
  const schedule=()=>{if(frame===null)frame=requestAnimationFrame(progress);};
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    (entry.target as HTMLElement).dataset.reveal="visible";
    observer.unobserve(entry.target);
   }
  },{rootMargin:"0px 0px -32px 0px",threshold:0});
  const show=(item:HTMLElement)=>{item.dataset.reveal="visible";observer.unobserve(item);};
  for(const item of items){
   item.classList.add("visual-reveal");
   if(!preference.matches&&item.getBoundingClientRect().top>window.innerHeight){
    item.dataset.reveal="waiting";observer.observe(item);
   }else show(item);
  }
  const reduced=()=>{if(preference.matches)items.forEach(show);};
  const focus=(event:FocusEvent)=>{
   const target=event.target as HTMLElement|null;
   const item=target?.closest<HTMLElement>("[data-reveal='waiting']");
   if(item)show(item);
  };
  const visibility=()=>{if(document.visibilityState==="visible")schedule();};
  const size=new ResizeObserver(schedule);size.observe(document.body);
  progress();
  preference.addEventListener("change",reduced);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  document.addEventListener("focusin",focus);
  document.addEventListener("visibilitychange",visibility);
  return ()=>{
   observer.disconnect();size.disconnect();
   if(frame!==null)cancelAnimationFrame(frame);
   preference.removeEventListener("change",reduced);
   window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);
   document.removeEventListener("focusin",focus);document.removeEventListener("visibilitychange",visibility);
   items.forEach(item=>{delete item.dataset.reveal;item.classList.remove("visual-reveal");});
   page.style.removeProperty("--reading-progress");
  };
 },[]);
 return null;
}
