"use client";

import {useId} from "react";

type Point=[number,number];
function polygon(points:Point[]){return points.map(p=>p.join(",")).join(" ");}
function Block({x,y,width,depth,height,id,commercial=false}:{x:number;y:number;width:number;depth:number;height:number;id:string;commercial?:boolean}){
 const a:Point=[x,y-height],b:Point=[x+width,y+width*.44-height],c:Point=[x+width+depth,y+width*.44-depth*.4-height],d:Point=[x+depth,y-depth*.4-height];
 const rows=commercial?2:Math.max(2,Math.floor(height/27)),columns=commercial?5:3;
 const faceWindows=Array.from({length:rows*columns},(_,i)=>{
  const col=i%columns,row=Math.floor(i/columns),step=width/columns;
  const xx=x+step*(col+.18),yy=y-height+step*(col+.18)*.44+height/rows*(row+.17);
  const w=step*.64,h=height/rows*.64;
  return <polygon key={i} points={polygon([[xx,yy],[xx+w,yy+w*.44],[xx+w,yy+w*.44+h],[xx,yy+h]])} fill={`url(#${id}-glass)`}/>;
 });
 const sideWindows=Array.from({length:rows*3},(_,i)=>{
  const col=i%3,row=Math.floor(i/3),step=depth/3;
  const xx=x+width+step*(col+.17),yy=y+width*.44-height-step*(col+.17)*.4+height/rows*(row+.17);
  const w=step*.66,h=height/rows*.64;
  return <polygon key={i} points={polygon([[xx,yy],[xx+w,yy-w*.4],[xx+w,yy-w*.4+h],[xx,yy+h]])} fill="#395a57" opacity=".9"/>;
 });
 return <g><polygon points={polygon([a,b,[b[0],b[1]+height],[a[0],a[1]+height]])} fill={`url(#${id}-front)`}/><polygon points={polygon([b,c,[c[0],c[1]+height],[b[0],b[1]+height]])} fill={`url(#${id}-side)`}/>{faceWindows}{sideWindows}<polygon points={polygon([a,b,c,d])} fill="#eadac3" stroke="#faf2e4" strokeWidth="2"/><path d={`M${a[0]+12} ${a[1]+1}l${width*.56} ${width*.56*.44} ${depth*.55} ${-depth*.55*.4} ${-width*.56} ${-width*.56*.44}Z`} fill="#b2bfaa"/><path d={`M${a[0]} ${a[1]} ${b[0]} ${b[1]} ${c[0]} ${c[1]}`} fill="none" stroke="#fff3db" strokeWidth="2"/></g>;
}
function Tree({x,y}:{x:number;y:number}){return <g><ellipse cx={x+3} cy={y+2} rx="14" ry="5" fill="#718266" opacity=".15"/><path d={`M${x} ${y}v-25`} stroke="#a58a64" strokeWidth="3"/><ellipse cx={x} cy={y-27} rx="12" ry="17" fill="#6f8869"/><ellipse cx={x-4} cy={y-31} rx="8" ry="12" fill="#92a17c"/></g>;}

export function PropertyTypeArt({type}:{type:"residential"|"commercial"|"portfolio"}){
 const id="property-art-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 return <svg className="property-type-art" viewBox="0 0 440 310" fill="none" aria-hidden="true" focusable="false" data-property-art={type}>
  <defs><linearGradient id={`${id}-front`} x1="110" y1="50" x2="280" y2="270" gradientUnits="userSpaceOnUse"><stop stopColor="#f2dfc1"/><stop offset="1" stopColor="#c8aa83"/></linearGradient><linearGradient id={`${id}-side`} x1="200" y1="70" x2="340" y2="270" gradientUnits="userSpaceOnUse"><stop stopColor="#b99a76"/><stop offset="1" stopColor="#827461"/></linearGradient><linearGradient id={`${id}-glass`}><stop stopColor="#385b58"/><stop offset="1" stopColor="#6e8980"/></linearGradient><radialGradient id={`${id}-halo`}><stop stopColor="#f6b26d" stopOpacity=".13"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx="220" cy="170" rx="210" ry="140" fill={`url(#${id}-halo)`}/>
  <path d="m45 215 191-70 166 78-197 73L45 215Z" fill="#b9bfad"/><path d="M45 215v7l160 76v-7L45 215Zm160 76 197-68v7l-197 68v-7Z" fill="#a9b29d"/><path d="m55 214 181-63 155 72-186 64-150-73Z" fill="#ede9dc"/><path d="m77 221 128 59 164-57" stroke="#d5ceb9" strokeWidth="2"/>
  <g className="property-type-model">
   {type==="residential"&&<><Block x={146} y={207} width={89} depth={79} height={125} id={id}/><Block x={96} y={226} width={64} depth={45} height={59} id={id}/></>}
   {type==="commercial"&&<><Block x={105} y={226} width={139} depth={93} height={74} id={id} commercial/><path d="m110 207 134 59 88-34" stroke="#f6b26d" strokeWidth="5"/><path d="m120 234 111 48" stroke="#fff7e6" strokeWidth="3"/></>}
   {type==="portfolio"&&<><Block x={78} y={190} width={58} depth={44} height={79} id={id}/><Block x={216} y={174} width={54} depth={42} height={112} id={id}/><Block x={166} y={237} width={72} depth={52} height={104} id={id}/><path d="m126 231 33 15m109-36 32-12" stroke="#b96830" strokeWidth="1.5" strokeDasharray="3 4"/></>}
  </g>
  <Tree x={66} y={216}/><Tree x={363} y={237}/><Tree x={258} y={279}/><path d="m289 255 26-9m-204 1 21 10" stroke="#b3bf9f" strokeWidth="8" strokeLinecap="round"/>
 </svg>;
}
