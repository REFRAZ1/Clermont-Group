import {siteOrigin} from "@/lib/site-url";
import {portfolioVisibility, projects, publicServiceGroups} from "@/lib/store";
import {servicePath} from "@/lib/services";
import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const base=await siteOrigin();
  const work = portfolioVisibility().value.visible ? projects() : [];
  return [
    {url: new URL("/uk",base).href},
    ...publicServiceGroups().flatMap(group => group.items.map(item => ({url: new URL(servicePath(item.slug), base).href}))),
    ...work.map(({id}) => ({url: new URL(`/uk/projects/${id}`,base).href}))
  ];
}
