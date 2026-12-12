import type {ReactNode} from "react";
import localFont from "next/font/local";
import "../app/globals.css";
import {type Language} from "../lib/site";
const arabic=localFont({src:"../assets/fonts/alexandria-arabic-variable.woff2",display:"swap",variable:"--font-arabic"});
const latin=localFont({src:"../assets/fonts/inter-latin-variable.woff2",display:"swap",variable:"--font-latin"});
export function RootLayout({lang,children}:{lang:Language;children:ReactNode}) {
 return <html lang={lang==="ar"?"ar-SA":"en-SA"} dir={lang==="ar"?"rtl":"ltr"} className={`${arabic.variable} ${latin.variable}`}><body>{children}</body></html>;
}

