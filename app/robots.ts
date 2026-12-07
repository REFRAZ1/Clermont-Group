import {siteOrigin} from "@/lib/site-url";
import type { MetadataRoute } from "next";
export default async function robots():Promise<MetadataRoute.Robots>{
  const base=await siteOrigin();
  return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/api/"]},sitemap:new URL("/sitemap.xml",base).href};
}