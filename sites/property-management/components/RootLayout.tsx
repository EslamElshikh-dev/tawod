import type {ReactNode} from "react";
import localFont from "next/font/local";
import "../app/globals.css";
import "../app/experience.css";
import "../app/polish.css";
import "../app/journey.css";
import {type Language} from "../lib/site";
const arabic=localFont({src:"../assets/fonts/alexandria-arabic-variable.woff2",display:"swap",weight:"100 900",variable:"--font-arabic"});
const latin=localFont({src:"../assets/fonts/inter-latin-variable.woff2",display:"swap",weight:"100 900",variable:"--font-latin"});
const bodyArabic=localFont({src:"../assets/fonts/noto-sans-arabic-variable.woff2",weight:"400 700",display:"swap",variable:"--font-arabic-body"});
export function RootLayout({lang,children}:{lang:Language;children:ReactNode}) {
 return <html lang={lang==="ar"?"ar-SA":"en-SA"} dir={lang==="ar"?"rtl":"ltr"} className={`${arabic.variable} ${latin.variable} ${bodyArabic.variable}`}><body>{children}</body></html>;
}

