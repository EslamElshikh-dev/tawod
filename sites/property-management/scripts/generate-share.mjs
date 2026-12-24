import {readFileSync,writeFileSync} from "node:fs";
import sharp from "sharp";
const scene=readFileSync("assets/property-scene.svg").toString("base64");
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
 <rect width="1200" height="630" fill="#ffffff"/>
 <image href="data:image/svg+xml;base64,${scene}" x="-10" y="12" width="655" height="605"/>
 <rect x="625" width="575" height="630" fill="#24252c"/>
 <path d="M625 0h8v630h-8z" fill="#f6b26d"/>
 <text x="1120" y="105" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="42" font-weight="bold" fill="#f6b26d">TAWOD</text>
 <text x="1120" y="223" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="36" fill="#ffffff">إدارة وتشغيل وصيانة</text>
 <text x="1120" y="310" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="50" font-weight="bold" fill="#f6b26d">أملاكك في الرياض</text>
 <path d="M750 363h370" stroke="#4a4d57"/>
 <text x="1120" y="423" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="21" fill="#d6d8df">من التأجير والعقود إلى التحصيل والمتابعة</text>
 <text x="1120" y="510" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="15" fill="#f6b26d">LEASING · RENT FOLLOW-UP · TENANT CARE</text>
 <text x="1120" y="550" text-anchor="end" font-family="DejaVu Sans,sans-serif" font-size="18" fill="#b8bcc5">RIYADH · fm.tawodco.com</text>
 </svg>`;
writeFileSync("assets/share.svg",svg);
await sharp(Buffer.from(svg)).png().toFile("assets/share.png");
console.log("Generated the property-service sharing card.");

