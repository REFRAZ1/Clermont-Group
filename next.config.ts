import type {NextConfig} from "next";

const config:NextConfig = {
  allowedDevOrigins:["nondramatic-absolvable-karter.ngrok-free.dev","mini.flamebox.fun"],
  experimental:{serverActions:{bodySizeLimit:"12mb"}},
  async redirects(){
    return ["en","ru"].map(locale=>({source:"/"+locale,destination:"/uk",permanent:true}));
  }
};
export default config;
