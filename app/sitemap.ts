import {siteOrigin} from "@/lib/site-url";
import {projects} from "@/lib/store";
import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const base=await siteOrigin();
  return [
    {url: new URL("/uk",base).href},
    ...projects().map(({id}) => ({url: new URL(`/uk/projects/${id}`,base).href}))
  ];
}
