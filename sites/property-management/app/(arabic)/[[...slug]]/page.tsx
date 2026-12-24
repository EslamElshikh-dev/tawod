import {notFound} from "next/navigation";
import {RenderPage} from "../../../components/Site";
import {pages,resolvePage,metadataFor} from "../../../lib/site";
export const dynamicParams=false;
export function generateStaticParams(){return pages.map(p=>({slug:p==="home"?[]:[p]}));}
export async function generateMetadata({params}:{params:Promise<{slug?:string[]}>}){const page=resolvePage((await params).slug);if(!page)notFound();return metadataFor("ar",page);}
export default async function Page({params}:{params:Promise<{slug?:string[]}>}){const page=resolvePage((await params).slug);if(!page)notFound();return <RenderPage lang="ar" page={page}/>;}

