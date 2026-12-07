import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default function sitemap():MetadataRoute.Sitemap{
  const base=process.env.NEXT_PUBLIC_SITE_URL;
  return base?[{url:new URL("/uk",base).href}]:[];
}