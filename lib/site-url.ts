import {headers} from "next/headers";

export async function siteOrigin(): Promise<URL> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return new URL(new URL(configured).origin);

  const request = await headers();
  const first = (key: string) => request.get(key)?.split(",")[0].trim();
  const validHost = (value?: string) => value && /^(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::[0-9]{1,5})?$/i.test(value);
  const forwarded = first("x-forwarded-host");
  const host = validHost(forwarded) ? forwarded : first("host");
  if (!host || !validHost(host)) throw new Error("Invalid request host");
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(host);
  const protocol = local && first("x-forwarded-proto") !== "https" ? "http" : "https";
  return new URL(protocol + "://" + host);
}
