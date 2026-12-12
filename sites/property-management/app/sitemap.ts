import type {MetadataRoute} from "next";
import {siteUrl,pages,pageUrl} from "../lib/site";
export const dynamic="force-static";
export default function sitemap():MetadataRoute.Sitemap{return pages.flatMap(p=>(["ar","en"] as const).map(lang=>({url:siteUrl+pageUrl(lang,p),alternates:{languages:{"ar-SA":siteUrl+pageUrl("ar",p),"en-SA":siteUrl+pageUrl("en",p),"x-default":siteUrl+pageUrl("ar",p)}}})));}

