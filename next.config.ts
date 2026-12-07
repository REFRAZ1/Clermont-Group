import type {NextConfig} from "next";

const config:NextConfig = {
  ...(process.env.NODE_ENV === "development" && {
    // Dev chunks have reusable filenames. Keep preview requests out of shared caches.
    deploymentId: "dev-preview",
    async headers() {
      return [{source: "/_next/static/:path*", headers: [{key: "CDN-Cache-Control", value: "no-store"}]}];
    }
  }),
  allowedDevOrigins:["127.0.0.1","nondramatic-absolvable-karter.ngrok-free.dev","mini.flamebox.fun"],
  experimental:{serverActions:{bodySizeLimit:"12mb"}},
  async redirects(){
    return ["en","ru"].map(locale=>({source:"/"+locale,destination:"/uk",permanent:true}));
  }
};
export default config;
