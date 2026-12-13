"use client";

import {useId} from "react";

type Point=[number,number];
const fronds:Point[][]=[
 [[3,-84],[-13,-105],[-45,-102],[-57,-77]],
 [[3,-83],[-20,-88],[-43,-65],[-44,-43]],
 [[3,-85],[-2,-108],[-23,-123],[-35,-105]],
 [[4,-86],[12,-109],[34,-123],[45,-105]],
 [[4,-84],[27,-106],[53,-99],[60,-77]],
 [[4,-82],[29,-87],[51,-63],[50,-42]],
 [[4,-85],[0,-106],[7,-124],[16,-129]],
 [[4,-82],[11,-73],[18,-55],[12,-41]],
];
function curve(points:Point[],t:number):Point{
 const u=1-t;return [0,1].map(axis=>u*u*u*points[0][axis]+3*u*u*t*points[1][axis]+3*u*t*t*points[2][axis]+t*t*t*points[3][axis]) as Point;
}
function tangent(points:Point[],t:number):Point{
 const u=1-t;const v=[0,1].map(axis=>3*u*u*(points[1][axis]-points[0][axis])+6*u*t*(points[2][axis]-points[1][axis])+3*t*t*(points[3][axis]-points[2][axis]));
 const length=Math.hypot(...v);return [v[0]/length,v[1]/length];
}
const round=(n:number)=>n.toFixed(2);

/** A shared date-palm prototype keeps detailed leaflets light across the six plantings. */
export function SaudiPalms({background=false}:{background?:boolean}){
 const id="saudi-date-palm-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const positions=background?[[49,444,1.02],[713,470,1.02]]:[[174,500,.86],[588,481,.9],[293,592,.8],[529,605,.84]];
 return <g className={`scene-saudi-palms ${background?"is-background":"is-foreground"}`} fill="none" data-date-palms={background?"background":"foreground"}>
  <defs><linearGradient id={`${id}-bark`}><stop stopColor="#756548"/><stop offset=".4" stopColor="#c4ac7e"/><stop offset=".68" stopColor="#a08a60"/><stop offset="1" stopColor="#6b5d40"/></linearGradient>
   <g id={id}>
    <ellipse cx="7" cy="2" rx="27" ry="7" fill="#506346" opacity=".17"/>
    <path d="M-5 0Q-2-45 1-84L8-84Q4-42 4 0Z" fill={`url(#${id}-bark)`}/>
    <path d="M-2-1Q0-43 4-80" stroke="#d4bc8a" strokeWidth="1.1" opacity=".65"/>
    {Array.from({length:8},(_,index)=>{const y=-8-index*9;return <path key={y} d={`M${-4+index*.4} ${y}l4-3 4 2-4 3Z`} fill={index%2?"#8c7550":"#d0b381"} opacity=".85"/>;})}
    <g className="scene-date-palm-crown">{fronds.map((points,index)=><g key={index}>
     <path d={`M${points[0].join(" ")}C${points[1].join(" ")} ${points[2].join(" ")} ${points[3].join(" ")}`} stroke={index%2?"#667f48":"#769254"} strokeWidth="1.6" strokeLinecap="round"/>
     {Array.from({length:9},(_,leaf)=>{
      const t=.13+leaf*.09,p=curve(points,t),v=tangent(points,t),normal:Point=[-v[1],v[0]],length=(Math.sin(Math.PI*t)*10+2)*(index===6?.7:1);
      return [-1,1].map(side=>{
       const tip:Point=[p[0]+normal[0]*length*side+v[0]*length*.2,p[1]+normal[1]*length*side+v[1]*length*.2];
       const middle:Point=[p[0]+normal[0]*length*.6*side,p[1]+normal[1]*length*.6*side];
       return <path key={side} d={`M${round(p[0]-v[0]*.5)} ${round(p[1]-v[1]*.5)}Q${round(middle[0])} ${round(middle[1])} ${round(tip[0])} ${round(tip[1])}Q${round(middle[0]+v[0]*1.2)} ${round(middle[1]+v[1]*1.2)} ${round(p[0]+v[0]*.6)} ${round(p[1]+v[1]*.6)}Z`} fill={side===1?(index%2?"#779458":"#89a467"):(index%2?"#536f3f":"#627e48")}/>;
      });
     })}
    </g>)}</g>
    <path d="M3-83q-7 6-8 15m10-15q9 5 10 13" stroke="#aa8b51" strokeWidth="1.3"/>
    <g fill="#b18a45"><ellipse cx="-5" cy="-69" rx="2.4" ry="4"/><ellipse cx="0" cy="-66" rx="2.1" ry="3.7"/><ellipse cx="14" cy="-71" rx="2.5" ry="4"/></g>
   </g>
  </defs>
  {positions.map(([x,y,size],index)=><use key={index} href={`#${id}`} transform={`translate(${x} ${y}) scale(${size})`} data-palm-placement={index+1}/>)}
 </g>;
}

/** The original mark supplies the alpha contour; its white paper and inner cut-outs stay transparent. */
export function BuildingSign(){
 const id="tawod-building-sign-"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 return <g className="scene-brand-sign" transform="matrix(1 -.39 0 1 285 441)" data-sign-finish="extruded-cutout">
  <svg width="48" height="52" viewBox="-22 -22 370 405" overflow="visible" focusable="false">
   <defs>
    <filter id={`${id}-knockout`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 -1 0 1" result="colourAlpha"/><feComponentTransfer in="colourAlpha" result="solidAlpha"><feFuncA type="linear" slope="16"/></feComponentTransfer><feComposite in="solidAlpha" in2="SourceAlpha" operator="in"/></filter>
    <mask id={`${id}-shape`} x="0" y="0" width="310" height="340" maskUnits="userSpaceOnUse" style={{maskType:"alpha"}}><image href="/assets/brand.png" x="-560" y="-40" width="917" height="408" filter={`url(#${id}-knockout)`}/></mask>
    <linearGradient id={`${id}-face`} x1="0" y1="30" x2="310" y2="300" gradientUnits="userSpaceOnUse"><stop stopColor="#ffd19b"/><stop offset=".38" stopColor="#eda45f"/><stop offset=".72" stopColor="#bd6b32"/><stop offset="1" stopColor="#e8a568"/></linearGradient>
    <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="310" y2="340" gradientUnits="userSpaceOnUse"><stop stopColor="#7a391c"/><stop offset=".5" stopColor="#965126"/><stop offset="1" stopColor="#60341f"/></linearGradient>
    <filter id={`${id}-shadow`} x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id={`${id}-bevel`} colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius="2.5" result="inside"/><feComposite in="SourceAlpha" in2="inside" operator="out" result="rim"/><feFlood floodColor="#ffe4ba" floodOpacity=".7"/><feComposite in2="rim" operator="in"/></filter>
   </defs>
   <g transform="translate(15 20)" opacity=".38" filter={`url(#${id}-shadow)`}><rect width="310" height="340" fill="#102622" mask={`url(#${id}-shape)`}/></g>
   {Array.from({length:9},(_,index)=>18-index*2).map(depth=><rect key={depth} width="310" height="340" transform={`translate(${depth*.65} ${depth*.85})`} fill={`url(#${id}-edge)`} mask={`url(#${id}-shape)`}/>)}
   <rect className="scene-brand-face" width="310" height="340" fill={`url(#${id}-face)`} mask={`url(#${id}-shape)`}/>
   <g filter={`url(#${id}-bevel)`}><rect width="310" height="340" fill="#fff" mask={`url(#${id}-shape)`}/></g>
  </svg>
 </g>;
}
